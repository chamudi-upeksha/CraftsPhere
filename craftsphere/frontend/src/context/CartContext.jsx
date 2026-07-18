import React, { createContext, useContext, useState, useEffect } from "react";
import api from "../services/api";
import { useAuth } from "./AuthContext";

const CartContext = createContext(null);

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();

  const fetchCart = async () => {
    if (!user || user.role !== "buyer") {
      setCartItems([]);
      return;
    }
    setLoading(true);
    try {
      const res = await api.get("/cart");
      if (res.data.success) {
        setCartItems(res.data.data);
      }
    } catch (err) {
      console.error("Error fetching cart", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCart();
  }, [user]);

  const addToCart = async (productId, quantity = 1) => {
    if (!user)
      return { success: false, message: "Please log in to add items to cart" };
    if (user.role !== "buyer")
      return { success: false, message: "Only buyers can add items to cart" };

    try {
      const res = await api.post("/cart", { product_id: productId, quantity });
      if (res.data.success) {
        await fetchCart();
        return {
          success: true,
          message: "Product added to cart successfully!",
        };
      }
      return { success: false, message: res.data.message };
    } catch (err) {
      return {
        success: false,
        message: err.response?.data?.message || "Failed to add item to cart.",
      };
    }
  };

  const updateQuantity = async (cartItemId, quantity) => {
    try {
      const res = await api.patch(`/cart/${cartItemId}`, { quantity });
      if (res.data.success) {
        setCartItems((prevItems) =>
          prevItems.map((item) =>
            item.id === cartItemId ? { ...item, quantity } : item,
          ),
        );
        return { success: true };
      }
      return { success: false, message: res.data.message };
    } catch (err) {
      return {
        success: false,
        message: err.response?.data?.message || "Failed to update quantity.",
      };
    }
  };

  const removeFromCart = async (cartItemId) => {
    try {
      const res = await api.delete(`/cart/${cartItemId}`);
      if (res.data.success) {
        setCartItems((prevItems) =>
          prevItems.filter((item) => item.id !== cartItemId),
        );
        return { success: true };
      }
      return { success: false, message: res.data.message };
    } catch (err) {
      return {
        success: false,
        message: err.response?.data?.message || "Failed to remove item.",
      };
    }
  };

  const clearCart = () => {
    setCartItems([]);
  };

  const cartCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);
  const cartTotal = cartItems.reduce(
    (acc, item) => acc + parseFloat(item.product.price) * item.quantity,
    0,
  );

  return (
    <CartContext.Provider
      value={{
        cartItems,
        loading,
        fetchCart,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        cartCount,
        cartTotal,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
