
import React from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import { useAppContext } from "../context/AppContext";

function CartPage() {
  const {
    cart,
    cartCount,
    cartSubtotal,
    updateQuantity,
    removeFromCart,
  } = useAppContext();

  const formatPrice = (value) =>
    Number(value || 0).toLocaleString("es-CO", {
      style: "currency",
      currency: "COP",
      maximumFractionDigits: 0,
    });

  return (
    <>
      <Navbar />

      <section className="cart-page">
        <div className="cart-heading">
          <span>BEAUTIFUL SHOP</span>
          <h1>Mi carrito de compras</h1>
          <p>
            Revisa tus productos antes de continuar con tu compra.
          </p>
        </div>

        {cart.length === 0 ? (
          <div className="cart-empty">
            <span>🛍</span>
            <h2>Tu carrito está vacío</h2>
            <p>Descubre nuestros productos y agrega tus favoritos.</p>

            <Link to="/#productos" className="back-button">
              EXPLORAR PRODUCTOS
            </Link>
          </div>
        ) : (
          <div className="cart-layout">
            <div className="cart-products">
              {cart.map((product) => (
                <article className="cart-item" key={product._id}>
                  <div className="cart-item-image">
                    {product.imagen ? (
                      <img
                        src={product.imagen}
                        alt={product.nombre}
                      />
                    ) : (
                      <span>✿</span>
                    )}
                  </div>

                  <div className="cart-item-info">
                    <h3>{product.nombre}</h3>

                    <p>{formatPrice(product.precio)}</p>

                    <div className="cart-quantity">
                      <button
                        type="button"
                        aria-label={`Disminuir cantidad de ${product.nombre}`}
                        disabled={product.quantity <= 1}
                        onClick={() =>
                          updateQuantity(
                            product._id,
                            product.quantity - 1
                          )
                        }
                      >
                        −
                      </button>

                      <span>{product.quantity}</span>

                      <button
                        type="button"
                        aria-label={`Aumentar cantidad de ${product.nombre}`}
                        disabled={
                          product.quantity >= Number(product.stock)
                        }
                        onClick={() =>
                          updateQuantity(
                            product._id,
                            product.quantity + 1
                          )
                        }
                      >
                        +
                      </button>
                    </div>
                  </div>

                  <div className="cart-item-total">
                    <strong>
                      {formatPrice(
                        Number(product.precio) * product.quantity
                      )}
                    </strong>

                    <button
                      type="button"
                      className="remove-cart-item"
                      onClick={() => removeFromCart(product._id)}
                    >
                      Eliminar
                    </button>
                  </div>
                </article>
              ))}
            </div>

            <aside className="cart-summary">
              <h2>Resumen de compra</h2>

              <div className="summary-row">
                <span>Productos</span>
                <strong>{cartCount} unidades</strong>
              </div>

              <div className="summary-row">
                <span>Subtotal</span>
                <strong>{formatPrice(cartSubtotal)}</strong>
              </div>

              <div className="summary-divider" />

              <div className="summary-total">
                <span>Total parcial</span>
                <strong>{formatPrice(cartSubtotal)}</strong>
              </div>

              <p className="shipping-note">
                El costo de envío se calculará durante el proceso de compra.
              </p>

              
                <Link to="/checkout" className="checkout-button">
                CONTINUAR CON EL ENVÍO
                </Link>


              <Link to="/" className="continue-shopping">
                Seguir comprando
              </Link>
            </aside>
          </div>
        )}
      </section>

      <footer className="footer">
        © 2026 Beautiful Shop. Todos los derechos reservados.
      </footer>
    </>
  );
}

export default CartPage;
