const express = require('express')
const router = express.Router()

const {
    obtenerProductos,
    obtenerProductoPorId,
    crearProducto,
    actualizarProducto,
    eliminarProducto
} = require('../controllers/productoController')

const upload = require('../middlewares/upload')
const { verificarToken, esAdmin } = require('../middlewares/auth')

// Rutas públicas
router.get('/', obtenerProductos)
router.get('/:id', obtenerProductoPorId)

// Rutas de administrador
router.post('/', verificarToken, esAdmin, upload.single('imagen'), crearProducto)
router.put('/:id', verificarToken, esAdmin, upload.single('imagen'), actualizarProducto)
router.delete('/:id', verificarToken, esAdmin, eliminarProducto)

module.exports = router