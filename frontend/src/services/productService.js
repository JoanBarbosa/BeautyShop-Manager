const API_URL = "http://localhost:4000/api/productos";

// Consultar todos los productos
export const getProducts = async () => {
  try {
    const response = await fetch(API_URL);

    if (!response.ok) {
      throw new Error("Error al obtener los productos");
    }

    const data = await response.json();

    return Array.isArray(data)
      ? data
      : data.productos || data.data || [];

  } catch (error) {
    console.error("Error consultando productos:", error);
    throw error;
  }
};

// Consultar un producto por su ID
export const getProductById = async (id) => {
  try {
    const response = await fetch(
      `${API_URL}/${encodeURIComponent(id)}`
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        data.message || "No fue posible obtener el producto"
      );
    }

    return data.producto;

  } catch (error) {
    console.error("Error consultando producto:", error);
    throw error;
  }
};