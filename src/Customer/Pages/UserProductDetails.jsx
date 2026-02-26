import React, { useEffect, useState } from "react";
import axios from "axios";
import { useParams, Link, useNavigate } from "react-router-dom";
import { useCart } from "../Context/CartContext";
import StarRating from "../Utils/UserStarRating";
import Loading from "../Components/Loading";

const ProductDetails = () => {
  const { id } = useParams();
  const [activeSection, setActiveSection] = useState("description");
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [currentImage, setCurrentImage] = useState("");
  const [newReview, setNewReview] = useState({
    name: "",
    rating: 0,
    comment: "",
  });
  const { cart, addToCart, removeFromCart } = useCart();
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [selectedWeight, setSelectedWeight] = useState("");
  const [relatedProductWeights, setRelatedProductWeights] = useState({});
  const [relatedProductPrices, setRelatedProductPrices] = useState({});
  const navigate = useNavigate();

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
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);

        const productResponse = await axios.get(
          `http://localhost:5000/products/${id}`
        );
        const productData = productResponse.data;

        if (!productData) {
          throw new Error("Product not found");
        }

        setProduct(productData);
        if (productData.images && productData.images.length > 0) {
          setCurrentImage(productData.images[0].image);
        }

        const allProductsResponse = await axios.get(
          "http://localhost:5000/products"
        );
        const relatedProductsData = allProductsResponse.data
          .filter(
            (p) =>
              p.category === productData.category && p.id !== productData.id
          )
          .slice(0, 4);
        setRelatedProducts(relatedProductsData);

        const reviewsResponse = await axios.get(
          `http://localhost:5000/reviews?productId=${id}`
        );
        setReviews(reviewsResponse.data || []);
      } catch (error) {
        console.error("Error fetching data:", error);
        setError(error.message || "Failed to load product details");
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchData();
    }
  }, [id]);

  useEffect(() => {
    if (product) {
      const defaultOption = product.measureUnit === "liquid" ? "100ml" : "100g";
      setSelectedWeight(defaultOption);
    }
  }, [product]);

  useEffect(() => {
    if (relatedProducts.length > 0) {
      const initialPrices = {};
      const initialWeights = {};

      relatedProducts.forEach((product) => {
        const defaultOption =
          product.measureUnit === "liquid" ? "100ml" : "100g";
        const defaultMultiplier =
          getOptions(product.measureUnit).find(
            (opt) => opt.label === defaultOption
          )?.multiplier || 0.4;

        initialPrices[product.id] = Number(
          (product.price * defaultMultiplier).toFixed(2)
        );
        initialWeights[product.id] = defaultOption;
      });

      setRelatedProductPrices(initialPrices);
      setRelatedProductWeights(initialWeights);
    }
  }, [relatedProducts]);

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    try {
      const reviewData = {
        ...newReview,
        productId: id,
        createdAt: new Date().toISOString(),
      };

      const response = await axios.post(
        "http://localhost:5000/reviews",
        reviewData
      );
      setReviews([...reviews, response.data]);
      setNewReview({ name: "", rating: 0, comment: "" });

      const updatedProduct = {
        ...product,
        numOfReviews: product.numOfReviews + 1,
        ratings: calculateNewRating(reviews, reviewData.rating),
      };

      await axios.patch(`http://localhost:5000/products/${id}`, {
        numOfReviews: updatedProduct.numOfReviews,
        ratings: updatedProduct.ratings,
      });

      setProduct(updatedProduct);
    } catch (error) {
      console.error("Error submitting review:", error);
      alert("Failed to submit review. Please try again.");
    }
  };

  const calculateNewRating = (existingReviews, newRating) => {
    const totalRatings =
      existingReviews.reduce((sum, review) => sum + review.rating, 0) +
      newRating;
    return Math.round((totalRatings / (existingReviews.length + 1)) * 10) / 10;
  };

  const getProductQuantity = () => {
    return cart
      .filter(
        (item) =>
          item.id === product.id && item.selectedWeight === selectedWeight
      )
      .reduce((total, item) => total + item.quantity, 0);
  };

  const handleAddToCart = (e, product) => {
    e.stopPropagation();
    const options = getOptions(product.measureUnit);
    const weightOption = options.find((opt) => opt.label === selectedWeight);
    const productWithWeight = {
      ...product,
      selectedWeight: selectedWeight,
      price: product.price * weightOption.multiplier,
    };
    addToCart(productWithWeight);
  };

  const handleRemoveFromCart = (e, product) => {
    e.stopPropagation();
    const productWithWeight = {
      ...product,
      selectedWeight: selectedWeight,
      price:
        product.price *
        (getOptions(product.measureUnit).find(
          (opt) => opt.label === selectedWeight
        )?.multiplier || 1),
    };
    removeFromCart(productWithWeight);
  };

  const handleRelatedProductWeightChange = (e, productId, basePrice) => {
    e.stopPropagation();
    const selectedValue = e.target.value;
    const weightOption = getOptions(
      relatedProducts.find((p) => p.id === productId).measureUnit
    ).find((opt) => opt.label === selectedValue);

    if (weightOption) {
      setRelatedProductWeights((prev) => ({
        ...prev,
        [productId]: selectedValue,
      }));
      setRelatedProductPrices((prev) => ({
        ...prev,
        [productId]: Number((basePrice * weightOption.multiplier).toFixed(2)),
      }));
    }
  };

  if (loading) {
    return <Loading />;
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-red-600 text-center">
          <h2 className="text-lg sm:text-xl font-bold mb-2">Error</h2>
          <p>{error}</p>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <h2 className="text-lg sm:text-xl font-bold mb-2">Product Not Found</h2>
          <p>The requested product could not be found.</p>
        </div>
      </div>
    );
  }

  return (
    <section className="py-6 md:py-8 lg:py-12">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-6 sm:gap-8 lg:grid-cols-5 lg:gap-12 xl:gap-16 mt-6 lg:mt-12">
          <div className="lg:col-span-3">
            <div className="flex flex-col lg:flex-row lg:items-start">
              <div className="lg:order-2 lg:ml-5 w-full">
                <div className="w-full max-w-[576px] h-[200px] sm:h-[250px] md:h-[300px] lg:h-[324px] overflow-hidden rounded-lg mx-auto">
                  <div className="relative w-full h-full">
                    <img
                      className="w-full h-full object-cover absolute top-0 left-0"
                      src={currentImage}
                      alt={product.name}
                    />
                  </div>
                </div>
              </div>

              <div className="mt-2 w-full lg:order-1 lg:w-24 xl:w-32 lg:flex-shrink-0">
                <div className="flex flex-row lg:flex-col gap-2 justify-center">
                  {product.images.map((image, index) => (
                    <button
                      key={index}
                      type="button"
                      onClick={() => setCurrentImage(image.image)}
                      className={`flex-0 aspect-square h-16 sm:h-20 overflow-hidden rounded-lg border-2 ${
                        currentImage === image.image
                          ? "border-gray-900"
                          : "border-transparent"
                      } text-center`}
                    >
                      <img
                        className="h-full w-full object-cover"
                        src={image.image}
                        alt={product.name}
                      />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-2">
            <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-900">
              {product.name}
            </h1>

            <div className="mt-3 sm:mt-5 mb-3 flex items-center">
              <StarRating
                ratings={product.ratings}
                numberOfRatings={product.numOfReviews}
              />
            </div>

            <p className="text-gray-600 text-sm sm:text-base justify-start mb-1 flex-grow">
              {product.description}
            </p>

            <div className="mt-6 sm:mt-8 flex flex-col sm:flex-row items-center justify-between">
              <h2 className="text-lg sm:text-xl font-semibold">
                Select {product.measureUnit === "liquid" ? "Volume" : "Weight"}
              </h2>
              <select
                name="measurement"
                value={selectedWeight}
                onChange={(e) => setSelectedWeight(e.target.value)}
                className="p-2 sm:p-3 border rounded-lg text-sm sm:text-md focus:ring-green-500 focus:border-green-500 border-gray-200 hover:border-green-200 transition-all duration-200 w-28 sm:w-32 mt-2 sm:mt-0"
              >
                {getOptions(product.measureUnit).map((option) => (
                  <option key={option.label} value={option.label}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="mt-6 sm:mt-10 flex flex-col items-center justify-between space-y-4 border-t border-b py-4 sm:flex-row sm:space-y-0">
              <div className="flex items-end">
                <h1 className="text-2xl sm:text-3xl font-bold">
                  ₹{" "}
                  {(
                    product.price *
                    (getOptions(product.measureUnit).find(
                      (opt) => opt.label === selectedWeight
                    )?.multiplier || 1)
                  ).toFixed(2)}
                </h1>
                <span className="text-sm sm:text-md text-gray-600 ml-2">
                  / {selectedWeight}
                </span>
              </div>

              {getProductQuantity() > 0 ? (
                <div className="flex justify-between items-center space-x-2 bg-white mb-4 w-full sm:w-48 md:w-56 animate-fade-in-scale rounded-lg overflow-hidden">
                  <button
                    onClick={(e) => handleRemoveFromCart(e, product)}
                    className="relative overflow-hidden bg-gradient-to-r from-red-500 to-red-600 h-10 w-10 sm:w-12 flex items-center justify-center border-0 text-white text-xl font-semibold transition-all duration-300 ease-in-out hover:from-red-600 hover:to-red-700 active:scale-95 animate-slide-up-fade"
                  >
                    <span className="animate-spin-fade">-</span>
                  </button>
                  <span className="px-4 h-10 min-w-[50px] sm:min-w-[60px] flex items-center justify-center border border-gray-300 bg-white text-black font-semibold rounded-md animate-fade-in-scale">
                    {getProductQuantity()}
                  </span>
                  <button
                    onClick={(e) => handleAddToCart(e, product)}
                    className="relative overflow-hidden bg-gradient-to-r from-green-500 to-green-600 h-10 w-10 sm:w-12 flex items-center justify-center border-0 text-white text-xl font-semibold transition-all duration-300 ease-in-out hover:from-green-600 hover:to-green-700 active:scale-95 animate-slide-up-fade"
                  >
                    <span className="animate-spin-fade">+</span>
                  </button>
                </div>
              ) : (
                <button
                  onClick={(e) => handleAddToCart(e, product)}
                  className="group relative w-full sm:w-48 md:w-56 mb-2 mt-auto overflow-hidden rounded-lg bg-gradient-to-r from-blue-400 to-blue-600 px-4 py-2.5 text-white transition-all duration-500 ease-in-out hover:from-blue-500 hover:to-blue-500 active:scale-95 transform animate-fade-in-scale"
                >
                  <div className="relative z-20 flex items-center justify-center gap-2 animate-slide-up-fade">
                    <span className="font-medium tracking-wide transition-transform duration-300 group-hover:translate-x-1">
                      Add
                    </span>
                    <span className="material-symbols-outlined text-lg transition-all duration-300 group-hover:rotate-12 animate-spin-fade">
                      add_shopping_cart
                    </span>
                  </div>
                </button>
              )}
            </div>

            <ul className="mt-6 sm:mt-8 space-y-2 text-sm sm:text-base">
              <li className="flex items-center text-left font-medium text-gray-600">
                <svg
                  className="mr-2 block h-5 w-5 align-middle text-gray-500"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
                Free shipping worldwide
              </li>

              <li className="flex items-center text-left font-medium text-gray-600">
                <svg
                  className="mr-2 block h-5 w-5 align-middle text-gray-500"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"
                  />
                </svg>
                Cancel Anytime
              </li>
            </ul>
          </div>

          <div className="lg:col-span-3 mt-6 lg:mt-0">
            <div className="border-b border-gray-300">
              <nav className="flex gap-4">
                <button
                  onClick={() => setActiveSection("description")}
                  className={`border-b-2 py-4 text-sm sm:text-base font-medium ${
                    activeSection === "description"
                      ? "border-gray-900 text-gray-900"
                      : "border-transparent text-gray-600"
                  } hover:border-gray-400 hover:text-gray-800`}
                >
                  Description
                </button>

                <button
                  onClick={() => setActiveSection("reviews")}
                  className={`inline-flex items-center border-b-2 py-4 text-sm sm:text-base font-medium ${
                    activeSection === "reviews"
                      ? "border-gray-900 text-gray-900"
                      : "border-transparent text-gray-600"
                  } hover:border-gray-400 hover:text-gray-800`}
                >
                  Reviews
                  <span className="ml-2 block rounded-full bg-gray-500 px-2 py-px text-xs font-bold text-gray-100">
                    {" "}
                    {reviews.length}{" "}
                  </span>
                </button>
              </nav>
            </div>

            <div className="mt-6 sm:mt-8 lg:mt-12">
              {activeSection === "description" && (
                <>
                  <h1 className="text-2xl sm:text-3xl font-bold">Product Description</h1>
                  <p className="mt-4 text-sm sm:text-base">{product.description}</p>
                </>
              )}

              {activeSection === "reviews" && (
                <>
                  <h1 className="text-2xl sm:text-3xl font-bold">Customer Reviews</h1>
                  {reviews.map((review) => (
                    <div key={review._id} className="mb-4">
                      <h2 className="text-lg sm:text-xl font-semibold">{review.name}</h2>
                      <StarRating ratings={review.rating} numberOfRatings={1} />
                      <p className="text-sm sm:text-base">{review.comment}</p>
                    </div>
                  ))}
                  <form onSubmit={handleReviewSubmit} className="mt-4">
                    <div className="mb-2">
                      <label className="block text-sm font-medium text-gray-700">
                        Name
                      </label>
                      <input
                        type="text"
                        value={newReview.name}
                        onChange={(e) =>
                          setNewReview({ ...newReview, name: e.target.value })
                        }
                        className="mt-1 block w-full p-2 sm:p-3 rounded-md border-gray-300 shadow-lg focus:border-indigo-500 focus:ring-indigo-500 text-sm sm:text-base"
                        required
                      />
                    </div>
                    <div className="mb-2">
                      <label className="block text-sm font-medium text-gray-700">
                        Rating
                      </label>
                      <input
                        type="number"
                        value={newReview.rating || ""}
                        onChange={(e) => {
                          const value = e.target.value
                            ? parseInt(e.target.value, 10)
                            : 0;
                          setNewReview({
                            ...newReview,
                            rating: Math.min(Math.max(value, 0), 5),
                          });
                        }}
                        className="mt-1 block w-full p-2 sm:p-3 rounded-md border-gray-300 shadow-lg focus:border-indigo-500 focus:ring-indigo-500 text-sm sm:text-base"
                        min="1"
                        max="5"
                        required
                      />
                    </div>
                    <div className="mb-2">
                      <label className="block text-sm font-medium text-gray-700">
                        Comment
                      </label>
                      <textarea
                        value={newReview.comment}
                        onChange={(e) =>
                          setNewReview({
                            ...newReview,
                            comment: e.target.value,
                          })
                        }
                        className="mt-1 block w-full p-2 sm:p-3 rounded-md border-gray-300 shadow-lg focus:border-indigo-500 mb-4 focus:ring-indigo-500 text-sm sm:text-base"
                        rows="3"
                        required
                      />
                    </div>
                    <button
                      type="submit"
                      className="inline-flex mb-8 items-center justify-center rounded-md border-2 border-transparent bg-gray-900 bg-none px-6 sm:px-12 py-2 sm:py-3 text-sm sm:text-base font-bold text-white transition-all duration-200 ease-in-out focus:shadow hover:bg-gray-800 w-full sm:w-auto"
                    >
                      Submit Review
                    </button>
                  </form>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
      <div className="mt-10 sm:mt-12 lg:mt-16">
        <h1 className="font-extrabold text-xl sm:text-2xl mb-6 sm:mb-8 text-center bg-gray-200 p-4">
          Related Products
        </h1>
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 sm:gap-6 justify-center shadow-md">
            {relatedProducts.map((product) => {
              const defaultOption =
                product.measureUnit === "liquid" ? "100ml" : "100g";
              const defaultMultiplier =
                getOptions(product.measureUnit).find(
                  (opt) => opt.label === defaultOption
                )?.multiplier || 0.4;
              const defaultPrice = product.price * defaultMultiplier;

              return (
                <div
                  key={product.id}
                  className="card w-full p-3 sm:p-4 h-full bg-white border border-transparent shadow-lg backdrop-blur-md rounded-lg text-center cursor-pointer transition-all duration-300 ease-in-out flex flex-col items-center justify-between font-bold text-black hover:border-black hover:transform hover:scale-[1.02] hover:shadow-xl mx-auto relative"
                  onClick={() => navigate(`/products/${product.id}`)}
                >
                  {product.images &&
                  product.images.length > 0 &&
                  product.images[0].image ? (
                    <div className="w-full h-24 sm:h-28 relative">
                      <img
                        src={product.images[0].image}
                        alt={product.name}
                        className="w-full h-full object-contain rounded-md mb-2 sm:mb-4"
                        onError={(e) => {
                          e.target.onerror = null;
                          e.target.src = "/images/placeholder.jpg";
                        }}
                      />
                    </div>
                  ) : (
                    <div className="w-full h-24 sm:h-28 bg-gray-200 flex items-center justify-center rounded-md mb-2 sm:mb-4 text-xs sm:text-sm">
                      No Image Available
                    </div>
                  )}

                  <div className="flex flex-col gap-2 w-full mb-2">
                    <h5 className="text-sm sm:text-md text-start font-semibold mt-2">
                      {product.name}
                    </h5>
                    <div className="flex flex-col sm:flex-row justify-between items-center w-full gap-2">
                      <p className="text-sm sm:text-md font-medium text-gray-800">
                        ₹
                        {(
                          relatedProductPrices[product.id] || defaultPrice
                        ).toFixed(2)}
                      </p>
                      <div
                        className="relative w-full sm:w-1/2"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <select
                          className="w-full p-1 sm:p-2 border rounded-md bg-white text-gray-800 hover:border-gray-200 focus:outline-none focus:ring-2 focus:ring-gray-600 text-xs sm:text-sm"
                          value={
                            relatedProductWeights[product.id] || defaultOption
                          }
                          onChange={(e) =>
                            handleRelatedProductWeightChange(
                              e,
                              product.id,
                              product.price
                            )
                          }
                        >
                          {getOptions(product.measureUnit).map((option) => (
                            <option key={option.label} value={option.label}>
                              {option.label}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      const selectedWeight =
                        relatedProductWeights[product.id] ||
                        (product.measureUnit === "liquid" ? "100ml" : "100g");
                      doda
                      const weightOption = getOptions(product.measureUnit).find(
                        (opt) => opt.label === selectedWeight
                      );
                      const calculatedPrice =
                        product.price * (weightOption?.multiplier || 0.4);
                      addToCart({
                        ...product,
                        selectedWeight,
                        price: calculatedPrice,
                        basePrice: product.price,
                      });
                    }}
                    className="group relative w-full h-9 sm:h-10 mb-2 mt-auto overflow-hidden rounded-lg bg-gradient-to-r from-blue-400 to-blue-600 text-white transition-all duration-500 ease-in-out hover:from-blue-500 hover:to-blue-500 active:scale-95 transform flex items-center justify-center"
                  >
                    <div className="flex items-center justify-center gap-2 z-20">
                      <span className="font-medium tracking-wide transition-transform duration-300 group-hover:translate-x-1 text-sm sm:text-base">
                        Add
                      </span>
                      <span className="material-symbols-outlined text-base sm:text-lg font-medium transition-all duration-300 group-hover:rotate-12">
                        add_shopping_cart
                      </span>
                    </div>
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};

export default ProductDetails;