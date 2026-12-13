import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const raizBackend = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '..'
);

dotenv.config({
  path: path.join(raizBackend, '.env'),
});

const faltantes = ['MONGODB_URI', 'JWT_SECRET'].filter(
  (nombre) => !process.env[nombre]?.trim()
);

if (faltantes.length > 0) {
  console.error(
    `No se puede iniciar el servidor. Faltan variables: ${faltantes.join(', ')}.`
  );
  process.exit(1);
}

const { default: app } = await import('./app.js');
const { conectarMongoDB } = await import('./config/mongodb.js');

const iniciarServidor = async () => {
  try {
    await conectarMongoDB();

    const puerto = Number(process.env.PORT || 4000);

    app.listen(puerto, () => {
      console.log(`API escuchando en http://localhost:${puerto}`);
    });

  } catch (error) {
    console.error('No fue posible iniciar el servidor.');
    process.exit(1);
  }
};

iniciarServidor();