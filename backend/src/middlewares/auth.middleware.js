
import jwt from 'jsonwebtoken';
import Usuario from '../models/usuario.model.js';

export const verificarAdmin = async (req, res, next) => {
  try {
    const autorizacion = req.headers.authorization;

    // Comprobar que exista el encabezado Bearer.
    if (!autorizacion || !autorizacion.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'No estás autenticado. Debes iniciar sesión.',
      });
    }

    const token = autorizacion.split(' ')[1];

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Token de autenticación no proporcionado.',
      });
    }

    // Verificar firma y vencimiento del JWT.
    let payload;

    try {
      payload = jwt.verify(token, process.env.JWT_SECRET);
    } catch (error) {
      if (
        error instanceof jwt.JsonWebTokenError ||
        error instanceof jwt.TokenExpiredError
      ) {
        return res.status(401).json({
          success: false,
          message: 'El token es inválido o ha expirado. Inicia sesión nuevamente.',
        });
      }

      throw error;
    }

    // Consultar el usuario directamente en MongoDB.
    const usuario = await Usuario.findById(payload.sub).select(
      '_id nombre correo rol activo'
    );

    if (!usuario || !usuario.activo) {
      return res.status(401).json({
        success: false,
        message: 'El usuario no existe o está desactivado.',
      });
    }

    // Comprobar los permisos del usuario.
    if (usuario.rol !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'No tienes permisos para acceder a este recurso.',
      });
    }

    // Poner los datos del administrador a disposición de la ruta.
    req.usuario = usuario;

    next();
  } catch (error) {
    next(error);
  }
};
