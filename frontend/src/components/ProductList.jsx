import React from "react";
import ProductCard from "../components/Productcard.jsx";
function ProductList({ products }) {

  return (
    <section className="products-section" id="productos">

      <div className="section-heading">

        <span>DESCUBRE TU FAVORITO</span>

        <h2>Nuestros productos</h2>

        <p>
          Encuentra ese detalle especial que estabas buscando.
        </p>

      </div>

      {products.length > 0 ? (

        <div className="products-grid">
          {products.map((product) => (
            <ProductCard
              key={product.id || product._id}
              product={product}
            />
          ))}
        </div>

      ) : (

        <div className="empty-products">
          <span>♡</span>
          <h3>Próximamente nuevos productos</h3>
          <p>Estamos preparando algo especial para ti.</p>
        </div>

      )}

    </section>
  );
}

export default ProductList;