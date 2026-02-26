import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';


const CartContext = createContext();

// Utility function to format price in INR
export const formatPrice = (price) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(price);
};

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState(() => {
    const savedCart = localStorage.getItem('cart');
    return savedCart ? JSON.parse(savedCart) : [];
  });


  // Handle cart updates
  useEffect(() => {
    const uniqueProductCount = new Set(cart.map(item => `${item.id}-${item.selectedWeight}`)).size;
    localStorage.setItem('cart', JSON.stringify(cart));
    localStorage.setItem('cartCount', uniqueProductCount.toString());
    
    window.dispatchEvent(new CustomEvent('cartUpdated', { 
      detail: { count: uniqueProductCount } 
    }));

    // Update cart in DB
    const updateCartInDB = async () => {
      try {
        await axios.put('http://localhost:5000/cart', { items: cart });
      } catch (error) {
        console.error('Error updating cart:', error);
      }
    };
    updateCartInDB();
  }, [cart]);

  // Fetch initial cart data
  useEffect(() => {
    const fetchCart = async () => {
      try {
        const response = await axios.get('http://localhost:5000/cart');
        if (response.data && response.data.items) {
          setCart(response.data.items);
        }
      } catch (error) {
        console.error('Error fetching cart:', error);
      }
    };
    fetchCart();
  }, []);

  const addToCart = (product) => {
    setCart(prevCart => {
      const existingProduct = prevCart.find(
        item => item.id === product.id && item.selectedWeight === product.selectedWeight
      );

      if (existingProduct) {
        return prevCart.map(item =>
          item.id === product.id && item.selectedWeight === product.selectedWeight
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prevCart, { ...product, quantity: 1 }];
    });
  };

  const removeFromCart = (product) => {
    setCart(prevCart => {
      const newCart = prevCart
        .map(item => {
          if (item.id === product.id && item.selectedWeight === product.selectedWeight) {
            return { ...item, quantity: item.quantity - 1 };
          }
          return item;
        })
        .filter(item => item.quantity > 0);
      return newCart;
    });
  };

  const removeProductFromCart = (product) => {
    setCart(prevCart => 
      prevCart.filter(item => 
        !(item.id === product.id && item.selectedWeight === product.selectedWeight)
      )
    );
  };

  const clearCart = () => {
    setCart([]);
    localStorage.removeItem('cart');
    localStorage.removeItem('cartCount');
    localStorage.removeItem('pendingOrder');
    
    // Dispatch event to update header
    window.dispatchEvent(new CustomEvent('cartUpdated', { 
      detail: { count: 0, clear: true } 
    }));
  };

  const getTotalPrice = () => {
    return cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  };

  return (
    <CartContext.Provider value={{
      cart,
      setCart, // Make sure to include setCart here
      addToCart,
      removeFromCart,
      removeProductFromCart,
      clearCart,
      getTotalPrice,
      formatPrice
    }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};