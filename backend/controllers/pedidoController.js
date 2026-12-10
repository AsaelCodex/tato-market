const Pedido = require('../models/Pedido');
const Producto = require('../models/Producto');

const crearPedido = async (req, res) => {
  try {
    const { items } = req.body;

    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ mensaje: 'El carrito está vacío' });
    }

    let totalCalculado = 0;
    const itemsProcesados = [];
    const productosParaActualizar = [];

    for (const item of items) {
      if (!item.producto || !item.cantidad || item.cantidad < 1) {
        return res.status(400).json({ mensaje: 'Datos de producto o cantidad inválidos' });
      }

      const productoDB = await Producto.findById(item.producto);
      if (!productoDB) {
        return res.status(404).json({ mensaje: `Producto no encontrado: ${item.producto}` });
      }

      if (productoDB.stock < item.cantidad) {
        return res.status(400).json({
          mensaje: `Stock insuficiente para ${productoDB.nombre}. Disponible: ${productoDB.stock}`
        });
      }

      totalCalculado += productoDB.precio * item.cantidad;

      itemsProcesados.push({
        producto: productoDB._id,
        nombre: productoDB.nombre,
        precio: productoDB.precio,
        cantidad: item.cantidad
      });

      productosParaActualizar.push({ productoDB, cantidad: item.cantidad });
    }

    for (const { productoDB, cantidad } of productosParaActualizar) {
      productoDB.stock -= cantidad;
      await productoDB.save();
    }

    const nuevoPedido = await Pedido.create({
      usuario: req.usuario.id,
      items: itemsProcesados,
      total: totalCalculado
    });

    res.status(201).json(nuevoPedido);
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({ mensaje: 'ID de producto inválido' });
    }
    res.status(500).json({ mensaje: 'Error al crear el pedido', error: error.message });
  }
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