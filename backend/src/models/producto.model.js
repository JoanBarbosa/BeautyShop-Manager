
import mongoose from 'mongoose';

const productoSchema = new mongoose.Schema(
  {
    nombre: {
      type: String,
      required: [true, 'El nombre del producto es obligatorio'],
      trim: true,
      maxlength: 120,
    },

    descripcion: {
      type: String,
      trim: true,
      default: '',
    },

    precio: {
      type: Number,
      required: [true, 'El precio es obligatorio'],
      min: [0, 'El precio no puede ser negativo'],
    },

    stock: {
      type: Number,
      default: 0,
      min: [0, 'El stock no puede ser negativo'],
    },

    categoria: {
      type: String,
      trim: true,
      default: 'Sin categoría',
    },

    imagen: {
      type: String,
      trim: true,
      default: '',
    },

    activo: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

const Producto = mongoose.model('Producto', productoSchema);

export default Producto;
