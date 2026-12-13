import mongoose from 'mongoose';
import Producto from '../models/producto.model.js';
import Pedido from '../models/pedido.model.js';

// Estados permitidos por el modelo Pedido
const ESTADOS_PEDIDO = [
  'pendiente_calculo_envio',
  'pendiente_pago',
  'pagado',
  'en_preparacion',
  'enviado',
  'entregado',
  'cancelado',
];

// Crear un pedido desde la tienda
export const crearPedido = async (req, res, next) => {
  try {
    const {
      cliente,
      direccionEntrega,
      productos,
    } = req.body;

    const camposCliente = [
      'nombres',
      'apellidos',
      'tipoDocumento',
      'numeroDocumento',
      'correo',
      'telefono',
    ];

    const camposDireccion = [
      'departamento',
      'ciudad',
      'barrio',
      'direccion',
    ];

    if (
      !cliente ||
      camposCliente.some((campo) => !String(cliente[campo] || '').trim())
    ) {
      return res.status(400).json({
        success: false,
        message: 'Debes completar todos los datos del cliente.',
      });
    }

    if (
      !direccionEntrega ||
      camposDireccion.some(
        (campo) => !String(direccionEntrega[campo] || '').trim()
      )
    ) {
      return res.status(400).json({
        success: false,
        message: 'Debes completar la dirección de entrega.',
      });
    }

    if (!Array.isArray(productos) || productos.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'El pedido debe contener al menos un producto.',
      });
    }

    // Consolidar productos repetidos y validar cantidades e identificadores
    const cantidades = new Map();

    for (const item of productos) {
      const productoId = String(item.productoId || '');
      const cantidad = Number(item.cantidad);

      if (
        !mongoose.Types.ObjectId.isValid(productoId) ||
        !Number.isSafeInteger(cantidad) ||
        cantidad < 1
      ) {
        return res.status(400).json({
          success: false,
          message: 'Hay productos o cantidades inválidas en el pedido.',
        });
      }

      cantidades.set(
        productoId,
        (cantidades.get(productoId) || 0) + cantidad
      );
    }

    const ids = [...cantidades.keys()];

    const productosBD = await Producto.find({
      _id: { $in: ids },
      activo: true,
    });

    if (productosBD.length !== ids.length) {
      return res.status(400).json({
        success: false,
        message: 'Uno o más productos no existen o ya no están disponibles.',
      });
    }

    let subtotal = 0;
    const detallePedido = [];

    for (const producto of productosBD) {
      const cantidad = cantidades.get(producto._id.toString());

      if (producto.stock < cantidad) {
        return res.status(409).json({
          success: false,
          message: `Stock insuficiente para el producto: ${producto.nombre}.`,
        });
      }

      const precioUnitario = producto.precio;
      const subtotalProducto = precioUnitario * cantidad;

      subtotal += subtotalProducto;

      detallePedido.push({
        productoId: producto._id,
        nombre: producto.nombre,
        precioUnitario,
        cantidad,
        subtotal: subtotalProducto,
      });
    }

    // El envío todavía no se calcula y no se inicia ningún cobro.
    const pedido = await Pedido.create({
      cliente,
      direccionEntrega,
      productos: detallePedido,
      subtotal,
      costoEnvio: null,
      total: null,
      estado: 'pendiente_calculo_envio',
    });

    return res.status(201).json({
      success: true,
      message: 'Pedido registrado correctamente. El envío está pendiente de cálculo.',
      pedido,
    });
  } catch (error) {
    next(error);
  }
};

// Obtener todos los pedidos para el administrador
export const obtenerPedidosAdmin = async (req, res, next) => {
  try {
    const { estado } = req.query;

    const filtro = {};

    // Permitir filtrar por un estado específico
    if (estado) {
      if (!ESTADOS_PEDIDO.includes(estado)) {
        return res.status(400).json({
          success: false,
          message: 'El estado solicitado no es válido.',
          estadosPermitidos: ESTADOS_PEDIDO,
        });
      }

      filtro.estado = estado;
    }

    const pedidos = await Pedido.find(filtro)
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      total: pedidos.length,
      pedidos,
    });
  } catch (error) {
    next(error);
  }
};

// Obtener un pedido por su identificador
export const obtenerPedidoPorId = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: 'El identificador del pedido no es válido.',
      });
    }

    const pedido = await Pedido.findById(req.params.id);

    if (!pedido) {
      return res.status(404).json({
        success: false,
        message: 'Pedido no encontrado.',
      });
    }

    return res.status(200).json({
      success: true,
      pedido,
    });
  } catch (error) {
    next(error);
  }
};

// Actualizar el estado de un pedido desde el panel administrativo
export const actualizarEstadoPedido = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { estado } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'El identificador del pedido no es válido.',
      });
    }

    if (!estado || !ESTADOS_PEDIDO.includes(estado)) {
      return res.status(400).json({
        success: false,
        message: 'Debes proporcionar un estado válido.',
        estadosPermitidos: ESTADOS_PEDIDO,
      });
    }

    const pedido = await Pedido.findByIdAndUpdate(
      id,
      { $set: { estado } },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!pedido) {
      return res.status(404).json({
        success: false,
        message: 'Pedido no encontrado.',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Estado del pedido actualizado correctamente.',
      pedido,
    });
  } catch (error) {
    next(error);
  }
};