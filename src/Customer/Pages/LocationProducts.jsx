import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import Loading from "../Components/Loading";
import { useCart } from "../Context/CartContext";

const LocationProducts = () => {
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [categories, setCategories] = useState([]);
  const [selectedCategories, setSelectedCategories] = useState([]);
  const [tempSelectedCategories, setTempSelectedCategories] = useState([]);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const { cart, addToCart, removeFromCart } = useCart();
  const location = useLocation();
  const navigate = useNavigate();
  const searchParams = new URLSearchParams(location.search);
  const city = searchParams.get("city");
  const area = searchParams.get("area");
  const searchQuery = searchParams.get("search") || "";
  const [isOpen, setIsOpen] = useState({});
  const [selectedWeights, setSelectedWeights] = useState({});

  const measurementOptions = {
    kg: [
      { label: "100g", value: 0.1, multiplier: 0.4 },
      { label: "250g", value: 0.25, multiplier: 0.5 },
      { label: "500g", value: 0.5, multiplier: 1 },
      { label: "1kg", value: 1, multiplier: 2 },
    ],
    liquid: [
      { label: "100ml", value: 0.1, multiplier: 0.4 },
      { label: "250ml", value: 0.25, multiplier: 0.5 },
      { label: "500ml", value: 0.5, multiplier: 1 },
      { label: "1L", value: 1, multiplier: 2 },
    ],
  };

  const getOptions = (measureUnit) => {
    return measurementOptions[measureUnit] || measurementOptions.kg;
  };

  useEffect(() => {
    window.scrollTo(0, 0);
    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError(null);
        const response = await axios.get("http://localhost:5000/products");
        const allProducts = response.data;

        const uniqueCategories = [...new Set(allProducts.map(product => product.category))];
        setCategories(uniqueCategories);
        setProducts(allProducts);

        applyFilters(allProducts, searchQuery, selectedCategories);
      } catch (error) {
        console.error("Error fetching products:", error);
        setError("Failed to load products. Please make sure json-server is running.");
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [searchQuery]);

  useEffect(() => {
    applyFilters(products, searchQuery, selectedCategories);
  }, [selectedCategories, products]);

  const applyFilters = (allProducts, query, categories) => {
    let result = allProducts;

    if (query) {
      const lowerQuery = query.toLowerCase();
      result = result.filter(product =>
        product.name.toLowerCase().startsWith(lowerQuery) ||
        product.category.toLowerCase() === lowerQuery
      ).sort((a, b) => {
        const aNameMatch = a.name.toLowerCase().startsWith(lowerQuery);
        const bNameMatch = b.name.toLowerCase().startsWith(lowerQuery);
        if (aNameMatch && !bNameMatch) return -1;
        if (!aNameMatch && bNameMatch) return 1;
        return 0;
      });
    }

    if (categories.length > 0) {
      result = result.filter(product => categories.includes(product.category));
    }

    setFilteredProducts(result);
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (!event.target.closest(".relative")) {
        setIsOpen({});
      }
    };

    document.addEventListener("click", handleClickOutside);
    return () => {
      document.removeEventListener("click", handleClickOutside);
    };
  }, []);

  const handleCategoryChange = (category) => {
    if (window.innerWidth >= 1024) { // lg breakpoint
      setSelectedCategories(prev => {
        if (prev.includes(category)) {
          return prev.filter(cat => cat !== category);
        } else {
          return [...prev, category];
        }
      });
    } else {
      setTempSelectedCategories(prev => {
        if (prev.includes(category)) {
          return prev.filter(cat => cat !== category);
        } else {
          return [...prev, category];
        }
      });
    }
  };

  const handleApplyCategories = () => {
    setSelectedCategories(tempSelectedCategories);
    setIsSidebarOpen(false);
  };

  const handleProductClick = (id) => {
    navigate(`/products/${id}`);
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(price);
  };

  const handleAddToCart = (e, product) => {
    e.stopPropagation();
    const selectedWeight = selectedWeights[product.id] || getOptions(product.measureUnit)[0];
    const calculatedPrice = Math.round(product.price * selectedWeight.multiplier);
    const productWithWeight = {
      ...product,
      basePrice: product.price,
      selectedWeight: selectedWeight.label,
      price: calculatedPrice,
    };
    addToCart(productWithWeight);
  };

  const handleRemoveFromCart = (e, product) => {
    e.stopPropagation();
    const selectedWeight = selectedWeights[product.id] || getOptions(product.measureUnit)[0];
    const calculatedPrice = Math.round(product.price * selectedWeight.multiplier);
    const productWithWeight = {
      ...product,
      basePrice: product.price,
      selectedWeight: selectedWeight.label,
      price: calculatedPrice,
    };
    removeFromCart(productWithWeight);
  };

  const handleWeightChange = (e, productId) => {
    e.stopPropagation();
    const selectedValue = typeof e.target.value === "string"
      ? parseFloat(e.target.value)
      : e.target.value;

    const weight = getOptions(products.find(p => p.id === productId).measureUnit).find(opt => opt.value === selectedValue);
    if (weight) {
      setSelectedWeights(prev => ({
        ...prev,
        [productId]: weight,
      }));
    }
  };

  const getProductQuantity = (product) => {
    const selectedWeight = selectedWeights[product.id]?.label || (product.measureUnit === "liquid" ? "100ml" : "100g");
    return cart
      .filter(item =>
        item.id === product.id &&
        item.selectedWeight === selectedWeight
      )
      .reduce((total, item) => total + item.quantity, 0);
  };

  if (loading) return <Loading />;

  if (error) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="text-red-500">{error}</div>
      </div>
    );
  }

  const searchedLocationProducts = filteredProducts.filter(
    (product) =>
      product.location?.toLowerCase() === area?.toLowerCase() &&
      product.city?.toLowerCase() === city?.toLowerCase()
  );
  const searchedCityOtherProducts = filteredProducts.filter(
    (product) =>
      product.city?.toLowerCase() === city?.toLowerCase() &&
      product.location?.toLowerCase() !== area?.toLowerCase()
  );
  const otherCityProducts = filteredProducts.filter(
    (product) => product.city?.toLowerCase() !== city?.toLowerCase()
  );

  const otherCitiesGrouped = otherCityProducts.reduce((acc, product) => {
    if (!acc[product.city]) {
      acc[product.city] = [];
    }
    acc[product.city].push(product);
    return acc;
  }, {});

  const renderProductCard = (product) => {
    const quantity = getProductQuantity(product);
    const isInCart = quantity > 0;

    return (
      <div
        key={product.id}
        className="card w-full p-3 h-full max-w-xs bg-white border border-transparent shadow-lg backdrop-blur-md rounded-lg text-center cursor-pointer transition-all duration-300 ease-in-out flex flex-col items-center justify-between font-bold text-black hover:border-black hover:transform hover:scale-[1.02] hover:shadow-xl mx-auto relative"
        style={{ zIndex: isOpen[product.id] ? 40 : 1 }}
        onClick={() => handleProductClick(product.id)}
      >
        {product.images && product.images.length > 0 && product.images[0].image ? (
          <div className="w-full h-28 relative">
            <img
              src={product.images[0].image}
              alt={product.name}
              className="w-full h-full object-contain rounded-md mb-4"
              onError={(e) => {
                e.target.onerror = null;
                e.target.src = "/images/placeholder.jpg";
              }}
            />
          </div>
        ) : (
          <div className="w-full h-28 bg-gray-200 flex items-center justify-center rounded-md mb-4">
            No Image Available
          </div>
        )}
        
        <div className="flex flex-col gap-2 w-full mb-2">
          <h5 className="text-md text-start font-semibold mt-2">{product.name}</h5>
          <div className="flex justify-between items-center w-full">
            <p className="text-md font-medium text-gray-800">
              {formatPrice(product.price * (selectedWeights[product.id]?.multiplier || getOptions(product.measureUnit)[0].multiplier))}
            </p>
            <div className="relative w-1/2" style={{ zIndex: isOpen[product.id] ? 50 : 1 }}>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setIsOpen(prev => {
                    const newState = {};
                    Object.keys(prev).forEach(key => newState[key] = false);
                    newState[product.id] = !prev[product.id];
                    return newState;
                  });
                }}
                className="w-full p-2 border rounded-md bg-white text-gray-800 flex justify-between items-center hover:border-gray-200 focus:outline-none focus:ring-2 focus:ring-gray-600"
              >
                <span className="font-medium text-sm">
                  {selectedWeights[product.id]?.label || 
                    (product.measureUnit === "liquid" ? "100ml" : "100g")}
                </span>
                <span className="material-symbols-outlined">expand_more</span>
              </button>

              {isOpen[product.id] && (
                <div className="absolute right-0 mt-1 w-full bg-white border rounded-md shadow-lg z-50">
                  {getOptions(product.measureUnit).map((option) => (
                    <button
                      key={option.value}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleWeightChange({ 
                          stopPropagation: () => {},
                          target: { value: option.value } 
                        }, product.id);
                        setIsOpen(prev => ({ ...prev, [product.id]: false }));
                      }}
                      className="w-full px-4 py-2 text-left font-medium text-sm hover:bg-gray-100 focus:outline-none focus:bg-gray-100"
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {isInCart ? (
                  <div className="flex justify-between items-center space-x-2 bg-white mb-4 w-full animate-fade-in-scale rounded-lg overflow-hidden">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        const button = e.currentTarget;
                        const circle = document.createElement('span');
                        const diameter = Math.max(button.clientWidth, button.clientHeight);
                        const radius = diameter / 2;
                        circle.style.width = circle.style.height = `${diameter}px`;
                        circle.style.left = `${e.clientX - button.offsetLeft - radius}px`;
                        circle.style.top = `${e.clientY - button.offsetTop - radius}px`;
                        circle.classList.add('absolute', 'animate-ripple', 'rounded-full', 'bg-black/10', 'pointer-events-none');
                        const ripple = button.getElementsByClassName('animate-ripple')[0];
                        if (ripple) ripple.remove();
                        button.appendChild(circle);
                        handleRemoveFromCart(e, product);
                      }}
                      className="relative overflow-hidden bg-gradient-to-r from-red-500 to-red-600 h-10 w-10 flex items-center justify-center border-0 text-white text-xl font-semibold transition-all duration-300 ease-in-out hover:from-red-600 hover:to-red-700 active:scale-95 animate-slide-up-fade"
                    >
                      <span className="animate-spin-fade">-</span>
                    </button>
                    <span className="px-4 h-10 min-w-[60px] flex items-center justify-center border border-gray-300 bg-white text-black font-semibold rounded-md animate-fade-in-scale">
                      {quantity}
                    </span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        const button = e.currentTarget;
                        const circle = document.createElement('span');
                        const diameter = Math.max(button.clientWidth, button.clientHeight);
                        const radius = diameter / 2;
                        circle.style.width = circle.style.height = `${diameter}px`;
                        circle.style.left = `${e.clientX - button.offsetLeft - radius}px`;
                        circle.style.top = `${e.clientY - button.offsetTop - radius}px`;
                        circle.classList.add('absolute', 'animate-ripple', 'rounded-full', 'bg-black/10', 'pointer-events-none');
                        const ripple = button.getElementsByClassName('animate-ripple')[0];
                        if (ripple) ripple.remove();
                        button.appendChild(circle);
                        handleAddToCart(e, product);
                      }}
                      className="relative overflow-hidden bg-gradient-to-r from-green-500 to-green-600 h-10 w-10 flex items-center justify-center border-0 text-white text-xl font-semibold transition-all duration-300 ease-in-out hover:from-green-600 hover:to-green-700 active:scale-95 animate-slide-up-fade"
                    >
                      <span className="animate-spin-fade">+</span>
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      const button = e.currentTarget;
                      const circle = document.createElement('span');
                      const diameter = Math.max(button.clientWidth, button.clientHeight);
                      const radius = diameter / 2;
                      circle.style.width = circle.style.height = `${diameter}px`;
                      circle.style.left = `${e.clientX - button.offsetLeft - radius}px`;
                      circle.style.top = `${e.clientY - button.offsetTop - radius}px`;
                      circle.classList.add('absolute', 'animate-ripple', 'rounded-full', 'bg-white/30', 'pointer-events-none');
                      const ripple = button.getElementsByClassName('animate-ripple')[0];
                      if (ripple) ripple.remove();
                      button.appendChild(circle);
                      handleAddToCart(e, product);
                    }}
                    className="group relative w-full mb-2 mt-auto overflow-hidden rounded-lg bg-gradient-to-r from-blue-400 to-blue-600 px-4 py-1.5 text-white transition-all duration-500 ease-in-out hover:from-blue-500 hover:to-blue-500 active:scale-95 transform animate-fade-in-scale"
                  >
                    <div className="relative z-20 flex items-center justify-center gap-2 animate-slide-up-fade">
                      <span className="font-medium tracking-wide transition-transform duration-300 group-hover:translate-x-1">
                        Add
                      </span>
                      <span className="material-symbols-outlined text-xl transition-all duration-300 group-hover:rotate-12 animate-spin-fade">
                        add_shopping_cart
                      </span>
                    </div>
                  </button>
                )}
              </div>
    );
  };

  return (
    <div className="container mx-auto mt-8 px-4 lg:px-8">
 
          {/* Mobile/Tablet Sidebar */}
          <div className="lg:hidden mb-6">
        <div className="relative">
          <button
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="py-2 px-3 bg-gradient-to-r from-blue-500 to-indigo-700 text-white rounded-md shadow-lg flex items-center justify-between hover:to-blue-600 hover:from-indigo-700 transition-all duration-300 transform hover:scale-105 w-auto ml-auto md:w-[200px] sm:w-[180px]"
          >
            <span className="font-normal text-lg flex items-center gap-2">
              <span className="material-symbols-outlined">category</span>
              Filter Categories
            </span>
            <span
              className={`material-symbols-outlined transition-transform duration-300 ${
                isSidebarOpen ? "rotate-180" : ""
              }`}
            >
              expand_more
            </span>
          </button>

          {isSidebarOpen && (
            <div className="absolute top-full right-0 mt-3 w-2/3 max-w-xs bg-gradient-to-b from-white to-gray-50 rounded-2xl shadow-2xl z-50 border border-purple-100 animate-fade-in-down p-4">
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-2">
                  {categories.map((category) => (
                    <label
                      key={category}
                      className="flex items-center p-2 bg-white rounded-xl shadow-sm hover:shadow-md transition-all duration-200 cursor-pointer group"
                    >
                      <input
                        type="checkbox"
                        checked={tempSelectedCategories.includes(category)}
                        onChange={() => handleCategoryChange(category)}
                        className="h-4 w-4 text-purple-600 rounded border-gray-300 focus:ring-purple-500 transition-all duration-200 mr-2"
                      />
                      <span className="text-gray-800 font-medium text-md group-hover:text-purple-600 transition-colors duration-200">
                        {category}
                      </span>
                    </label>
                  ))}
                </div>
                <button
                  onClick={handleApplyCategories}
                  className="w-auto py-2 px-4 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-md shadow-md transition-all duration-300 transform hover:scale-105 flex items-center justify-center gap-2 ml-auto"
                >
                  <span className="font-medium">Apply Filters</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Desktop Layout */}
      <div className="hidden lg:flex flex-row gap-8">
        <div className="w-72 flex-shrink-0">
          <div className="bg-white rounded-xl shadow-lg p-6 sticky top-20 h-[calc(100vh-8rem)] border border-gray-100">
            <h3 className="text-xl font-bold mb-6 text-gray-800 bg-gradient-to-r from-blue-500 to-blue-600 bg-clip-text text-transparent">
              Categories
            </h3>
            <div className="grid grid-cols-1 gap-x-4 gap-y-3 overflow-y-auto h-[calc(100%-4rem)] pr-2 scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100">
              {categories.map(category => (
                <label 
                  key={category} 
                  className="flex items-center space-x-2 cursor-pointer group"
                >
                  <input
                    type="checkbox"
                    checked={selectedCategories.includes(category)}
                    onChange={() => handleCategoryChange(category)}
                    className="h-5 w-5 text-indigo-600 rounded border-gray-300 focus:ring-indigo-500 transition-all duration-200"
                  />
                  <span className="text-gray-700 group-hover:text-indigo-600 transition-colors duration-200 font-medium text-sm">
                    {category}
                  </span>
                </label>
              ))}
            </div>
          </div>
        </div>

        <div className="flex-1">
          {filteredProducts.length === 0 ? (
            <div className="text-center text-lg text-gray-600">
              No products found
            </div>
          ) : (
            <>
              {searchedLocationProducts.length > 0 && (
                <div className="mb-8">
                  <h2 className="text-2xl font-bold mb-4 text-gray-800">
                    Products in {area}, {city}
                  </h2>
                  <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                    {searchedLocationProducts.map(renderProductCard)}
                  </div>
                </div>
              )}
              {searchedCityOtherProducts.length > 0 && (
                <div className="mb-8">
                  <h2 className="text-2xl font-bold mb-4 text-gray-800">
                    Other Products in {city}
                  </h2>
                  <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                    {searchedCityOtherProducts.map(renderProductCard)}
                  </div>
                </div>
              )}
              {Object.keys(otherCitiesGrouped).length > 0 && (
                Object.entries(otherCitiesGrouped).map(([otherCity, cityProducts]) => (
                  <div key={otherCity} className="mb-8">
                    <h2 className="text-2xl font-bold mb-4 text-gray-800">
                      {otherCity} ({cityProducts.length} products)
                    </h2>
                    <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                      {cityProducts.map(renderProductCard)}
                    </div>
                  </div>
                ))
              )}
            </>
          )}
        </div>
      </div>

      {/* Mobile/Tablet Layout */}
      <div className="lg:hidden">
        {filteredProducts.length === 0 ? (
          <div className="text-center text-lg text-gray-600">
            No products found
          </div>
        ) : (
          <>
            {searchedLocationProducts.length > 0 && (
              <div className="mb-8">
                <h2 className="text-2xl font-bold mb-4 text-gray-800">
                  Products in {area}, {city}
                </h2>
                <div className="grid grid-cols-2 gap-4">
                  {searchedLocationProducts.map(renderProductCard)}
                </div>
              </div>
            )}
            {searchedCityOtherProducts.length > 0 && (
              <div className="mb-8">
                <h2 className="text-2xl font-bold mb-4 text-gray-800">
                  Other Products in {city}
                </h2>
                <div className="grid grid-cols-2 gap-4">
                  {searchedCityOtherProducts.map(renderProductCard)}
                </div>
              </div>
            )}
            {Object.keys(otherCitiesGrouped).length > 0 && (
              Object.entries(otherCitiesGrouped).map(([otherCity, cityProducts]) => (
                <div key={otherCity} className="mb-8">
                  <h2 className="text-2xl font-bold mb-4 text-gray-800">
                    {otherCity} ({cityProducts.length} products)
                  </h2>
                  <div className="grid grid-cols-2 gap-4">
                    {cityProducts.map(renderProductCard)}
                  </div>
                </div>
              ))
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default LocationProducts;