import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useOrders } from "../Context/OrdersContext";
import axios from "axios";
import Loading from "../Components/Loading";
import { useCart } from "../Context/CartContext";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCartArrowDown } from "@fortawesome/free-solid-svg-icons";
import { useSelector } from "react-redux"; // Add Redux hook

// Predefined cities and their areas
const cities = {
  Chennai: ["Adyar", "T. Nagar", "Velachery", "Anna Nagar", "Mylapore"],
  Coimbatore: [
    "Gandhipuram",
    "RS Puram",
    "Saibaba Colony",
    "Peelamedu",
    "Ukkadam",
  ],
  Pollachi: [
    "Mahalingapuram",
    "Vettaikaranpudur",
    "Samathur",
    "Meenkarai",
    "Zamin Muthur",
  ],
};

export default function Useraddress() {
  const navigate = useNavigate();
  const location = useLocation();
  const { setConfirmedAddress } = useOrders();
  const { cart, clearCart } = useCart();
  const [loading, setLoading] = useState(true);
  const { user, isAuthenticated } = useSelector((state) => state.auth); // Get user from Redux
  const [showForm, setShowForm] = useState(location.state?.showForm || false);



  const [selectedCity, setSelectedCity] = useState("");
  const [areas, setAreas] = useState([]);
  const [formData, setFormData] = useState({
    nickname: "",
    phone: "",
    address: "",
    city: "",
    area: "",
    landmark: "",
    userId: user?.id || "guest", // Tie address to user
  });
  const [addresses, setAddresses] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [selectedAddressId, setSelectedAddressId] = useState(null);
  const [confirmedAddressId, setConfirmedAddressId] = useState(null);
  const [errors, setErrors] = useState({});
  const [isFormValid, setIsFormValid] = useState(false);
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [showErrorPopup, setShowErrorPopup] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    setIsFormValid(validateForm());
  }, [formData]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    const fetchAddresses = async () => {
      try {
        setLoading(true);
        const response = await axios.get("http://localhost:5000/addresses");
        // Filter addresses by current userId
        const userAddresses =
          isAuthenticated && user?.id
            ? response.data.filter((addr) => addr.userId === user.id)
            : response.data.filter((addr) => addr.userId === "guest");
        setAddresses(userAddresses || []);
      } catch (error) {
        console.error("Error fetching addresses:", error);
        setAddresses([]);
      } finally {
        setLoading(false);
      }
    };
    fetchAddresses();
  }, [user, isAuthenticated]);

  useEffect(() => {
    handleClear();
  }, [user]);

  const handleCityChange = (e) => {
    const city = e.target.value;
    setSelectedCity(city);
    setAreas(cities[city] || []);
    setFormData({ ...formData, city, area: "" });
    setErrors({ ...errors, city: "", area: "" });
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    setErrors({ ...errors, [name]: "" });
  };

  const validateForm = () => {
    const newErrors = {};

    // Check for empty fields first
    if (!formData.nickname.trim()) {
      newErrors.nickname = "Address Nickname is required.";
    } else {
      // Check for duplicate nicknames (case insensitive)
      const isDuplicateNickname = addresses.some(
        (addr) =>
          addr.nickname.toLowerCase() === formData.nickname.toLowerCase() &&
          addr.id !== editingId // Skip checking the current address being edited
      );

      if (isDuplicateNickname) {
        newErrors.nickname = "This nickname is already in use";
      }
    }

    // Rest of the existing validation
    if (!formData.phone.trim()) {
      newErrors.phone = "Phone number is required.";
    } else if (formData.phone.length !== 10) {
      newErrors.phone = "Phone number must be 10 digits.";
    }
    if (!formData.address.trim()) newErrors.address = "Address is required.";
    if (!formData.city.trim()) newErrors.city = "City is required.";
    if (!formData.area.trim()) newErrors.area = "Area is required.";
    if (!formData.landmark.trim()) newErrors.landmark = "Landmark is required.";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    setFormSubmitted(true);
    if (!validateForm()) return;

    const newAddress = {
      ...formData,
      id: editingId || Date.now().toString(),
      userId: user?.id || "guest",
    };

    try {
      const method = editingId ? "PUT" : "POST";
      const url = editingId
        ? `http://localhost:5000/addresses/${editingId}`
        : "http://localhost:5000/addresses";
      const response = await axios({
        method,
        url,
        data: newAddress,
        headers: { "Content-Type": "application/json" },
      });

      const savedAddress = response.data;

      setAddresses((prev) => {
        if (editingId) {
          return prev.map((addr) =>
            addr.id === editingId ? savedAddress : addr
          );
        }
        return [...prev, savedAddress];
      });

      if (location.state?.fromCart) {
        navigate("/cart", {
          replace: true,
          state: {
            selectedAddressId: savedAddress.id,
            autoSelectAddress: true,
            justAdded: true
          }
        });
      } else {
        setShowForm(false);
        setFormData({
          nickname: "",
          phone: "",
          address: "",
          city: "",
          area: "",
          landmark: "",
          userId: user?.id || "guest",
        });
        setEditingId(null);
        setFormSubmitted(false);
      }
    } catch (error) {
      console.error("Error saving address:", error);
      alert("Failed to save address. Please try again.");
    }
  };

  const handleUpdate = (id) => {
    const addressToEdit = addresses.find((addr) => addr.id === id);
    setFormData(addressToEdit);
    setEditingId(id);
    setShowForm(true);
    setSelectedCity(addressToEdit.city);
    setAreas(cities[addressToEdit.city] || []);
  };

  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this address?"
    );
    if (confirmDelete) {
      try {
        await axios.delete(`http://localhost:5000/addresses/${id}`);
        setAddresses((prev) => prev.filter((address) => address.id !== id));
      } catch (error) {
        console.error("Error deleting address:", error);
        alert("Failed to delete address. Please try again.");
      }
    }
  };

  const handleClear = () => {
    setEditingId(null);
    setFormData({
      nickname: "",
      phone: "",
      address: "",
      city: "",
      area: "",
      landmark: "",
      userId: user?.id || "guest",
    });
    setErrors({});
    setFormSubmitted(false);
  };

  const handleContinue = () => {
    // Navigate back to cart
    navigate("/cart", {
      replace: true, // Use replace to avoid breaking browser's back button
      state: { 
        fromAddress: true // Add a flag to indicate we came from address page
      }
    });
  };

  if (loading) return <Loading />;

  return (
    <>
      <div className="flex flex-col lg:flex-row gap-8 max-w-6xl mx-auto bg-white p-6 rounded-2xl">
        {/* Show form if showForm is true or no addresses exist */}
        {(showForm || addresses.length === 0) && (
          <div className="w-full lg:w-2/3 bg-gray-100 rounded-2xl px-5 py-3 relative order-1 lg:order-none mx-auto">
            <button
              onClick={() => {
                setShowForm(false);
                handleClear();
                // Check if we came from cart and have addresses
                if (location.state?.fromCart && addresses.length > 0) {
                  navigate("/cart", {
                    replace: true,
                    state: { 
                      fromAddress: true,
                      showAddresses: true 
                    }
                  });
                }
              }}
              className="absolute top-3 right-4  text-red-500 font-normal text-4xl rounded-xl py-0 px-3  hover:text-red-600"
            >
              ×
            </button>
            <h2 className="text-xl font-bold mb-2 mt-2 text-center">
              {editingId ? "Update" : "Add"} Address
            </h2>
            <form className="space-y-6 text-sm px-4 md:px-0">
              <div className="max-w-3xl mx-auto p-6  mt-4 rounded-lg">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      Address Nickname
                    </label>
                    <input
                      type="text"
                      name="nickname"
                      value={formData.nickname}
                      onChange={handleInputChange}
                      placeholder="Enter Address Nickname"
                      className="w-full p-2 border rounded-lg mt-2"
                      required
                    />
                    {formSubmitted && errors.nickname && (
                      <p className="text-red-500 text-xs text-left mt-1">
                        {errors.nickname}
                      </p>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleInputChange}
                      placeholder="Phone Number"
                      className="w-full p-2 border rounded-lg mt-2"
                      required
                    />
                    {formSubmitted && errors.phone && (
                      <p className="text-red-500 text-xs text-right mt-1">
                        {errors.phone}
                      </p>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      Select City
                    </label>
                    <select
                      name="city"
                      value={formData.city}
                      onChange={handleCityChange}
                      className="w-full p-2 border rounded-lg mt-2"
                      required
                    >
                      <option value="">Select City</option>
                      {Object.keys(cities).map((city) => (
                        <option key={city} value={city}>
                          {city}
                        </option>
                      ))}
                    </select>
                    {formSubmitted && errors.city && (
                      <p className="text-red-500 text-xs text-right mt-1">
                        {errors.city}
                      </p>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      Select Area
                    </label>
                    <select
                      name="area"
                      value={formData.area}
                      onChange={handleInputChange}
                      className="w-full p-2 border rounded-lg mt-2"
                      disabled={!formData.city}
                      required
                    >
                      <option value="">Select Area</option>
                      {areas.map((area) => (
                        <option key={area} value={area}>
                          {area}
                        </option>
                      ))}
                    </select>
                    {formSubmitted && errors.area && (
                      <p className="text-red-500 text-xs text-right mt-1">
                        {errors.area}
                      </p>
                    )}
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700">
                      Address
                    </label>
                    <textarea
                      name="address"
                      value={formData.address}
                      onChange={handleInputChange}
                      placeholder="Address"
                      className="w-full p-2 border rounded-lg mt-2"
                      required
                    />
                    {formSubmitted && errors.address && (
                      <p className="text-red-500 text-xs text-right mt-1">
                        {errors.address}
                      </p>
                    )}
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700">
                      Landmark
                    </label>
                    <textarea
                      name="landmark"
                      value={formData.landmark}
                      onChange={handleInputChange}
                      placeholder="Landmark"
                      className="w-full p-2 border rounded-lg mt-2"
                      required
                    />
                    {formSubmitted && errors.landmark && (
                      <p className="text-red-500 text-xs text-right mt-1">
                        {errors.landmark}
                      </p>
                    )}
                  </div>
                </div>
                <div className="flex flex-col md:flex-row justify-center space-y-2 md:space-y-0 md:space-x-4 mt-6">
                  <button
                    type="button"
                    onClick={handleSave}
                    className="py-2 px-6 rounded-lg font-semibold bg-gradient-to-r from-green-500 to-green-600 text-white hover:from-green-600 hover:to-green-500"
                  >
                    {editingId ? "Update" : "Save"} Address
                  </button>
                  <button
                    type="button"
                    onClick={handleClear}
                    className=" py-2 px-6 rounded-lg font-semibold bg-gradient-to-r from-red-500 to-red-600 text-white hover:from-red-600 hover:to-red-500"
                  >
                    Clear Address
                  </button>
                </div>
              </div>
            </form>
          </div>
        )}
        {/* Show saved addresses only if showForm is false and addresses exist */}
        {!location.state?.showForm && addresses.length > 0 && (
          <div className={`w-full ${showForm ? "lg:w-auto" : "lg:w-full"} bg-gray-50 p-6 rounded-2xl order-2 lg:order-none relative`}>
            {/* Add New Address button positioned at top right */}
            <button
              onClick={() => {
                setShowForm(true);
                handleClear();
              }}
              className="absolute top-4 right-4  text-blue-600 py-2 px-5 rounded-lg font-semibold text-sm"
            >
              <i className="fa fa-plus-circle text-sm mr-1"></i>
              Add New Address
            </button>

            <h3 className="text-lg font-bold mb-2 mt-9 text-center pl-1">
              Saved Addresses
            </h3>
            
            <div className={`grid ${showForm ? "grid-cols-1" : "grid-cols-1 sm:grid-cols-2"} gap-4 mt-4`}>
              {addresses.map((address) => (
                <div
                  key={address.id}
                  className={`relative p-4 bg-white shadow-md rounded-lg`}
                >
                  <h3 className="text-lg font-bold mb-2">{address.nickname}</h3>
                  <p className="mb-2 text-sm">
                    <strong style={{ fontWeight: "600" }}>Address :</strong>{" "}
                    {address.address}
                  </p>
                  <p className="mb-2 text-sm">
                    <strong style={{ fontWeight: "600" }}>City :</strong>{" "}
                    {address.city}
                  </p>
                  <p className="mb-2 text-sm">
                    <strong style={{ fontWeight: "600" }}>Area :</strong>{" "}
                    {address.area}
                  </p>
                  <p className="mb-2 text-sm">
                    <strong style={{ fontWeight: "600" }}>Landmark :</strong>{" "}
                    {address.landmark}
                  </p>
                  <p className="mb-2 text-sm">
                    <strong style={{ fontWeight: "600" }}>Phone :</strong>{" "}
                    {address.phone}
                  </p>
                  <div className="flex space-x-2 mt-4">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleUpdate(address.id);
                      }}
                      className="bg-gradient-to-r from-green-500 to-green-600 text-white hover:from-green-600 hover:to-green-500 py-1 px-4 rounded-lg font-medium text-sm"
                    >
                      Edit
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDelete(address.id);
                      }}
                      className="bg-gradient-to-r from-red-500 to-red-600 text-white hover:from-red-600 hover:to-red-500 py-1 px-4 rounded-lg font-medium text-sm"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex justify-end mt-6">
              <button
                onClick={handleContinue}
                className="bg-gradient-to-r from-green-500 to-green-600 text-white hover:from-green-600 hover:to-green-500 py-2 px-8 rounded-lg font-medium text-sm"
              >
                Continue
              </button>
            </div>

            {errors.submit && (
              <p className="text-red-500 text-xs mt-2 text-center">
                {errors.submit}
              </p>
            )}
          </div>
        )}
      </div>
      {showErrorPopup && (
        <div className="fixed inset-0 flex items-center justify-center z-[1000] p-4">
          <div className="bg-black bg-opacity-50 absolute inset-0"></div>
          <div className="bg-white rounded-xl shadow-2xl relative max-w-md w-full mx-auto transform animate-fadeIn">
            <div className="p-6">
              <div className="flex items-center justify-center">
                <div className="bg-white rounded-full p-4 text-3xl">
                  <FontAwesomeIcon
                    icon={faCartArrowDown}
                    className="w-10 h-10 text-red-500 text-center"
                  />
                </div>
              </div>
              <p className="text-gray-600 text-center text-md">
                {errorMessage}
              </p>
              <div className="mt-6 flex justify-center">
                <button
                  onClick={() => setShowErrorPopup(false)}
                  className="bg-red-500 text-center text-white px-6 py-2 rounded-lg hover:bg-red-700 transition-colors duration-200"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
