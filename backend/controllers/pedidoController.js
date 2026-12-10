const { isObjectIdOrHexString } = require('mongoose');
const Pedido = require('../models/Pedido');
const Producto = require('../models/Producto');

const crearPedido = async (req, res) => {
  const { items } = req.body ?? {};
  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ mensaje: 'El carrito está vacío' });
  }

  const cantidadesPorProducto = new Map();
  for (const item of items) {
    if (typeof item?.producto !== 'string' || !isObjectIdOrHexString(item.producto)) {
      return res.status(400).json({ mensaje: 'ID de producto inválido' });
    }
    if (!Number.isSafeInteger(item.cantidad) || item.cantidad < 1) {
      return res.status(400).json({ mensaje: 'La cantidad debe ser un entero positivo' });
    }

    const id = item.producto.toLowerCase();
    const cantidad = (cantidadesPorProducto.get(id) ?? 0) + item.cantidad;
    if (!Number.isSafeInteger(cantidad)) {
      return res.status(400).json({ mensaje: 'La cantidad acumulada supera el límite permitido' });
    }
    cantidadesPorProducto.set(id, cantidad);
  }

  const itemsProcesados = [];
  let resultado;
  try {
    for (const [id, cantidad] of cantidadesPorProducto) {
      const producto = await Producto.findOneAndUpdate(
        { _id: id, stock: { $gte: cantidad } },
        { $inc: { stock: -cantidad } },
        { returnDocument: 'before' }
      ).lean();

      if (!producto) {
        const actual = await Producto.findById(id).select('nombre').lean();
        resultado = actual
          ? { estado: 400, cuerpo: { mensaje: `Stock insuficiente para ${actual.nombre}` } }
          : { estado: 404, cuerpo: { mensaje: `Producto no encontrado: ${id}` } };
        break;
      }

      itemsProcesados.push({
        producto: producto._id,
        nombre: producto.nombre,
        precio: producto.precio,
        cantidad
      });
    }

    if (!resultado) {
      const total = itemsProcesados.reduce((suma, item) => suma + item.precio * item.cantidad, 0);
      const pedido = await Pedido.create({ usuario: req.usuario.id, items: itemsProcesados, total });
      resultado = { estado: 201, cuerpo: pedido };
    }
  } catch (error) {
    console.error('Error al crear el pedido:', error);
    resultado = { estado: 500, cuerpo: { mensaje: 'Error al crear el pedido' } };
  }

  if (resultado.estado !== 201) {
    const reversiones = await Promise.allSettled(itemsProcesados.map(async ({ producto, cantidad }) => {
      const actualizacion = await Producto.updateOne({ _id: producto }, { $inc: { stock: cantidad } });
      if (actualizacion.matchedCount !== 1) {
        throw new Error(`No se encontró el producto ${producto} para restaurar su stock`);
      }
    }));
    const fallos = reversiones.flatMap(reversion => reversion.status === 'rejected' ? [reversion.reason] : []);
    if (fallos.length > 0) {
      console.error('Error al revertir los descuentos de stock:', fallos);
      return res.status(500).json({ mensaje: 'No se pudo restaurar todo el stock del pedido' });
    }
  }

  return res.status(resultado.estado).json(resultado.cuerpo);
};

const obtenerMisPedidos = async (req, res) => {
  try {
    const pedidos = await Pedido.find({ usuario: req.usuario.id }).sort({ fecha: -1 });
    res.status(200).json(pedidos);
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al obtener tus pedidos', error: error.message });
  }
};

const obtenerTodosLosPedidos = async (req, res) => {
  try {
    const pedidos = await Pedido.find()
      .populate('usuario', 'nombre email')
      .sort({ fecha: -1 });
    res.status(200).json(pedidos);
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al obtener los pedidos', error: error.message });
  }
};

const actualizarEstadoPedido = async (req, res) => {
  try {
    const { id } = req.params;
    const { estado } = req.body;

    const estadosValidos = ['pendiente', 'enviado', 'entregado'];
    if (!estadosValidos.includes(estado)) {
      return res.status(400).json({
        mensaje: `Estado inválido. Valores permitidos: ${estadosValidos.join(', ')}`
      });
    }

    const pedidoActualizado = await Pedido.findByIdAndUpdate(
      id,
      { estado },
      { returnDocument: "after", runValidators: true }
    );

    if (!pedidoActualizado) {
      return res.status(404).json({ mensaje: 'Pedido no encontrado' });
    }

    res.status(200).json(pedidoActualizado);
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({ mensaje: 'ID de pedido inválido' });
    }
    res.status(500).json({ mensaje: 'Error al actualizar el estado', error: error.message });
  }
};

module.exports = {
  crearPedido,
  obtenerMisPedidos,
  obtenerTodosLosPedidos,
  actualizarEstadoPedido
};
