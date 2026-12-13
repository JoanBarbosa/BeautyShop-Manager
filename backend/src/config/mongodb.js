import mongoose from 'mongoose';

export const conectarMongoDB = async () => {
  try {
    const uri = process.env.MONGODB_URI;

    if (!uri) {
      throw new Error('No se ha configurado MONGODB_URI');
    }

    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 5000,
    });

    console.log('MongoDB conectado correctamente');
    console.log(`Base de datos: ${mongoose.connection.name}`);

  } catch (error) {
    console.error('Error al conectar con MongoDB:', error.message);
    throw error;
  }
};