
import jwt from 'jsonwebtoken';
import Usuario from '../models/usuario.model.js';

export const iniciarSesion = async (req, res, next) => {
  try {
    const { correo, password } = req.body;

    // Validar los datos recibidos.
    if (
      typeof correo !== 'string' ||
      typeof password !== 'string' ||
      !correo.trim() ||
      !password
    ) {
      return res.status(400).json({
        success: false,
        message: 'Debes ingresar el correo y la contraseña.',
      });
    }

    // Buscar el usuario incluyendo su contraseña cifrada.
    const usuario = await Usuario.findOne({
      correo: correo.trim().toLowerCase(),
    }).select('+password');

    // Evitar revelar si el correo está registrado.
    if (!usuario || !usuario.activo) {
      return res.status(401).json({
        success: false,
        message: 'Credenciales incorrectas.',
      });
    }

    // Comparar la contraseña ingresada con el hash almacenado.
    const passwordValida = await usuario.compararPassword(password);

    if (!passwordValida) {
      return res.status(401).json({
        success: false,
        message: 'Credenciales incorrectas.',
      });
    }

    // Generar el token de autenticación.
    const token = jwt.sign(
      {
        rol: usuario.rol,
      },
      process.env.JWT_SECRET,
      {
        subject: usuario._id.toString(),
        expiresIn: process.env.JWT_EXPIRA || '8h',
      }
    );

    return res.status(200).json({
      success: true,
      message: 'Inicio de sesión exitoso.',
      token,
      usuario: {
        id: usuario._id,
        nombre: usuario.nombre,
        correo: usuario.correo,
        rol: usuario.rol,
      },
    });
  } catch (error) {
    next(error);
  }
};
