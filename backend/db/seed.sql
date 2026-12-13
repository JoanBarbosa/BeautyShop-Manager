-- Datos ficticios para la demostración.
-- Administradora: ana.admin@beautyshop.test / Admin123*
-- Vendedora: lucia.ventas@beautyshop.test / Vendedor123*
-- Ejecutar después de schema.sql. Vacía las tablas antes de insertar, para poder repetirlo.

BEGIN;

TRUNCATE TABLE
  detalle_compra,
  compra,
  mov_financiero,
  detalle_venta,
  venta,
  producto,
  cliente,
  proveedor,
  usuario,
  categoria,
  rol
RESTART IDENTITY CASCADE;

INSERT INTO rol (nombre) VALUES
  ('administradora'),
  ('vendedor');

INSERT INTO usuario (id_rol, nombre, correo, clave_hash)
SELECT id_rol, 'Ana Gómez', 'ana.admin@beautyshop.test',
       '$2b$10$.NvpYQJxFmmY5xIfqkWWLuxm/0qs4gKCf6tFaY7Qa9YlHqCByewEG'
FROM rol
WHERE nombre = 'administradora';

INSERT INTO usuario (id_rol, nombre, correo, clave_hash)
SELECT id_rol, 'Lucía Pérez', 'lucia.ventas@beautyshop.test',
       '$2b$10$rlL973e4hAoHav.jVwMitOTJ7O8iiERJ.oTVbgRUJM/HJprMKMR9a'
FROM rol
WHERE nombre = 'vendedor';

INSERT INTO categoria (nombre) VALUES
  ('Rostro'),
  ('Labios'),
  ('Ojos'),
  ('Accesorios');

-- Seis productos. El labial queda en stock 0 (agotado).
-- La máscara tiene stock por debajo del mínimo (stock bajo).
INSERT INTO producto (
  id_categoria, nombre, descripcion, precio_compra, precio_venta,
  stock, stock_minimo, imagen_url, publicado, activo
)
SELECT c.id_categoria, v.nombre, v.descripcion,
       v.precio_compra::numeric(12, 2), v.precio_venta::numeric(12, 2),
       v.stock::integer, v.stock_minimo::integer, v.imagen_url, TRUE, TRUE
FROM (
  VALUES
    (
      'Rostro',
      'Base líquida mate',
      'Base de larga duración para piel mixta.',
      120.00, 249.90, 18, 5,
      'https://placehold.co/400x400/png?text=Base+liquida'
    ),
    (
      'Rostro',
      'Rubor en polvo rosa',
      'Rubor compacto de tono rosa suave.',
      80.00, 159.00, 10, 4,
      'https://placehold.co/400x400/png?text=Rubor'
    ),
    (
      'Labios',
      'Labial rojo clásico',
      'Labial cremoso. En la demo está agotado.',
      45.00, 129.00, 0, 3,
      'https://placehold.co/400x400/png?text=Labial+rojo'
    ),
    (
      'Labios',
      'Brillo labial nude',
      'Brillo transparente con acabado nude.',
      40.00, 99.50, 22, 5,
      'https://placehold.co/400x400/png?text=Brillo+nude'
    ),
    (
      'Ojos',
      'Máscara volumen negro',
      'Máscara de pestañas. Stock por debajo del mínimo.',
      70.00, 189.00, 3, 6,
      'https://placehold.co/400x400/png?text=Mascara'
    ),
    (
      'Accesorios',
      'Diadema de perlas',
      'Diadema rígida con perlas sintéticas.',
      55.00, 149.00, 14, 2,
      'https://placehold.co/400x400/png?text=Diadema'
    )
) AS v (
  categoria, nombre, descripcion, precio_compra, precio_venta,
  stock, stock_minimo, imagen_url
)
JOIN categoria AS c ON c.nombre = v.categoria;

COMMIT;
