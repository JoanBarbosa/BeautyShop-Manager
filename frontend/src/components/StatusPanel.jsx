import React from "react";

function Hero() {
  return (
    <section className="hero" id="inicio">

      <div className="hero-content">

        <span className="hero-label">
          BEAUTY • STYLE • YOU
        </span>

        <h1>
          Resalta tu belleza,
          <br />
          <span>a tu manera.</span>
        </h1>

        <p>
          Descubre productos que complementan tu estilo.
          Maquillaje, accesorios y pequeños detalles
          que hacen la diferencia.
        </p>

        <a href="#productos" className="hero-button">
          EXPLORAR COLECCIÓN →
        </a>

      </div>

      <div className="hero-image">
        <img
          src="https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=900"
          alt="Colección de belleza y maquillaje"
        />
      </div>

      <div className="hero-decoration">BEAUTY</div>

    </section>
  );
}

export default Hero;