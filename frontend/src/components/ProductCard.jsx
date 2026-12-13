
import React, { useState } from "react";
import { Link } from "react-router-dom";

function ProductCard({ product }) {
  const [imageError, setImageError] = useState(false);

  const image = product.imagen || "";
  const name = product.nombre || "Producto";
  const description =
    product.descripcion ||
    "Un detalle especial para complementar tu estilo.";

  const price = Number(product.precio || 0);
  const stock = Number(product.stock || 0);

  const formatPrice = (value) =>
    value.toLocaleString("es-CO", {
      style: "currency",
      currency: "COP",
      maximumFractionDigits: 0,
    });

  return (
    <article className="product-card">
      <div className="product-image">
        {image && !imageError ? (
          <img
            src={image}
            alt={name}
            loading="lazy"
            onError={() => setImageError(true)}
          />
        ) : (
          <div className="image-placeholder">✿</div>
        )}

        <span className="product-tag">
          BEAUTIFUL SHOP
        </span>
      </div>

      <div className="product-info">
        <h3>{name}</h3>

        <p className="product-description">
          {description}
        </p>

        <p className="product-price">
          {formatPrice(price)}
        </p>

        <p className="product-stock">
          {stock > 0
            ? `${stock} unidades disponibles`
            : "Agotado"}
        </p>

        {stock > 0 ? (
          <Link
            to={`/productos/${product._id}`}
            className="add-button product-link-button"
          >
            VER PRODUCTO
          </Link>
        ) : (
          <button className="add-button" disabled>
            AGOTADO
          </button>
        )}
      </div>
    </article>
  );
}

export default ProductCard;
