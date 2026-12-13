
import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

import Navbar from "../components/Navbar";
import { getProductById } from "../services/productService";
import { useAppContext } from "../context/AppContext";

function ProductDetailPage() {
  const { id } = useParams();
  const { addToCart } = useAppContext();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    const loadProduct = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getProductById(id);
        setProduct(data);
      } catch (err) {
        setError(err.message || "No fue posible cargar el producto.");
      } finally {
        setLoading(false);
      }
    };

    loadProduct();
  }, [id]);

  const formatPrice = (value) =>
    Number(value || 0).toLocaleString("es-CO", {
      style: "currency",
      currency: "COP",
      maximumFractionDigits: 0,
    });

  const handleAddToCart = () => {
    const added = addToCart(product);

    if (added) {
      setMessage("¡Producto agregado al carrito correctamente!");
    } else {
      setMessage("No fue posible agregar el producto. Verifica su disponibilidad.");
    }
  };

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="loading">
          Cargando información del producto...
        </div>
      </>
    );
  }

  if (error || !product) {
    return (
      <>
        <Navbar />
        <section className="product-not-found">
          <h2>Producto no encontrado</h2>
          <p>{error || "No encontramos este producto."}</p>
          <Link to="/" className="back-button">
            VOLVER A LA TIENDA
          </Link>
        </section>
      </>
    );
  }

  return (
    <>
      <Navbar />

      <section className="product-detail-container">
        <Link to="/" className="back-link">
          ← Volver al catálogo
        </Link>

        <div className="product-detail">
          <div className="product-detail-image">
            {product.imagen && !imageError ? (
            <img
              src={product.imagen}
              alt={product.nombre}
              onError={() => setImageError(true)}
            />
             ) : (
              <div className="image-placeholder">✿</div>
            )}
          </div>
        
          <div className="product-detail-info">
            <span className="detail-category">
              {product.categoria || "Belleza y accesorios"}
            </span>

            <h1>{product.nombre}</h1>

            <p className="detail-price">
              {formatPrice(product.precio)}
            </p>

            <div className="detail-divider" />

            <h3>Descripción del producto</h3>

            <p className="detail-description">
              {product.descripcion ||
                "Un detalle especial para complementar tu estilo."}
            </p>

            <div className="detail-stock">
              <span>Disponibilidad:</span>

              <strong
                className={
                  product.stock > 0 ? "available" : "unavailable"
                }
              >
                {product.stock > 0
                  ? `${product.stock} unidades disponibles`
                  : "Agotado"}
              </strong>
            </div>

            <div className="detail-actions">
              <button
                className="add-button"
                disabled={Number(product.stock) <= 0}
                onClick={handleAddToCart}
              >
                {product.stock > 0
                  ? "AGREGAR AL CARRITO"
                  : "PRODUCTO AGOTADO"}
              </button>
            </div>

            {message && (
              <p className="cart-feedback" role="status">
                {message}
              </p>
            )}

            <p className="detail-brand">
              BEAUTIFUL SHOP · Belleza en cada detalle
            </p>
          </div>
        </div>
      </section>

      <footer className="footer">
        © 2026 Beautiful Shop. Todos los derechos reservados.
      </footer>
    </>
  );
}

export default ProductDetailPage;
