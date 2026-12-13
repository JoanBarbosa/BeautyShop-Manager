
import mongoose from 'mongoose';
import Producto from '../models/producto.model.js';

// Listado público: únicamente productos activos.
export const obtenerProductos = async (req, res, next) => {
  try {
    const productos = await Producto.find({ activo: true })
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      total: productos.length,
      productos,
    });
  } catch (error) {
    next(error);
  }
};

// Listado administrativo: incluye activos e inactivos.
export const obtenerProductosAdmin = async (req, res, next) => {
  try {
    const productos = await Producto.find()
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      total: productos.length,
      productos,
    });
  } catch (error) {
    next(error);
  }
};

// Crear un producto (solo administrador).
export const crearProducto = async (req, res, next) => {
  try {
    const {
      nombre,
      descripcion,
      precio,
      stock,
      categoria,
      imagen,
    } = req.body;

    const producto = await Producto.create({
      nombre,
      descripcion,
      precio,
      stock,
      categoria,
      imagen,
      activo: true,
    });

    return res.status(201).json({
      success: true,
      message: 'Producto creado correctamente.',
      producto,
    });
  } catch (error) {
    next(error);
  }
};

// Obtener un producto por ID.
export const obtenerProductoPorId = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: 'El identificador del producto no es válido.',
      });
    }

    const producto = await Producto.findById(req.params.id);

    if (!producto) {
      return res.status(404).json({
        success: false,
        message: 'Producto no encontrado.',
      });
    }

    return res.status(200).json({
      success: true,
      producto,
    });
  } catch (error) {
    next(error);
  }
};

// Editar información de un producto (solo administrador).
export const actualizarProducto = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: 'El identificador del producto no es válido.',
      });
    }

    const camposPermitidos = [
      'nombre',
      'descripcion',
      'precio',
      'stock',
      'categoria',
      'imagen',
    ];

    const cambios = {};

    for (const campo of camposPermitidos) {
      if (req.body[campo] !== undefined) {
        cambios[campo] = req.body[campo];
      }
    }

    if (Object.keys(cambios).length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No se enviaron campos para actualizar.',
      });
    }

    const producto = await Producto.findByIdAndUpdate(
      req.params.id,
      { $set: cambios },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!producto) {
      return res.status(404).json({
        success: false,
        message: 'Producto no encontrado.',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Producto actualizado correctamente.',
      producto,
    });
  } catch (error) {
    next(error);
  }
};

// Activar o desactivar un producto (solo administrador).
export const cambiarEstadoProducto = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: 'El identificador del producto no es válido.',
      });
    }

    const { activo } = req.body;

    if (typeof activo !== 'boolean') {
      return res.status(400).json({
        success: false,
        message: 'Debes indicar activo como true o false.',
      });
    }

    const producto = await Producto.findByIdAndUpdate(
      req.params.id,
      { $set: { activo } },
      { new: true, runValidators: true }
    );

    if (!producto) {
      return res.status(404).json({
        success: false,
        message: 'Producto no encontrado.',
      });
    }

    return res.status(200).json({
      success: true,
      message: activo
        ? 'Producto activado correctamente.'
        : 'Producto desactivado correctamente.',
      producto,
    });
  } catch (error) {
    next(error);
  }
};
