
import React, { useState } from "react";
import { Link } from "react-router-dom";

import Navbar from "../components/Navbar";
import { useAppContext } from "../context/AppContext";

function CheckoutPage() {
  const { cart, cartCount, cartSubtotal, clearCart } = useAppContext();

  // Datos del formulario
  const [form, setForm] = useState({
    nombres: "",
    apellidos: "",
    tipoDocumento: "CC",
    numeroDocumento: "",
    correo: "",
    telefono: "",
    departamento: "",
    ciudad: "",
    barrio: "",
    direccion: "",
    referencias: "",
    aceptaDatos: false,
    aceptaCondiciones: false,
  });

  // Estados de la página
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [order, setOrder] = useState(null);

  // Formato de precios colombianos
  const formatPrice = (value) =>
    Number(value || 0).toLocaleString("es-CO", {
      style: "currency",
      currency: "COP",
      maximumFractionDigits: 0,
    });

  // Actualizar campos del formulario
  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;

    setForm((current) => ({
      ...current,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  // Registrar pedido en el backend
  const handleSubmit = async (event) => {
    event.preventDefault();

    if (isSubmitting) return;

    if (cart.length === 0) {
      setMessage("No hay productos en el carrito.");
      return;
    }

    setMessage("");
    setIsSubmitting(true);

    try {
      const pedido = {
        cliente: {
          nombres: form.nombres.trim(),
          apellidos: form.apellidos.trim(),
          tipoDocumento: form.tipoDocumento,
          numeroDocumento: form.numeroDocumento.trim(),
          correo: form.correo.trim(),
          telefono: form.telefono.trim(),
        },

        direccionEntrega: {
          departamento: form.departamento.trim(),
          ciudad: form.ciudad.trim(),
          barrio: form.barrio.trim(),
          direccion: form.direccion.trim(),
          referencias: form.referencias.trim(),
        },

        productos: cart.map((product) => ({
          productoId: product._id,
          cantidad: product.quantity,
        })),
      };

      const response = await fetch(
        "http://localhost:4000/api/pedidos",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(pedido),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "No fue posible registrar el pedido."
        );
      }

      // Guardar pedido y vaciar carrito únicamente si fue exitoso
      setOrder(data.pedido);
      clearCart();

    } catch (error) {
      console.error("Error registrando el pedido:", error);

      setMessage(
        error.message || "Error de conexión con el servidor."
      );

    } finally {
      setIsSubmitting(false);
    }
  };

  // ==========================================
  // 1. PANTALLA DE CONFIRMACIÓN DEL PEDIDO
  // ==========================================

  if (order) {
    return (
      <>
        <Navbar />

        <section className="checkout-page">
          <div className="checkout-card">
            <h1>¡Pedido registrado correctamente!</h1>

            <p>
              Gracias por comprar en Beautiful Shop.
              Hemos recibido tu pedido.
            </p>

            <p>
              <strong>Número de pedido:</strong>
              <br />
              {order._id}
            </p>

            <p>
              <strong>Cliente:</strong>{" "}
              {order.cliente.nombres} {order.cliente.apellidos}
            </p>

            <p>
              <strong>Subtotal:</strong>{" "}
              {formatPrice(order.subtotal)}
            </p>

            <p>
              <strong>Estado:</strong>{" "}
              {order.estado}
            </p>

            <p>
              El costo de envío está pendiente de cálculo.
              Te informaremos el valor definitivo antes de habilitar
              el pago.
            </p>

            <Link to="/" className="back-button">
              VOLVER A LA TIENDA
            </Link>
          </div>
        </section>

        <footer className="footer">
          © 2026 Beautiful Shop. Todos los derechos reservados.
        </footer>
      </>
    );
  }

  // ==========================================
  // 2. PANTALLA CUANDO EL CARRITO ESTÁ VACÍO
  // ==========================================

  if (cart.length === 0) {
    return (
      <>
        <Navbar />

        <section className="checkout-empty">
          <h2>No tienes productos para comprar</h2>

          <p>
            Agrega productos al carrito antes de continuar.
          </p>

          <Link to="/" className="back-button">
            VOLVER A LA TIENDA
          </Link>
        </section>

        <footer className="footer">
          © 2026 Beautiful Shop. Todos los derechos reservados.
        </footer>
      </>
    );
  }

  // ==========================================
  // 3. FORMULARIO DE FINALIZACIÓN DE COMPRA
  // ==========================================

  return (
    <>
      <Navbar />

      <section className="checkout-page">

        <div className="checkout-heading">
          <span>BEAUTIFUL SHOP</span>

          <h1>Finalizar compra</h1>

          <p>
            Completa tus datos para preparar el envío de tu pedido.
          </p>
        </div>

        <form
          className="checkout-layout"
          onSubmit={handleSubmit}
        >

          <div className="checkout-form">

            {/* INFORMACIÓN DEL COMPRADOR */}

            <section className="checkout-card">
              <h2>1. Información del comprador</h2>

              <div className="checkout-fields">

                <label>
                  Nombres *
                  <input
                    name="nombres"
                    value={form.nombres}
                    onChange={handleChange}
                    required
                    maxLength={80}
                    autoComplete="given-name"
                  />
                </label>

                <label>
                  Apellidos *
                  <input
                    name="apellidos"
                    value={form.apellidos}
                    onChange={handleChange}
                    required
                    maxLength={80}
                    autoComplete="family-name"
                  />
                </label>

                <label>
                  Tipo de documento *

                  <select
                    name="tipoDocumento"
                    value={form.tipoDocumento}
                    onChange={handleChange}
                    required
                  >
                    <option value="CC">
                      Cédula de ciudadanía
                    </option>

                    <option value="CE">
                      Cédula de extranjería
                    </option>

                    <option value="PPT">
                      Permiso por protección temporal
                    </option>

                    <option value="PASAPORTE">
                      Pasaporte
                    </option>
                  </select>
                </label>

                <label>
                  Número de documento *

                  <input
                    name="numeroDocumento"
                    value={form.numeroDocumento}
                    onChange={handleChange}
                    required
                    maxLength={30}
                    autoComplete="off"
                  />
                </label>

                <label>
                  Correo electrónico *

                  <input
                    type="email"
                    name="correo"
                    value={form.correo}
                    onChange={handleChange}
                    required
                    maxLength={120}
                    autoComplete="email"
                  />
                </label>

                <label>
                  Teléfono / WhatsApp *

                  <input
                    type="tel"
                    name="telefono"
                    value={form.telefono}
                    onChange={handleChange}
                    required
                    maxLength={20}
                    autoComplete="tel"
                  />
                </label>

              </div>
            </section>

            {/* DIRECCIÓN DE ENTREGA */}

            <section className="checkout-card">
              <h2>2. Dirección de entrega</h2>

              <div className="checkout-fields">

                <label>
                  Departamento *

                  <input
                    name="departamento"
                    value={form.departamento}
                    onChange={handleChange}
                    required
                    maxLength={80}
                    autoComplete="address-level1"
                  />
                </label>

                <label>
                  Ciudad o municipio *

                  <input
                    name="ciudad"
                    value={form.ciudad}
                    onChange={handleChange}
                    required
                    maxLength={80}
                    autoComplete="address-level2"
                  />
                </label>

                <label>
                  Barrio *

                  <input
                    name="barrio"
                    value={form.barrio}
                    onChange={handleChange}
                    required
                    maxLength={80}
                  />
                </label>

                <label className="field-full">
                  Dirección completa *

                  <input
                    name="direccion"
                    value={form.direccion}
                    onChange={handleChange}
                    required
                    maxLength={180}
                    placeholder="Ej. Calle 10 # 20-30, apartamento 201"
                    autoComplete="street-address"
                  />
                </label>

                <label className="field-full">
                  Indicaciones adicionales

                  <textarea
                    name="referencias"
                    value={form.referencias}
                    onChange={handleChange}
                    rows={3}
                    maxLength={300}
                    placeholder="Referencias para encontrar la dirección..."
                  />
                </label>

              </div>
            </section>

            {/* AUTORIZACIONES */}

            <section className="checkout-card checkout-consents">
              <h2>3. Autorizaciones</h2>

              <label className="consent-option">
                <input
                  type="checkbox"
                  name="aceptaDatos"
                  checked={form.aceptaDatos}
                  onChange={handleChange}
                  required
                />

                <span>
                  Autorizo el tratamiento de mis datos personales
                  conforme a la política de privacidad de la tienda. *
                </span>
              </label>

              <label className="consent-option">
                <input
                  type="checkbox"
                  name="aceptaCondiciones"
                  checked={form.aceptaCondiciones}
                  onChange={handleChange}
                  required
                />

                <span>
                  Acepto las condiciones de compra y envío. *
                </span>
              </label>

            </section>

            {/* BOTÓN DE CONFIRMACIÓN */}

            <button
              type="submit"
              className="checkout-submit"
              disabled={isSubmitting}
            >
              {isSubmitting
                ? "REGISTRANDO PEDIDO..."
                : "CONFIRMAR PEDIDO"}
            </button>

            {/* MENSAJES DE ERROR */}

            {message && (
              <p className="checkout-feedback" role="alert">
                {message}
              </p>
            )}

            <Link
              to="/carrito"
              className="checkout-back"
            >
              ← Volver al carrito
            </Link>

          </div>

          {/* RESUMEN DEL PEDIDO */}

          <aside className="checkout-summary">

            <h2>Resumen de tu pedido</h2>

            {cart.map((product) => (
              <div
                className="checkout-product"
                key={product._id}
              >
                <div>
                  <strong>{product.nombre}</strong>

                  <span>
                    Cantidad: {product.quantity}
                  </span>
                </div>

                <strong>
                  {formatPrice(
                    Number(product.precio) * product.quantity
                  )}
                </strong>
              </div>
            ))}

            <div className="checkout-summary-line">
              <span>Unidades</span>

              <strong>{cartCount}</strong>
            </div>

            <div className="checkout-summary-line">
              <span>Subtotal</span>

              <strong>{formatPrice(cartSubtotal)}</strong>
            </div>

            <div className="checkout-summary-line">
              <span>Envío</span>

              <strong>Por calcular</strong>
            </div>

            <div className="checkout-total">
              <span>Total parcial</span>

              <strong>{formatPrice(cartSubtotal)}</strong>
            </div>

            <p className="checkout-summary-note">
              El valor definitivo, incluido el envío, se calculará
              antes de generar el pago.
            </p>

          </aside>

        </form>
      </section>

      <footer className="footer">
        © 2026 Beautiful Shop. Todos los derechos reservados.
      </footer>
    </>
  );
}

export default CheckoutPage;
