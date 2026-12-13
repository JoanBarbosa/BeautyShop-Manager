import { Router } from 'express';

import {
  crearPedido,
  obtenerPedidoPorId,
  obtenerPedidosAdmin,
  actualizarEstadoPedido,
} from '../controllers/pedido.controller.js';

import { verificarAdmin } from '../middlewares/auth.middleware.js';

const router = Router();

// Registro público desde el checkout
router.post('/', crearPedido);

// Rutas administrativas protegidas
router.get('/admin', verificarAdmin, obtenerPedidosAdmin);

router.patch(
  '/:id/estado',
  verificarAdmin,
  actualizarEstadoPedido
);

// Consultar un pedido individual
router.get('/:id', verificarAdmin, obtenerPedidoPorId);

export default router;