const express = require('express');
const router = express.Router();
const {
  crearPedido,
  obtenerMisPedidos,
  obtenerTodosLosPedidos,
  actualizarEstadoPedido
} = require('../controllers/pedidoController');

const { verificarToken, esAdmin } = require('../middlewares/auth');

// Rutas para clientes y admins
router.get('/mis-pedidos', verificarToken, obtenerMisPedidos);
router.post('/', verificarToken, crearPedido);

// Rutas exclusivas para admins
router.get('/', verificarToken, esAdmin, obtenerTodosLosPedidos);
router.put('/:id/estado', verificarToken, esAdmin, actualizarEstadoPedido);

module.exports = router;