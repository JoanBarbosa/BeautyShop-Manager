-- BeautyShop Manager
-- Esquema PostgreSQL: 11 tablas.
-- Se puede volver a ejecutar: primero elimina las tablas de esta aplicación.

BEGIN;

DROP TABLE IF EXISTS detalle_compra CASCADE;
DROP TABLE IF EXISTS compra CASCADE;
DROP TABLE IF EXISTS mov_financiero CASCADE;
DROP TABLE IF EXISTS detalle_venta CASCADE;
DROP TABLE IF EXISTS venta CASCADE;
DROP TABLE IF EXISTS producto CASCADE;
DROP TABLE IF EXISTS cliente CASCADE;
DROP TABLE IF EXISTS proveedor CASCADE;
DROP TABLE IF EXISTS usuario CASCADE;
DROP TABLE IF EXISTS categoria CASCADE;
DROP TABLE IF EXISTS rol CASCADE;

-- Quién puede hacer qué. En el MVP hay dos roles: administradora y vendedor.
CREATE TABLE rol (
  id_rol SMALLINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  nombre VARCHAR(30) NOT NULL UNIQUE
);

-- Cuenta de acceso al panel. La contraseña nunca se guarda en claro: solo el hash bcrypt.
CREATE TABLE usuario (
  id_usuario INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  id_rol SMALLINT NOT NULL REFERENCES rol (id_rol),
  nombre VARCHAR(80) NOT NULL,
  correo VARCHAR(120) NOT NULL UNIQUE,
  clave_hash TEXT NOT NULL,
  activo BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE categoria (
  id_categoria INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  nombre VARCHAR(60) NOT NULL UNIQUE
);

-- activo = false es la baja lógica (RN-04). No hay DELETE físico de productos.
CREATE TABLE producto (
  id_producto INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  id_categoria INTEGER NOT NULL REFERENCES categoria (id_categoria),
  nombre VARCHAR(120) NOT NULL,
  descripcion TEXT,
  precio_compra NUMERIC(12, 2) NOT NULL,
  precio_venta NUMERIC(12, 2) NOT NULL,
  stock INTEGER NOT NULL,
  stock_minimo INTEGER NOT NULL DEFAULT 0,
  imagen_url TEXT,
  publicado BOOLEAN NOT NULL DEFAULT FALSE,
  activo BOOLEAN NOT NULL DEFAULT TRUE,
  CONSTRAINT producto_precio_compra_no_negativo CHECK (precio_compra >= 0),
  CONSTRAINT producto_precio_venta_no_negativo CHECK (precio_venta >= 0),
  CONSTRAINT producto_stock_no_negativo CHECK (stock >= 0),
  CONSTRAINT producto_stock_minimo_no_negativo CHECK (stock_minimo >= 0)
);

CREATE INDEX idx_producto_nombre ON producto (nombre);
CREATE INDEX idx_producto_categoria ON producto (id_categoria);

-- Marcador de la iteración 2. La API de clientes no entra en este MVP.
CREATE TABLE cliente (
  id_cliente INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  nombre VARCHAR(120) NOT NULL,
  telefono VARCHAR(30),
  correo VARCHAR(120),
  activo BOOLEAN NOT NULL DEFAULT TRUE
);

-- Marcador de la iteración 2, junto con compra y detalle_compra.
CREATE TABLE proveedor (
  id_proveedor INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  nombre VARCHAR(120) NOT NULL,
  telefono VARCHAR(30),
  correo VARCHAR(120),
  activo BOOLEAN NOT NULL DEFAULT TRUE
);

-- id_cliente es opcional: una venta de mostrador puede no tener cliente registrado.
-- estado pasa de registrada a anulada; la fila no se borra (RN-02).
CREATE TABLE venta (
  id_venta INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  id_cliente INTEGER REFERENCES cliente (id_cliente),
  id_usuario INTEGER NOT NULL REFERENCES usuario (id_usuario),
  fecha TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  metodo_pago VARCHAR(20) NOT NULL,
  total NUMERIC(12, 2) NOT NULL,
  estado VARCHAR(20) NOT NULL DEFAULT 'registrada',
  motivo_anulacion TEXT,
  CONSTRAINT venta_metodo_pago_valido CHECK (metodo_pago IN ('efectivo', 'transferencia', 'tarjeta')),
  CONSTRAINT venta_estado_valido CHECK (estado IN ('registrada', 'anulada')),
  CONSTRAINT venta_total_no_negativo CHECK (total >= 0),
  CONSTRAINT venta_motivo_coherente CHECK (
    (estado = 'registrada' AND motivo_anulacion IS NULL)
    OR (
      estado = 'anulada'
      AND motivo_anulacion IS NOT NULL
      AND LENGTH(BTRIM(motivo_anulacion)) > 0
    )
  )
);

CREATE INDEX idx_venta_fecha ON venta (fecha);

-- precio_unitario se copia al vender. Un cambio de precio posterior no altera esta venta.
CREATE TABLE detalle_venta (
  id_detalle INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  id_venta INTEGER NOT NULL REFERENCES venta (id_venta),
  id_producto INTEGER NOT NULL REFERENCES producto (id_producto),
  cantidad INTEGER NOT NULL,
  precio_unitario NUMERIC(12, 2) NOT NULL,
  CONSTRAINT detalle_venta_cantidad_positiva CHECK (cantidad > 0),
  CONSTRAINT detalle_venta_precio_no_negativo CHECK (precio_unitario >= 0)
);

-- Marcador de la iteración 2. Sin endpoints en este MVP.
CREATE TABLE compra (
  id_compra INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  id_proveedor INTEGER NOT NULL REFERENCES proveedor (id_proveedor),
  id_usuario INTEGER NOT NULL REFERENCES usuario (id_usuario),
  fecha TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  total NUMERIC(12, 2) NOT NULL DEFAULT 0,
  CONSTRAINT compra_total_no_negativo CHECK (total >= 0)
);

CREATE TABLE detalle_compra (
  id_detalle INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  id_compra INTEGER NOT NULL REFERENCES compra (id_compra),
  id_producto INTEGER NOT NULL REFERENCES producto (id_producto),
  cantidad INTEGER NOT NULL,
  precio_unitario NUMERIC(12, 2) NOT NULL,
  CONSTRAINT detalle_compra_cantidad_positiva CHECK (cantidad > 0),
  CONSTRAINT detalle_compra_precio_no_negativo CHECK (precio_unitario >= 0)
);

-- Ingreso al registrar una venta y egreso al anularla. id_venta enlaza el movimiento con la venta.
-- La pantalla de finanzas es de la iteración 3; la tabla sí se usa al vender.
CREATE TABLE mov_financiero (
  id_movimiento INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  tipo VARCHAR(20) NOT NULL,
  concepto VARCHAR(200) NOT NULL,
  monto NUMERIC(12, 2) NOT NULL,
  fecha TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  id_venta INTEGER REFERENCES venta (id_venta),
  CONSTRAINT mov_financiero_tipo_valido CHECK (tipo IN ('ingreso', 'egreso')),
  CONSTRAINT mov_financiero_monto_positivo CHECK (monto > 0)
);

COMMIT;
