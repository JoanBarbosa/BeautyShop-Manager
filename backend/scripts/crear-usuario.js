
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import bcrypt from 'bcryptjs';
import readline from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';

import Usuario from '../src/models/usuario.model.js';

const raizBackend = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '..'
);

dotenv.config({
  path: path.join(raizBackend, '.env'),
});

const solicitar = async (rl, pregunta) => {
  const respuesta = await rl.question(pregunta);
  return respuesta.trim();
};

const ejecutar = async () => {
  const rl = readline.createInterface({ input, output });

  try {
    const uri = process.env.MONGODB_URI;

    if (!uri) {
      throw new Error('No se ha configurado MONGODB_URI.');
    }

    const nombre = await solicitar(rl, 'Nombre del administrador: ');
    const correo = (
      await solicitar(rl, 'Correo del administrador: ')
    ).toLowerCase();

    const password = await solicitar(
      rl,
      'Contraseña (mínimo 12 caracteres): '
    );

    if (!nombre || !correo || password.length < 12) {
      throw new Error(
        'Debes proporcionar nombre, correo y una contraseña de al menos 12 caracteres.'
      );
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) {
      throw new Error('El correo electrónico no tiene un formato válido.');
    }

    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 5000,
    });

    const usuarioExistente = await Usuario.findOne({ correo });

    if (usuarioExistente) {
      throw new Error('Ya existe un usuario registrado con ese correo.');
    }

    const usuario = await Usuario.create({
      nombre,
      correo,
      password,
      rol: 'admin',
      activo: true,
    });

    console.log('\nAdministrador creado correctamente.');
    console.log(`Nombre: ${usuario.nombre}`);
    console.log(`Correo: ${usuario.correo}`);
    console.log(`Rol: ${usuario.rol}`);
  } catch (error) {
    console.error('\nNo fue posible crear el administrador:', error.message);
    process.exitCode = 1;
  } finally {
    rl.close();

    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
  }
};

ejecutar();
