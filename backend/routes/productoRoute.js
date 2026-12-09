const express = require('express')
const router = express.Router()
const upload = require('../middlewares/upload')
const { crearProducto, actualizarProducto } = require('../controllers/productoController')
// const { verificarToken, esAdmin } = require('../middlewares/auth')

router.post('/', /* verificarToken, esAdmin, */ upload.single('imagen'), crearProducto)
router.put('/:id', /* verificarToken, esAdmin, */ upload.single('imagen'), actualizarProducto)

module.exports = router