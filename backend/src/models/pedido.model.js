
import mongoose from 'mongoose';

const pedidoSchema = new mongoose.Schema(
  {
    cliente: {
      nombres: { type: String, required: true, trim: true },
      apellidos: { type: String, required: true, trim: true },
      tipoDocumento: {
        type: String,
        required: true,
        enum: ['CC', 'CE', 'PPT', 'PASAPORTE'],
      },
      numeroDocumento: { type: String, required: true, trim: true },
      correo: { type: String, required: true, trim: true, lowercase: true },
      telefono: { type: String, required: true, trim: true },
    },

    direccionEntrega: {
      departamento: { type: String, required: true, trim: true },
      ciudad: { type: String, required: true, trim: true },
      barrio: { type: String, required: true, trim: true },
      direccion: { type: String, required: true, trim: true },
      referencias: { type: String, trim: true, default: '' },
    },

    productos: [
      {
        productoId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'Producto',
          required: true,
        },
        nombre: { type: String, required: true },
        precioUnitario: { type: Number, required: true, min: 0 },
        cantidad: { type: Number, required: true, min: 1 },
        subtotal: { type: Number, required: true, min: 0 },
      },
    ],

    subtotal: { type: Number, required: true, min: 0 },

    // Se calculará cuando definamos la política de envíos.
    costoEnvio: { type: Number, default: null, min: 0 },
    total: { type: Number, default: null, min: 0 },

    estado: {
      type: String,
      enum: [
        'pendiente_calculo_envio',
        'pendiente_pago',
        'pagado',
        'en_preparacion',
        'enviado',
        'entregado',
        'cancelado',
      ],
      default: 'pendiente_calculo_envio',
    },

    pago: {
      proveedor: {
        type: String,
        enum: ['wompi'],
        default: 'wompi',
      },
      estado: {
        type: String,
        enum: ['no_iniciado', 'pendiente', 'aprobado', 'rechazado'],
        default: 'no_iniciado',
      },
      referencia: { type: String, default: null },
      transaccionId: { type: String, default: null },
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

const Pedido = mongoose.model('Pedido', pedidoSchema);

export default Pedido;
