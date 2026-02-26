import React, { createContext, useState, useContext } from 'react';

const OrdersContext = createContext();

export const OrdersProvider = ({ children }) => {
  const [orders, setOrders] = useState([]);
  const [confirmedAddress, setConfirmedAddress] = useState(null);


  
  return (
    <OrdersContext.Provider value={{ orders, setOrders, confirmedAddress, setConfirmedAddress }}>
      {children}
    </OrdersContext.Provider>
  );
};

export const useOrders = () => useContext(OrdersContext);
export { OrdersContext };
