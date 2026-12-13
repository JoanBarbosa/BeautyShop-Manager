
import express from 'express';
import cors from 'cors';

import healthRoutes from './routes/health.routes.js';
import productoRoutes from './routes/producto.routes.js';

import notFound from './middlewares/not-found.middleware.js';
import errorHandler from './middlewares/error.middleware.js';

import pedidoRoutes from './routes/pedido.routes.js';
import authRoutes from './routes/auth.routes.js';

const app = express();

app.disable('x-powered-by');

app.use(cors());
app.use(express.json({ limit: '1mb' }));

app.get('/', (_req, res) => {
  res.json({
    success: true,
    message: 'BeautyShop Manager API',
  });
});

// Rutas principales
app.use('/api/health', healthRoutes);
app.use('/api/productos', productoRoutes);

// Rutas de pedidos
app.use('/api/pedidos', pedidoRoutes);

// Rutas de autenticación
app.use('/api/auth', authRoutes);

// Middlewares de manejo de errores al final
app.use(notFound);
app.use(errorHandler);



export default app;
