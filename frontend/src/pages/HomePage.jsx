import React, { useEffect, useState } from "react";

import Navbar from "../components/Navbar";
import Hero from "../components/Hero";
import ProductList from "../components/ProductList";

import { getProducts } from "../services/productService";

import "../styles/global.css";

function Home() {

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {

    const loadProducts = async () => {
      try {
        const data = await getProducts();
        setProducts(data);
      } catch (err) {
        setError("No fue posible cargar los productos.");
      } finally {
        setLoading(false);
      }
    };

    loadProducts();

  }, []);

  return (
    <>
      <Navbar />

      <main>

        <Hero />

        {loading ? (
          <div className="loading">
            Cargando nuestros productos...
          </div>
        ) : error ? (
          <div className="error-message">
            {error}
          </div>
        ) : (
          <ProductList products={products} />
        )}

        <section className="brand-message" id="nosotros">
          <span>BEAUTIFUL SHOP</span>
          <h2>La belleza está en cada detalle.</h2>
          <p>
            Tu estilo, tu esencia, tu belleza.
          </p>
        </section>

      </main>

      <footer className="footer">
        © 2026 Beautiful Shop. Todos los derechos reservados.
      </footer>
    </>
  );
}

export default Home;