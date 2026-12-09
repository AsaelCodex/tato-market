const express = require('express');
const router = express.Router();
const {
  crearPedido,
  obtenerMisPedidos,
  obtenerTodosLosPedidos,
  actualizarEstadoPedido
} = require('../controllers/pedidoController');

const { verificarToken, esAdmin } = require('../middlewares/authMiddleware');

router.post('/', verificarToken, crearPedido);
router.get('/mis-pedidos', verificarToken, obtenerMisPedidos);

router.get('/', verificarToken, esAdmin, obtenerTodosLosPedidos);
router.put('/:id/estado', verificarToken, esAdmin, actualizarEstadoPedido);

module.exports = router;