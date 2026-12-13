
import React from "react";
import { Link } from "react-router-dom";
import { useAppContext } from "../context/AppContext";

function Navbar() {
  const { cartCount } = useAppContext();

  return (
    <header className="navbar">
      <div className="nav-container">
        <Link to="/" className="brand">
          <span className="brand-icon">✿</span>
          BEAUTIFUL SHOP
        </Link>

        <nav className="nav-links">
          <a href="/#inicio">Inicio</a>
          <a href="/#productos">Productos</a>
          <a href="/#categorias">Categorías</a>
          <a href="/#nosotros">Nosotros</a>
        </nav>

        <div className="nav-actions">
          <button type="button" aria-label="Buscar">
            ⌕
          </button>

          <button type="button" aria-label="Favoritos">
            ♡
          </button>

          <Link
            to="/carrito"
            className="cart-nav-button"
            aria-label={`Carrito de compras: ${cartCount} unidades`}
          >
            🛍
            {cartCount > 0 && (
              <span className="cart-counter">{cartCount}</span>
            )}
          </Link>
        </div>
      </div>
    </header>
  );
}

export default Navbar;
