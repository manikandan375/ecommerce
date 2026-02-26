import React, { useState, useEffect } from "react";
import { useCart } from "../Context/CartContext";
import { useNavigate, useLocation } from "react-router-dom";
import Loading from "../Components/Loading";
import emptycart from "../assets/pageAnimatedImg/emptyCart.png";
import orderConform from "../assets/pageAnimatedImg/orderconform.png";
import axios from "axios";
import { useSelector } from "react-redux";
import Userlogin from "../Components/Userlogin";
import Userregister from "../Components/Userregister";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const deliveryTimes = ["9am to 12pm", "1pm to 4pm", "4pm to 7pm"];
const deliveryDurations = ["Today", "Tomorrow"];

const DeliveryOptionsModal = ({
  onClose,
  onConfirm,
  deliveryTime,
  deliveryDuration,
  handleDeliveryTimeChange,
  handleDeliveryDurationChange,
  deliveryErrors,
}) => {
  const handleConfirm = () => {
    if (deliveryErrors.time || !deliveryTime || !deliveryDuration) return;
    onConfirm();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
        <h3 className="text-xl font-bold mb-4">Delivery Options</h3>
        <div className="space-y-6">
          <div className="relative">
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Delivery Day <span className="text-red-500 ml-1">*</span>
            </label>
            <div className="relative">
              <select
                value={deliveryDuration}
                onChange={handleDeliveryDurationChange}
                className="appearance-none block w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-green-500/20 focus:border-green-500 transition-all duration-200"
              >
                <option value="" disabled>
                  Select duration
                </option>
                {deliveryDurations.map((duration) => (
                  <option key={duration} value={duration}>
                    {duration}
                  </option>
                ))}
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700">
                <svg className="w-4 h-4 fill-current" viewBox="0 0 20 20">
                  <path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" />
                </svg>
              </div>
            </div>
          </div>

          <div className="relative">
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Delivery Time <span className="text-red-500 ml-1">*</span>
            </label>
            <div className="relative">
              <select
                value={deliveryTime}
                onChange={handleDeliveryTimeChange}
                className={`appearance-none block w-full px-4 py-2.5 bg-gray-50 border ${
                  deliveryErrors.time ? "border-red-500" : "border-gray-200"
                } rounded-lg text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-green-500/20 focus:border-green-500 transition-all duration-200`}
              >
                <option value="" disabled>
                  Select time slot
                </option>
                {deliveryTimes.map((time) => (
                  <option key={time} value={time}>
                    {time}
                  </option>
                ))}
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700">
                <svg className="w-4 h-4 fill-current" viewBox="0 0 20 20">
                  <path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" />
                </svg>
              </div>
            </div>
            {deliveryErrors.time && (
              <p className="mt-1.5 text-xs text-red-500 flex items-center">
                <svg
                  className="w-3 h-3 mr-1"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
                    clipRule="evenodd"
                  />
                </svg>
                {deliveryErrors.time}
              </p>
            )}
          </div>
        </div>
        {deliveryErrors.submit && (
          <p className="text-red-500 text-sm mt-2">{deliveryErrors.submit}</p>
        )}
        <div className="flex justify-end space-x-4 mt-6">
          <button
            onClick={onClose}
            className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-100 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleConfirm}
            disabled={!deliveryTime || !deliveryDuration}
            className="px-4 py-2 bg-gradient-to-r from-green-500 to-green-600 text-white hover:from-green-600 hover:to-green-500 rounded-lg  transition-colors"
          >
            Proceed
          </button>
        </div>
      </div>
    </div>
  );
};

const UserCart = () => {
  const [loading, setLoading] = useState(true);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const {
    cart,
    addToCart,
    removeFromCart,
    removeProductFromCart,
    clearCart,
    formatPrice,
    setCart,
  } = useCart();
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated, user } = useSelector((state) => state.auth);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [showRegisterModal, setShowRegisterModal] = useState(false);
  const [removingProducts, setRemovingProducts] = useState({});
  const [savedAddresses, setSavedAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState(null);
  const [showAddressSelection, setShowAddressSelection] = useState(false);
  const [deliveryTime, setDeliveryTime] = useState("");
  const [deliveryDuration, setDeliveryDuration] = useState("");
  const [deliveryErrors, setDeliveryErrors] = useState({});
  const [addressError, setAddressError] = useState("");

  const openLogin = () => {
    setShowLoginModal(true);
    setShowRegisterModal(false);
  };

  const closeLogin = () => setShowLoginModal(false);

  const openRegister = () => {
    setShowRegisterModal(true);
    setShowLoginModal(false);
  };

  const closeRegister = () => setShowRegisterModal(false);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    const initializeCart = async () => {
      try {
        setLoading(true);
        const response = await axios.get("http://localhost:5000/cart");
        if (
          response.data &&
          response.data.items &&
          response.data.items.length > 0
        ) {
          const items = response.data.items;
          setCart(items);
          const totalItems = items.length; // Changed to count unique items
          localStorage.setItem("cart", JSON.stringify(items));
          localStorage.setItem("cartCount", totalItems.toString());
          window.dispatchEvent(
            new CustomEvent("cartUpdated", { detail: { count: totalItems } })
          );
        }
      } catch (error) {
        console.error("Error initializing cart:", error);
        const savedCart = localStorage.getItem("cart");
        if (savedCart) setCart(JSON.parse(savedCart));
      } finally {
        setLoading(false);
      }
    };
    initializeCart();
  }, [setCart]);

  useEffect(() => {
    const fetchAddresses = async () => {
      try {
        const response = await axios.get("http://localhost:5000/addresses");
        const userAddresses =
          isAuthenticated && user?.id
            ? response.data.filter((addr) => addr.userId === user.id)
            : response.data.filter((addr) => addr.userId === "guest");
        setSavedAddresses(userAddresses || []);
        setSelectedAddressId(null);
        setDeliveryTime("");
        setDeliveryDuration("");
      } catch (error) {
        console.error("Error fetching addresses:", error);
        setSavedAddresses([]);
      }
    };
    if (isAuthenticated || !user) fetchAddresses();
  }, [isAuthenticated, user]);

  useEffect(() => {
    if (!cart) return;
    const updateCart = async () => {
      try {
        const totalItems = cart.length; // Changed to count unique items
        localStorage.setItem("cart", JSON.stringify(cart));
        localStorage.setItem("cartCount", totalItems.toString());
        await axios.put("http://localhost:5000/cart", { items: cart });
        window.dispatchEvent(
          new CustomEvent("cartUpdated", { detail: { count: totalItems } })
        );
      } catch (error) {
        console.error("Error updating cart:", error);
      }
    };
    const debounceTimer = setTimeout(updateCart, 300);
    return () => clearTimeout(debounceTimer);
  }, [cart]);

  useEffect(() => {
    if (location.state?.selectedAddressId) {
      const addressId = location.state.selectedAddressId;
      
      // Set the selected address
      setSelectedAddressId(addressId);
      
      // If autoSelectAddress is true, scroll to the address section
      if (location.state.autoSelectAddress) {
        setTimeout(() => {
          const addressSection = document.querySelector('.mt-6.border.rounded-lg');
          if (addressSection) {
            addressSection.scrollIntoView({ behavior: 'smooth' });
            
            // Expand the address details
            const addressDetails = document.querySelector(`[value="${addressId}"]`);
            if (addressDetails) {
              addressDetails.checked = true;
              addressDetails.dispatchEvent(new Event('change', { bubbles: true }));
            }
          }
        }, 100);
      }

      // Clean up the location state
      window.history.replaceState({}, document.title);
    }
  }, [location.state]);

  const calculateTotalPrice = () =>
    cart.reduce(
      (total, product) => total + product.price * product.quantity,
      0
    );
  const deliveryCharges = 50;
  const gst = (calculateTotalPrice() * 10) / 100;
  const grandTotal = calculateTotalPrice() + deliveryCharges + gst;

  const handleCheckout = async () => {
    if (!isAuthenticated) {
      openLogin();
      return;
    }
    setLoading(true);
    try {
      if (savedAddresses.length === 0) {
        navigate("/delivery-address");
      } else if (!selectedAddressId) {
        setAddressError("Please select a delivery address.");
      } else {
        setShowAddressSelection(true);
      }
    } finally {
      setLoading(false);
    }
  };

  const confirmOrder = async () => {
    try {
      if (!cart || cart.length === 0) {
        setDeliveryErrors({
          ...deliveryErrors,
          submit:
            "Your cart is empty. Please add items before placing an order.",
        });
        return;
      }
      if (!selectedAddressId) {
        setAddressError("Please select a delivery address.");
        return;
      }
      if (!deliveryTime || !deliveryDuration) {
        setDeliveryErrors({
          ...deliveryErrors,
          submit: "Please select delivery time and duration.",
        });
        return;
      }

      const selectedAddress = savedAddresses.find(
        (addr) => addr.id === selectedAddressId
      );
      if (!selectedAddress) return;

      const orderData = {
        id: Date.now().toString(),
        userId: user?.id || "guest",
        username: user?.username || "Guest",
        items: cart.map((item) => ({
          id: item.id,
          name: item.name,
          price: item.price,
          quantity: item.quantity,
          selectedWeight: item.selectedWeight || "250g",
          image: item.images[0].image,
        })),
        totalAmount:
          calculateTotalPrice() + Math.round(calculateTotalPrice() * 0.1) + 50,
        address: { ...selectedAddress, deliveryTime, deliveryDuration },
        status: "pending",
        orderDate: new Date().toLocaleString(),
        timestamp: new Date().toLocaleString(),
      };

      const response = await axios.post(
        "http://localhost:5000/orders",
        orderData
      );
      if (response.data) {
        await axios.put("http://localhost:5000/cart", { items: [] });
        localStorage.removeItem("cart");
        localStorage.setItem("cartCount", "0"); // Reset to 0 after order
        clearCart();
        window.dispatchEvent(
          new CustomEvent("cartUpdated", { detail: { count: 0 } })
        );
        setShowConfirmation(false);
        setTimeout(() => {
          navigate("/orders", {
            state: {
              newOrder: response.data,
              message: "Order placed successfully!",
            },
          });
        }, 100);
      }
    } catch (error) {
      console.error("Error placing order:", error);
      setDeliveryErrors({
        ...deliveryErrors,
        submit: "Failed to place order. Please try again.",
      });
    }
  };

  const handleRemoveProduct = async (product) => {
    try {
      setLoading(true);
      setRemovingProducts((prev) => ({
        ...prev,
        [product.id + product.selectedWeight]: true,
      }));
      await removeProductFromCart(product);
    } catch (error) {
      console.error("Error removing product:", error);
    } finally {
      setRemovingProducts((prev) => ({
        ...prev,
        [product.id + product.selectedWeight]: false,
      }));
      setLoading(false);
    }
  };

  const getCurrentTime = () => {
    const now = new Date();
    return { hours: now.getHours(), minutes: now.getMinutes() };
  };

  const isDeliveryTimeValid = (selectedTime, selectedDuration) => {
    if (!selectedTime || !selectedDuration)
      return { isValid: true, message: "" };
    const { hours, minutes } = getCurrentTime();
    const timeSlots = {
      "9am to 12pm": { cutoffHour: 8, cutoffMinutes: 30 },
      "1pm to 4pm": { cutoffHour: 12, cutoffMinutes: 30 },
      "4pm to 7pm": { cutoffHour: 15, cutoffMinutes: 30 },
    };

    if (selectedDuration === "Today") {
      const slot = timeSlots[selectedTime];
      if (!slot)
        return { isValid: false, message: "Invalid time slot selected" };
      if (
        hours > slot.cutoffHour ||
        (hours === slot.cutoffHour && minutes > slot.cutoffMinutes)
      ) {
        return {
          isValid: false,
          message: `Orders for ${selectedTime} must be placed before ${
            slot.cutoffHour
          }:${String(slot.cutoffMinutes).padStart(
            2,
            "0"
          )} for same-day delivery`,
        };
      }
    }
    return { isValid: true, message: "" };
  };

  const handleDeliveryTimeChange = (e) => {
    const selectedTime = e.target.value;
    const validation = isDeliveryTimeValid(selectedTime, deliveryDuration);
    if (!validation.isValid) {
      setDeliveryErrors((prev) => ({ ...prev, time: validation.message }));
      setDeliveryTime("");
    } else {
      setDeliveryErrors((prev) => ({ ...prev, time: "" }));
      setDeliveryTime(selectedTime);
    }
  };

  const handleDeliveryDurationChange = (e) => {
    const selectedDuration = e.target.value;
    setDeliveryDuration(selectedDuration);
    if (selectedDuration === "Today" && deliveryTime) {
      const validation = isDeliveryTimeValid(deliveryTime, selectedDuration);
      if (!validation.isValid) {
        setDeliveryTime("");
        setDeliveryErrors({
          ...deliveryErrors,
          time: "Please select an available time slot for today",
        });
      } else {
        setDeliveryErrors({ ...deliveryErrors, time: "" });
      }
    } else {
      setDeliveryErrors({ ...deliveryErrors, time: "" });
    }
  };

  const handleAddressSelection = (addressId) => {
    setSelectedAddressId(addressId);
    setAddressError("");
  };

  if (loading) return <Loading />;

  return (
    <section className="py-16 sm:py-16">
      <div className="container mx-auto px-4">
        <h2 className="text-2xl font-bold text-center mb-6">Shopping Cart</h2>
        {cart && cart.length > 0 ? (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className="lg:col-span-2">
              <div className="hidden md:block overflow-x-auto">
                <table className="min-w-full bg-white shadow-md rounded-lg">
                  <thead>
                    <tr>
                      <th className="py-2 font-bold px-1 border-b text-center">
                        Product
                      </th>
                      <th className="py-2 font-bold px-1 border-b text-center">
                        Weight
                      </th>
                      <th className="py-2 font-bold px-1 border-b text-center">
                        Price
                      </th>
                      <th className="py-2 font-bold px-1 border-b text-center">
                        Quantity
                      </th>
                      <th className="py-2 font-bold px-1 border-b text-center">
                        Total
                      </th>
                      <th className="py-2 font-bold px-1 border-b text-center"></th>
                    </tr>
                  </thead>
                  <tbody>
                    {cart.map((product) => (
                      <tr key={product.id}>
                        <td className="py-4 px-2 border-b text-center">
                          <div className="flex items-center space-x-3">
                            <img
                              src={product.images[0].image}
                              alt={product.name}
                              className="w-16 h-16 object-cover rounded-md"
                            />
                            <span className="font-medium">{product.name}</span>
                          </div>
                        </td>
                        <td className="py-4 px-4 border-b text-center">
                          {product.selectedWeight || "250g"}
                        </td>
                        <td className="py-4 px-4 border-b text-center">
                          {formatPrice(product.price)}
                        </td>
                        <td className="py-4 px-4 border-b text-center">
                          <div className="flex items-center justify-center space-x-3">
                            <button
                              onClick={() =>
                                removeFromCart({
                                  ...product,
                                  selectedWeight:
                                    product.selectedWeight || "250g",
                                })
                              }
                              className="w-6 h-6 flex items-center justify-center bg-red-500 text-white rounded-full hover:bg-red-600"
                            >
                              <i className="fas fa-minus text-xs "></i>
                            </button>
                            <span className="w-8 text-center font-medium">
                              {product.quantity}
                            </span>
                            <button
                              onClick={() => addToCart(product)}
                              className="w-6 h-6 flex items-center justify-center bg-green-500 text-white rounded-full hover:bg-green-600"
                            >
                              <i className="fas fa-plus text-xs"></i>
                            </button>
                          </div>
                        </td>
                        <td className="py-4 px-4 border-b text-center font-medium">
                          {formatPrice(product.price * product.quantity)}
                        </td>
                        <td className="py-4 px-4 border-b text-center">
                          <button
                            onClick={() => handleRemoveProduct(product)}
                            className="text-red-500 hover:text-red-700"
                            disabled={
                              removingProducts[
                                product.id + product.selectedWeight
                              ]
                            }
                          >
                            <i className="fa fa-trash"></i>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="md:hidden space-y-4">
                {cart.map((product) => (
                  <div
                    key={product.id}
                    className="bg-white rounded-lg shadow-md p-4"
                  >
                    <div className="flex gap-4">
                      <div className="w-24 flex-shrink-0">
                        <img
                          src={product.images[0].image}
                          alt={product.name}
                          className="w-24 h-24 object-cover rounded-md"
                        />
                      </div>
                      <div className="flex-grow">
                        <div className="flex justify-between items-start">
                          <h3 className="font-bold text-gray-800 text-lg mb-2">
                            {product.name}
                          </h3>
                          <button
                            onClick={() => handleRemoveProduct(product)}
                            className="text-red-500 hover:text-red-700"
                            disabled={
                              removingProducts[
                                product.id + product.selectedWeight
                              ]
                            }
                          >
                            <i className="fa fa-trash"></i>
                          </button>
                        </div>
                        <div className="grid grid-cols-2 gap-y-2 text-sm font-semibold">
                          <div className="text-gray-800">Weight:</div>
                          <div className="text-right">
                            {product.selectedWeight || "250g"}
                          </div>
                          <div className="text-gray-800">Price:</div>
                          <div className="text-right">
                            {formatPrice(product.price)}
                          </div>
                          <div className="text-gray-800">Total:</div>
                          <div className="text-right ">
                            {formatPrice(product.price * product.quantity)}
                          </div>
                        </div>
                        <div className="mt-4 flex items-center border-t pt-3 font-semibold">
                          <div className="flex items-center justify-between w-full">
                            <span className="text-gray-800 text-sm">
                              Quantity:
                            </span>
                            <div className="flex items-center bg-gray-100 rounded-lg">
                              <button
                                onClick={() =>
                                  removeFromCart({
                                    ...product,
                                    selectedWeight:
                                      product.selectedWeight || "250g",
                                  })
                                }
                                className="w-8 h-8 flex items-center justify-center bg-red-600 text-white rounded-lg "
                              >
                                <i className="fas fa-minus text-xs"></i>
                              </button>
                              <span className="w-12 rounded-lg text-center font-bold text-gray-800">
                                {product.quantity}
                              </span>
                              <button
                                onClick={() => addToCart(product)}
                                className="w-8 h-8 flex items-center justify-center bg-green-600 text-white rounded-lg"
                              >
                                <i className="fas fa-plus text-xs"></i>
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="bg-white shadow-lg rounded-xl p-6 w-full max-w-md mx-auto font-semibold">
              <h3 className="text-2xl font-bold text-gray-800 border-b pb-2 mb-4">
                Summary
              </h3>
              <div className="space-y-3 text-gray-900 mb-4">
                <div className="flex justify-between text-base">
                  <span>Subtotal:</span>
                  <span className="font-semibold">
                    {formatPrice(calculateTotalPrice())}
                  </span>
                </div>
                <div className="flex justify-between text-base">
                  <span>GST (10%):</span>
                  <span className="font-semibold">
                    {formatPrice(Math.round(calculateTotalPrice() * 0.1))}
                  </span>
                </div>
                <div className="flex justify-between text-base">
                  <span>Delivery Charges:</span>
                  <span className="font-semibold">{formatPrice(50)}</span>
                </div>
              </div>
              <div className="flex justify-between text-lg font-semibold border-t border-b py-3 mb-4">
                <span className="text-gray-800">Grand Total:</span>
                <span className="text-gray-900">{formatPrice(grandTotal)}</span>
              </div>
              {isAuthenticated ? (
                <div className="mt-6 border rounded-lg p-4 w-full">
                  <h4 className="font-semibold text-gray-800 mb-3">
                    Select Delivery Address
                  </h4>
                  <div className="space-y-3">
                    <div className="mb-4">
                      {savedAddresses.map((address) => (
                        <label
                          key={address.id}
                          className="flex items-start space-x-3 p-2 border rounded-lg cursor-pointer hover:bg-gray-50 mb-2 transition-all duration-200"
                        >
                          <input
                            type="radio"
                            name="deliveryAddress"
                            value={address.id}
                            checked={selectedAddressId === address.id}
                            onChange={() => handleAddressSelection(address.id)}
                            className="mt-1"
                          />
                          <div className="flex-1">
                            <p className="font-medium text-gray-700">
                              {address.nickname}
                            </p>
                            {selectedAddressId === address.id && (
                              <div className="text-sm text-gray-600 mt-2 pl-1 transition-all duration-200 ease-in-out">
                                <p>{address.address}</p>
                                <p>
                                  {address.area}, {address.city}
                                </p>
                                <p>Phone: {address.phone}</p>
                                <p>Landmark: {address.landmark}</p>
                              </div>
                            )}
                          </div>
                        </label>
                      ))}
                    </div>
                    <div className="flex flex-col gap-3 border-t pt-3">
                      <button
                        onClick={() =>
                          navigate("/delivery-address", {
                            state: { showForm: true, fromCart: true },
                          })
                        }
                        className="text-green-600 hover:text-green-700 flex items-center text-sm font-medium"
                      >
                        <i className="fa fa-plus-circle text-sm mr-1"></i>
                        Add New Address
                      </button>
                      {savedAddresses.length === 0 && (
                        <div className="text-center py-2">
                          <p className="text-green-600 mb-2">
                            No saved addresses found.
                          </p>
                          <p className="text-sm text-green-500">
                            Please add a delivery address to place your order
                          </p>
                        </div>
                      )}
                      {savedAddresses.length === 0 ? (
                        <button
                          onClick={() => navigate("/delivery-address")}
                          className="w-full bg-gradient-to-r from-green-500 to-green-600 text-white hover:from-green-600 hover:to-green-500 font-medium px-6 py-2.5 rounded-lg shadow-md transition duration-300"
                        >
                          Place Order
                        </button>
                      ) : (
                        <div className="flex flex-col gap-2 mt-2">
                          {addressError && (
                            <p className="text-red-500 text-sm text-center">
                              {addressError}
                            </p>
                          )}
                          <button
                            onClick={handleCheckout}
                            className="bg-gradient-to-r from-green-500 to-green-600 text-white hover:from-green-600 hover:to-green-500 font-medium px-6 py-2 rounded-lg shadow-md transition duration-300 w-full"
                          >
                            Continue
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="mt-6 text-center">
                  <p className="text-gray-600 mb-4">
                    Please log in or sign up to place your order.
                  </p>
                  <button
                    onClick={openLogin}
                    className="w-full bg-gradient-to-r from-green-500 to-green-600 text-white hover:from-green-600 hover:to-green-500 font-medium px-6 py-2.5 rounded-lg shadow-md transition duration-300 mb-3"
                  >
                    Login to Order
                  </button>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="mx-auto text-center space-y-4">
            <img
              src={emptycart}
              alt="empty cart"
              className="w-60 h-60 mx-auto"
            />
            <h3 className="font-bold text-lg">Your Cart is Empty!</h3>
            <button
              onClick={() => navigate("/products")}
              className="bg-gradient-to-r from-green-500 to-green-600 text-white hover:from-green-600 hover:to-green-500 font-medium px-6 py-2.5 rounded-lg shadow-md transition duration-300 text-sm"
            >
              Shop Now
            </button>
          </div>
        )}
      </div>
      {showConfirmation && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-8 max-w-sm w-full mx-4">
            <h3 className="text-xl font-bold mb-4">Confirm Order</h3>
            <img src={orderConform} className="mb-3" alt="Order Confirmation" />
            <p className="text-gray-600 mb-6 font-semibold">
              Are you sure you want to place this order?
            </p>
            <div className="flex justify-end space-x-4">
              <button
                onClick={() => setShowConfirmation(false)}
                className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-100 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={confirmOrder}
                className="px-4 py-2 bg-gradient-to-r from-green-500 to-green-600 text-white hover:from-green-600 hover:to-green-500 rounded-lg transition-colors"
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}
      {showAddressSelection && (
        <div className="fixed inset-0  flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <h3 className="text-xl font-bold mb-4">Select Delivery Address</h3>
            <div className="space-y-4 mb-4">
              {savedAddresses.map((address) => (
                <label
                  key={address.id}
                  className="flex items-start space-x-3 p-3 border rounded-lg cursor-pointer hover:bg-gray-50"
                >
                  <input
                    type="radio"
                    name="deliveryAddress"
                    value={address.id}
                    checked={selectedAddressId === address.id}
                    onChange={() => handleAddressSelection(address.id)}
                    className="mt-1"
                  />
                  <div className="flex-1">
                    <p className="font-semibold">{address.nickname}</p>
                    {selectedAddressId === address.id && (
                      <div className="text-sm text-gray-600 mt-1 transition-all duration-200">
                        <p>{address.address}</p>
                        <p>
                          {address.area}, {address.city}
                        </p>
                        <p>Phone: {address.phone}</p>
                        <p>Landmark: {address.landmark}</p>
                      </div>
                    )}
                  </div>
                </label>
              ))}
            </div>
            {selectedAddressId && (
              <DeliveryOptionsModal
                onClose={() => setShowAddressSelection(false)}
                onConfirm={() => {
                  setShowAddressSelection(false);
                  setShowConfirmation(true);
                }}
                deliveryTime={deliveryTime}
                deliveryDuration={deliveryDuration}
                handleDeliveryTimeChange={handleDeliveryTimeChange}
                handleDeliveryDurationChange={handleDeliveryDurationChange}
                deliveryErrors={deliveryErrors}
              />
            )}
            {!selectedAddressId && (
              <div className="flex justify-end space-x-4 mt-6">
                <button
                  onClick={() => setShowAddressSelection(false)}
                  className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-100"
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    if (!selectedAddressId) {
                      setAddressError("Please select a delivery address.");
                    }
                  }}
                  disabled={!selectedAddressId}
                  className="px-4 py-1 bg-gradient-to-r from-green-500 to-green-600 text-white hover:from-green-600 hover:to-green-500 rounded-lg"
                >
                  Proceed
                </button>
              </div>
            )}
            {deliveryErrors.submit && (
              <p className="text-red-500 text-sm mt-2">
                {deliveryErrors.submit}
              </p>
            )}
          </div>
        </div>
      )}
      {showLoginModal && (
        <div className="fixed inset-0 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4 relative">
            <Userlogin
              onClose={() => {
                closeLogin();
              }}
              onLoginSuccess={() => {
                // Add phone parameter
                closeLogin();
                toast.success(`You have Successfully signed in`, {
                  position: "bottom-center",
                  autoClose: 2000,
                  hideProgressBar: false,
                  closeOnClick: true,
                  pauseOnHover: true,
                  draggable: true,
                });
                const fetchAddresses = async () => {
                  try {
                    const response = await axios.get(
                      "http://localhost:5000/addresses"
                    );
                    const userAddresses = user?.id
                      ? response.data.filter((addr) => addr.userId === user.id)
                      : [];
                    setSavedAddresses(userAddresses);
                  } catch (error) {
                    console.error("Error fetching addresses:", error);
                    setSavedAddresses([]);
                  }
                };
                fetchAddresses();
              }}
              onRegisterClick={openRegister}
            />
          </div>
        </div>
      )}
      {showRegisterModal && (
        <div className="fixed inset-0   flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4 relative">
            <Userregister
              onClose={closeRegister}
              onLoginClick={openLogin}
              onRegisterSuccess={() => {
                closeRegister();
                const fetchAddresses = async () => {
                  try {
                    const response = await axios.get(
                      "http://localhost:5000/addresses"
                    );
                    const userAddresses = user?.id
                      ? response.data.filter((addr) => addr.userId === user.id)
                      : response.data.filter((addr) => addr.userId === "guest");
                    setSavedAddresses(userAddresses || []);
                  } catch (error) {
                    console.error("Error fetching addresses:", error);
                    setSavedAddresses([]);
                  }
                };
                fetchAddresses();
              }}
            />
          </div>
        </div>
      )}
      <ToastContainer />
    </section>
  );
};

export default UserCart;
