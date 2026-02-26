import React, { useContext, useEffect, useState } from "react";
import axios from "axios";
import { OrdersContext } from "../Context/OrdersContext";
import orderempty from "../assets/pageAnimatedImg/orderEmpty.jpg";
import { useLocation } from "react-router-dom";
import Loading from "../Components/Loading";
import { FaChevronDown, FaChevronUp } from "react-icons/fa";
import { useSelector } from "react-redux";

const parseCustomDate = (dateString) => {
  if (!dateString || dateString === "N/A") return "N/A";
  const [datePart, timePart] = dateString.split(", ");
  if (!datePart || !timePart) return "N/A";
  const [day, month, year] = datePart.split("/");
  const [hours, minutes, seconds] = timePart.split(":");
  const date = new Date(year, month - 1, day, hours, minutes, seconds);
  if (isNaN(date.getTime())) return "N/A";
  
  return date.toLocaleString("en-GB", { 
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true 
  });
};

const EXPANDED_ORDERS_KEY = 'expandedOrderIds';

const UserOrders = () => {
  const { orders, setOrders, confirmedAddress, setConfirmedAddress } = useContext(OrdersContext);
  const [loading, setLoading] = useState(true);
  const [deliveryCharges] = useState(50);
  const location = useLocation();
  const [expandedOrderIds, setExpandedOrderIds] = useState(() => {
     const savedState = localStorage.getItem(EXPANDED_ORDERS_KEY);
     return savedState ? new Set(JSON.parse(savedState)) : new Set();
   });
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [orderToCancel, setOrderToCancel] = useState(null);
  const { user } = useSelector((state) => state.auth); // Get current user

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        setLoading(true);
        const response = await axios.get("http://localhost:5000/orders");
        const allOrders = response.data.map((order) => ({
          ...order,
          products: order.items || order.products || [],
          timestamp: order.timestamp,
          orderDate: parseCustomDate(order.orderDate || order.timestamp),
        }));

        // Filter orders by current user's ID
        const userOrders = user?.id
          ? allOrders.filter((order) => order.userId === user.id)
          : [];

        const sortedOrders = userOrders.sort((a, b) => {
          const dateA = new Date(a.timestamp.split(", ")[0].split("/").reverse().join("-") + "T" + a.timestamp.split(", ")[1]);
          const dateB = new Date(b.timestamp.split(", ")[0].split("/").reverse().join("-") + "T" + b.timestamp.split(", ")[1]);
          return dateB - dateA;
        });

        setOrders(sortedOrders);
      } catch (error) {
        console.error("Error fetching orders:", error);
        setOrders([]);
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, [location.state, setOrders, user]);

  useEffect(() => {
    const savedAddress = localStorage.getItem("confirmedAddress");
    if (savedAddress) setConfirmedAddress(JSON.parse(savedAddress));
  }, [setConfirmedAddress]);

  useEffect(() => {
    if (confirmedAddress && confirmedAddress.deliveryTime && confirmedAddress.deliveryDuration) {
      localStorage.setItem("confirmedAddress", JSON.stringify(confirmedAddress));
    }
  }, [confirmedAddress]);

  const calculateTotalPrice = (products) => {
    if (!products || !Array.isArray(products)) return 0;
    return products.reduce((total, product) => {
      const price = Number(product.price) || 0;
      const quantity = Number(product.quantity) || 0;
      return total + price * quantity;
    }, 0);
  };

  const calculateGST = (totalPrice) => Math.round(totalPrice * 0.1);

  const handleCancelConfirmation = (orderId) => {
    setOrderToCancel(orderId);
    setShowConfirmation(true);
  };

  const handleCancelOrder = async () => {
    try {
      setLoading(true);
      await axios.patch(`http://localhost:5000/orders/${orderToCancel}`, { status: "Cancelled" });
      setOrders((prevOrders) =>
        prevOrders.map((order) =>
          order.id === orderToCancel ? { ...order, status: "Cancelled" } : order
        )
      );
    } catch (error) {
      console.error("Error cancelling order:", error);
      alert("Failed to cancel order. Please try again.");
    } finally {
      setLoading(false);
      setShowConfirmation(false);
      setOrderToCancel(null);
    }
  };

  const handleLogout = () => {
    setOrders([]);
    setConfirmedAddress(null);
    localStorage.removeItem("confirmedAddress");
    localStorage.removeItem(EXPANDED_ORDERS_KEY);
  };

  const toggleOrderExpansion = (orderId) => {
    setExpandedOrderIds((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(orderId)) {
        newSet.delete(orderId);
      } else {
        newSet.add(orderId);
      }
      // Save to localStorage
      localStorage.setItem(EXPANDED_ORDERS_KEY, JSON.stringify([...newSet]));
      return newSet;
    });
  };

   useEffect(() => {
      if (location.state?.newOrder) {
        setExpandedOrderIds(prev => {
          const newSet = new Set(prev);
          newSet.add(location.state.newOrder.id);
          localStorage.setItem(EXPANDED_ORDERS_KEY, JSON.stringify([...newSet]));
          return newSet;
        });
      }
    }, [location.state]);

  if (loading) return <Loading />;

 return (
     <div className="container mx-auto p-4 overflow-hidden">
       <h1 className="font-bold text-2xl text-center mt-5 mb-2 text-gray-800">
         Your Orders
       </h1>
       <div className="mt-5 space-y-6">
         {orders.length === 0 ? (
           <div className="mx-auto text-center">
             <img src={orderempty} alt="order empty" className="w-80 h-80 mx-auto" />
             <h3 className="font-bold text-lg">Your Order is Empty!</h3>
           </div>
         ) : (
           orders.map((order) => {
             if (!order.address) return null;
 
             const products = order.products || [];
             const subtotal = calculateTotalPrice(products);
             const gst = calculateGST(subtotal);
             const grandTotal = subtotal + deliveryCharges + gst;
 
             return (
               <div
                 key={order.id}
                 className="border border-gray-200 p-4 md:p-6 rounded-lg shadow-sm hover:shadow-md transition-shadow duration-300"
               >
                 <div 
                   className="flex flex-col md:flex-row justify-between items-start md:items-center mb-4 cursor-pointer"
                   onClick={() => toggleOrderExpansion(order.id)}
                 >
                   <div className="w-full flex justify-between items-center">
                     <div className="flex flex-col space-y-2 md:flex-row md:space-y-0 md:space-x-4">
                       <h2 className="font-bold text-sm text-gray-800">
                         Order ID # {order.id}
                       </h2>
                       <p className="text-sm font-semibold text-gray-600 md:bg-gray-100 md:px-4 md:py-1 md:rounded-full">
                         { parseCustomDate(order.timestamp)}
                       </p>
                       <p className={`text-sm font-semibold ${
                         order.status === "Cancelled" ? "text-red-600 md:bg-red-200" : "text-green-600"
                       } md:bg-green-100 md:px-4 md:py-1 md:rounded-full`}>
                         Status: {order.status === "Cancelled" ? "Cancelled" : "Order Placed"}
                       </p>
                     </div>
                     <button
                       onClick={(e) => {
                         e.stopPropagation();
                         toggleOrderExpansion(order.id);
                       }}
                       className="text-gray-600 hover:text-gray-800 transition-colors p-2"
                     >
                       {expandedOrderIds.has(order.id) ? <FaChevronUp size={20} /> : <FaChevronDown size={20} />}
                     </button>
                   </div>
                 </div>
 
                 {expandedOrderIds.has(order.id) && (
                   <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 xl:gap-6">
                     <div className="w-full">
                       <div className="xl:hidden space-y-4 mb-6">
                         {products.map((product) => {
                           const itemTotal = product.price * product.quantity;
                           return (
                             <div key={product.id} className="bg-white rounded-lg shadow-md p-4">
                               <div className="flex gap-4">
                                 <div className="w-24 md:w-32 flex-shrink-0">
                                   <img
                                     src={product.image || product.images?.[0]?.image}
                                     alt={product.name}
                                     className="w-24 md:w-32 h-24 md:h-32 object-fit rounded-md"
                                     onError={(e) => {
                                       e.target.onerror = null;
                                       e.target.src = "path/to/fallback/image.jpg";
                                     }}
                                   />
                                 </div>
                                 <div className="flex-grow">
                                   <h3 className="text-gray-800 mb-2 text-md font-bold">{product.name}</h3>
                                   <div className="grid grid-cols-2 gap-y-2 text-sm font-semibold">
                                     <div className="text-gray-800">Weight:</div>
                                     <div className="text-right">
                                       {product.selectedWeight || "250g"}
                                     </div>
                                     <div className="text-gray-800">Quantity:</div>
                                     <div className="text-right">{product.quantity}</div>
                                     <div className="text-gray-800">Price:</div>
                                     <div className="text-right">₹{(product.price.toFixed(2))}</div>
                                     <div className="text-gray-800">Total:</div>
                                     <div className="text-right">₹{(itemTotal.toFixed(2))}</div>
                                   </div>
                                 </div>
                               </div>
                             </div>
                           );
                         })}
                       </div>
 
                       <div className="hidden xl:block">
                         <h3 className="font-bold text-sm mb-2 mt-3 text-gray-800">
                           Ordered Products
                         </h3>
                         <table className="min-w-full shadow-md rounded-lg text-sm">
                           <thead className="bg-gray-100 text-sm">
                             <tr>
                               <th className="py-2 px-4 border-b font-semibold">Product</th>
                               <th className="py-2 px-4 border-b font-semibold">Weight</th>
                               <th className="py-2 px-4 border-b font-semibold">Quantity</th>
                               <th className="py-2 px-4 border-b font-semibold">Price</th>
                               <th className="py-2 px-4 border-b font-semibold">Total</th>
                             </tr>
                           </thead>
                           <tbody>
                             {products.map((product) => {
                               const itemTotal = product.price * product.quantity;
                               return (
                                 <tr key={product.id}>
                                   <td className="py-2 px-4 border-b">
                                     <div className="flex items-center">
                                       <img
                                         src={product.image || product.images?.[0]?.image}
                                         alt={product.name}
                                         className="w-16 h-16 object-fit rounded-md mr-4"
                                         onError={(e) => {
                                           e.target.onerror = null;
                                           e.target.src = "path/to/fallback/image.jpg";
                                         }}
                                       />
                                       <span>{product.name}</span>
                                     </div>
                                   </td>
                                   <td className="py-2 px-4 border-b text-center">
                                     {product.selectedWeight || "250g"}
                                   </td>
                                   <td className="py-2 px-4 border-b text-center">
                                     {product.quantity}
                                   </td>
                                   <td className="py-2 px-4 border-b text-center">
                                     ₹{(product.price.toFixed(2))}
                                   </td>
                                   <td className="py-2 px-4 border-b text-center">
                                     ₹{(itemTotal.toFixed(2))}
                                   </td>
                                 </tr>
                               );
                             })}
                           </tbody>
                         </table>
                       </div>
 
                       <div className="mt-4 bg-gray-50 rounded-lg p-4 space-y-3 w-full max-w-4xl mx-auto">
                         <div className="space-y-2 text-sm">
                           <p className="flex justify-between text-md">
                             <span className="text-gray-800 font-semibold">Subtotal</span>
                             <span className="font-semibold">₹{subtotal.toFixed(2)}</span>
                           </p>
                           <p className="flex justify-between text-md">
                             <span className="text-gray-800 font-semibold">GST (10%)</span>
                             <span className="font-semibold">₹{gst.toFixed(2)}</span>
                           </p>
                           <p className="flex justify-between text-md">
                             <span className="text-gray-800 font-semibold">Delivery Charges</span>
                             <span className="font-semibold">₹{deliveryCharges.toFixed(2)}</span>
                           </p>
                           <p className="flex justify-between font-semibold border-t pt-2">
                             <span className="text-gray-900 text-xl font-semibold">Grand Total</span>
                             <span className="text-xl font-bold">₹{grandTotal.toFixed(2)}</span>
                           </p>
                         </div>
                       </div>
                     </div>
 
                     <div className="w-full">
                       <div className="bg-white shadow-md rounded-lg p-4 w-full max-w-4xl mx-auto">
                         <h3 className="text-lg font-bold mb-4 text-gray-600">
                           Order Details
                         </h3>
                         {order.address ? (
                           <div className="space-y-2">
                             <div className="grid gap-2 text-sm">
                               <p className="text-gray-800"><strong>Order Date:</strong> {order.orderDate}</p>
                               <h3 className="text-lg font-bold text-gray-800 mt-4">
                                 {order.address.nickname}
                               </h3>
                               <p className="text-gray-700"><strong>Phone : </strong>  {order.address.phone}</p>
                               <p className="text-gray-700"><strong>Address : </strong>  {order.address.address}</p>
                               <p className="text-gray-700"><strong>City : </strong>  {order.address.city}</p>
                               <p className="text-gray-700"><strong>Area : </strong>  {order.address.area}</p>
                               <p className="text-gray-700"><strong>Landmark : </strong>  {order.address.landmark}</p>
                               <p className="text-gray-700"><strong>Delivery Time : </strong>  {order.address.deliveryTime}</p>
                               <p className="text-gray-700"><strong>Delivery Day : </strong>  {order.address.deliveryDuration}</p>
                             </div>
                           </div>
                         ) : (
                           <p className="text-gray-600">No address added for this order.</p>
                         )}
                       </div>
                       {order.status !== "Cancelled" && (
                         <div className="mt-4 text-right">
                           <button
                             onClick={() => handleCancelConfirmation(order.id)}
                             className="bg-red-400 text-white py-2 px-6 rounded-md font-medium hover:bg-red-500 transition-colors"
                           >
                             Cancel Order
                           </button>
                         </div>
                       )}
                     </div>
                   </div>
                 )}
               </div>
             );
           })
         )}
       </div>
       {showConfirmation && (
         <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
           <div className="bg-white p-6 rounded-lg shadow-xl max-w-sm w-full mx-4">
             <h3 className="text-xl font-bold mb-4 text-gray-800">
               Cancel Order
             </h3>
             <p className="text-gray-600 mb-6">
               Are you sure you want to cancel this order?
             </p>
             <div className="flex justify-end gap-4">
               <button
                 onClick={() => setShowConfirmation(false)}
                 className="px-6 py-1 bg-green-600 text-white rounded-md hover:bg-green-600 transition-colors"
               >
                 No
               </button>
               <button
                 onClick={handleCancelOrder}
                 className="px-6 py-1 bg-red-600 text-white rounded-md hover:bg-red-600 transition-colors"
               >
                 Yes
               </button>
             </div>
           </div>
         </div>
       )}
     </div>
   );
};

export default UserOrders;