
import { Router } from 'express';

import {
  obtenerProductos,
  obtenerProductosAdmin,
  obtenerProductoPorId,
  crearProducto,
  actualizarProducto,
  cambiarEstadoProducto,
} from '../controllers/product.controller.js';

import { verificarAdmin } from '../middlewares/auth.middleware.js';

const router = Router();

// Ruta pública: catálogo de la tienda.
router.get('/', obtenerProductos);

// Rutas administrativas: requieren autenticación.
router.get('/admin', verificarAdmin, obtenerProductosAdmin);
router.post('/', verificarAdmin, crearProducto);
router.patch('/:id', verificarAdmin, actualizarProducto);
router.patch('/:id/estado', verificarAdmin, cambiarEstadoProducto);

// Consulta individual utilizada por la tienda.
router.get('/:id', obtenerProductoPorId);

export default router;
