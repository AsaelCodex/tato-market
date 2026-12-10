const fs = require('node:fs/promises')
const path = require('node:path')
const directorioUploads = require('../config/uploads')
const Producto = require('../models/Producto')

const obtenerProductos = async (req, res) => {
    try {
        const { buscar, categoria } = req.query
        const filtro = {}

        if (buscar) {
            filtro.nombre = { $regex: buscar, $options: 'i' }
        }

        if (categoria) {
            filtro.categoria = categoria
        }

        const productos = await Producto.find(filtro)
        res.status(200).json(productos)
    } catch (error) {
        return res.status(500).json({ mensaje: 'Error consultando los productos' })
    }
}

const obtenerProductoPorId = async (req, res) => {
    try {
        const { id } = req.params
        const producto = await Producto.findById(id)

        if (!producto) {
            return res.status(404).json({ mensaje: 'Producto no encontrado' })
        }

        res.status(200).json(producto)
    } catch (error) {
        if (error.name === 'CastError') {
            return res.status(400).json({ mensaje: 'Id no válido' })
        }

        return res.status(500).json({ mensaje: 'Error consultando el producto' })
    }
}

const crearProducto = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ mensaje: 'La imagen del producto es obligatoria' })
        }

        const { nombre, descripcion, precio, categoria, stock } = req.body

        const nuevoProducto = await Producto.create({
            nombre,
            descripcion,
            precio: Number(precio),
            categoria,
            stock: Number(stock),
            imagen: `uploads/${req.file.filename}`
        })

        res.status(201).json(nuevoProducto)
    } catch (error) {
        res.status(400).json({ mensaje: 'Error al crear el producto', error: error.message })
    }
}

const actualizarProducto = async (req, res) => {
    try {
        const datosActualizar = { ...req.body }

        if (datosActualizar.precio !== undefined) {
            datosActualizar.precio = Number(datosActualizar.precio)
        }

        if (datosActualizar.stock !== undefined) {
            datosActualizar.stock = Number(datosActualizar.stock)
        }

        if (req.file) {
            datosActualizar.imagen = `uploads/${req.file.filename}`
        }

        const productoActualizado = await Producto.findByIdAndUpdate(
            req.params.id,
            datosActualizar,
            { returnDocument: "after", runValidators: true }
        )

        if (!productoActualizado) {
            return res.status(404).json({ mensaje: 'Producto no encontrado' })
        }

        res.status(200).json(productoActualizado)
    } catch (error) {
        if (error.name === 'CastError') {
            return res.status(400).json({ mensaje: 'Id no válido' })
        }

        res.status(400).json({ mensaje: 'Error al actualizar el producto', error: error.message })
    }
}

const eliminarImagen = async (imagen) => {
    // Las fotos dentro de seed-images se conservan para las próximas siembras.
    const rutaLocal = /^(?:\.\/|\/)?uploads\/([^/\\:<>"|?*\x00-\x1f]+)$/.exec(imagen)
    if (!rutaLocal || /[. ]$/.test(rutaLocal[1])) return

    const rutaPublica = `uploads/${rutaLocal[1]}`
    const compartida = await Producto.exists({ imagen: { $in: [rutaPublica, `./${rutaPublica}`, `/${rutaPublica}`] } })
    if (compartida) return

    const archivo = path.join(directorioUploads, rutaLocal[1])
    try {
        const directorio = path.dirname(archivo)
        const directorioReal = await fs.realpath(directorio)
        if (path.relative(directorio, directorioReal) === '') {
            await fs.unlink(archivo)
        }
    } catch (error) {
        if (error.code !== 'ENOENT') throw error
    }
}

const eliminarProducto = async (req, res) => {
    try {
        const { id } = req.params
        const producto = await Producto.findByIdAndDelete(id)

        if (!producto) {
            return res.status(404).json({ mensaje: 'Producto no encontrado' })
        }

        try {
            await eliminarImagen(producto.imagen)
        } catch (error) {
            console.error('Error al eliminar la imagen del producto:', error)
            return res.status(500).json({ mensaje: 'Producto eliminado, pero no se pudo eliminar su imagen' })
        }

        res.status(200).json({ mensaje: 'Producto eliminado' })
    } catch (error) {
        if (error.name === 'CastError') {
            return res.status(400).json({ mensaje: 'Id no válido' })
        }

        return res.status(500).json({ mensaje: 'No se pudo eliminar' })
    }
}

module.exports = {
    obtenerProductos,
    obtenerProductoPorId,
    crearProducto,
    actualizarProducto,
    eliminarProducto
}
