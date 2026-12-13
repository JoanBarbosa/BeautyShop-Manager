import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';

import {
  iniciarSesion,
} from '../controllers/auth.controller.js';

import {
  verificarAdmin,
} from '../middlewares/auth.middleware.js';

const router = Router();

// Limitar intentos de inicio de sesión.
const limiteInicioSesion = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Demasiados intentos. Inténtalo nuevamente en 15 minutos.',
  },
});

// Inicio de sesión público.
router.post('/login', limiteInicioSesion, iniciarSesion);

// Consultar los datos del administrador autenticado.
router.get('/me', verificarAdmin, (req, res) => {
  return res.status(200).json({
    success: true,
    usuario: {
      id: req.usuario._id,
      nombre: req.usuario.nombre,
      correo: req.usuario.correo,
      rol: req.usuario.rol,
    },
  });
});

export default router;