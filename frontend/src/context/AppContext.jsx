
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

export const AppContext = createContext(null);

const STORAGE_KEY = "beautyshop_cart";

function getInitialCart() {
  try {
    const savedCart = localStorage.getItem(STORAGE_KEY);
    return savedCart ? JSON.parse(savedCart) : [];
  } catch (error) {
    console.error("Error recuperando el carrito:", error);
    return [];
  }
}

export function AppProvider({ children }) {
  const [cart, setCart] = useState(getInitialCart);

  // Guardar el carrito cuando cambie.
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
  }, [cart]);

  // Agregar un producto o incrementar su cantidad.
  const addToCart = (product) => {
    const productId = product._id || product.id;

    if (!productId || Number(product.stock) <= 0) {
      return false;
    }

    setCart((currentCart) => {
      const existingProduct = currentCart.find(
        (item) => item._id === productId
      );

      if (existingProduct) {
        if (existingProduct.quantity >= Number(product.stock)) {
          return currentCart;
        }

        return currentCart.map((item) =>
          item._id === productId
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }

      return [
        ...currentCart,
        {
          ...product,
          _id: productId,
          quantity: 1,
        },
      ];
    });

    return true;
  };

  // Cambiar la cantidad de un producto.
  const updateQuantity = (productId, quantity) => {
    const newQuantity = Number(quantity);

    setCart((currentCart) =>
      currentCart.map((item) => {
        if (item._id !== productId) return item;

        const stock = Number(item.stock) || 0;

        return {
          ...item,
          quantity: Math.max(1, Math.min(newQuantity, stock)),
        };
      })
    );
  };

  // Eliminar un producto.
  const removeFromCart = (productId) => {
    setCart((currentCart) =>
      currentCart.filter((item) => item._id !== productId)
    );
  };

  // Vaciar el carrito.
  const clearCart = () => {
    setCart([]);
  };

  // Total de unidades.
  const cartCount = cart.reduce(
    (total, item) => total + item.quantity,
    0
  );

  // Subtotal de la compra.
  const cartSubtotal = cart.reduce(
    (total, item) =>
      total + Number(item.precio || 0) * item.quantity,
    0
  );

  const value = useMemo(
    () => ({
      cart,
      cartCount,
      cartSubtotal,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
    }),
    [cart, cartCount, cartSubtotal]
  );

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
}

export function useAppContext() {
  const context = useContext(AppContext);

  if (!context) {
    throw new Error(
      "useAppContext debe utilizarse dentro de AppProvider"
    );
  }

  return context;
}
