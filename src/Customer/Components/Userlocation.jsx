import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

export default function UserLocation() {
  const [searchQuery, setSearchQuery] = useState("");
  const [filteredLocations, setFilteredLocations] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [locationData, setLocationData] = useState({});
  const [products, setProducts] = useState([]);
  const [openCities, setOpenCities] = useState({});
  const navigate = useNavigate();

  useEffect(() => {
    fetchLocationData();
  }, []);

  const fetchLocationData = async () => {
    try {
      const response = await fetch("/db.json");
      const data = await response.json();
      setProducts(data.products);

      const locations = data.products.reduce((acc, product) => {
        if (product.city && product.location) {
          const cityName = product.city.toLowerCase();
          const locationName = product.location;

          if (!acc[cityName]) {
            acc[cityName] = new Set();
          }
          acc[cityName].add(locationName);
        }
        return acc;
      }, {});

      const formattedLocations = Object.entries(locations).reduce(
        (acc, [city, areas]) => {
          acc[city] = Array.from(areas);
          return acc;
        },
        {}
      );

      setLocationData(formattedLocations);
    } catch (error) {
      console.error("Error fetching location data:", error);
    }
  };

  const getProductsByLocation = (city, location) => {
    return products.filter(
      (product) =>
        product.city.toLowerCase() === city.toLowerCase() &&
        product.location === location
    );
  };

  const handleSearch = (e) => {
    const query = e.target.value.toLowerCase();
    setSearchQuery(query);

    if (query.trim() === "") {
      setFilteredLocations([]);
      setShowDropdown(false);
      return;
    }

    const results = Object.entries(locationData).reduce((acc, [city, areas]) => {
      const matchingAreas = areas.filter(
        (area) =>
          area.toLowerCase().includes(query) || city.toLowerCase().includes(query)
      );

      if (matchingAreas.length > 0 || city.toLowerCase().includes(query)) {
        acc.push({
          city,
          areas: matchingAreas.length
            ? matchingAreas.map((area) => ({
                name: area,
                products: getProductsByLocation(city, area),
              }))
            : areas.map((area) => ({
                name: area,
                products: getProductsByLocation(city, area),
              })),
        });
      }
      return acc;
    }, []);

    setFilteredLocations(results);
    setShowDropdown(true);
  };

  const handleLocationSelect = (city, area) => {
    setSearchQuery(`${city} - ${area.name}`);
    setShowDropdown(false);
    navigate(
      `/location-products?city=${encodeURIComponent(
        city
      )}&area=${encodeURIComponent(area.name)}`
    );
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && filteredLocations.length > 0) {
      const firstCity = filteredLocations[0];
      const firstArea = firstCity.areas[0];
      handleLocationSelect(firstCity.city, firstArea);
    }
  };

  const toggleCityDropdown = (city) => {
    setOpenCities((prev) => ({
      ...prev,
      [city]: !prev[city],
    }));
  };

  return (
    <div className="container mx-auto px-1 py-1">
      <div className="flex justify-center items-center">
        <div className="w-full max-w-md">
          {/* Combo Box */}
          <div className="relative">
            <div className="flex items-center shadow-md rounded-lg border border-gray-300 focus-within:ring-2 focus-within:ring-blue-500 focus-within:border-blue-500 transition-all duration-200">
              {/* Search Input */}
              <div className="relative flex-1">
                <input
                  type="text"
                  className="w-full px-4 py-2.5 pl-10 text-gray-700 bg-white rounded-l-lg border-0 focus:outline-none focus:ring-0 placeholder-gray-400 text-sm"
                  placeholder="Search your location..."
                  value={searchQuery}
                  onChange={handleSearch}
                  onKeyPress={handleKeyPress}
                />
                <span className="material-symbols-outlined absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500 text-xl">
                  search
                </span>
              </div>

              {/* Dropdown Button */}
              <button
                onClick={() => setShowDropdown(!showDropdown)}
                className="flex items-center justify-center px-3 py-2.5 bg-gray-50 text-gray-600 rounded-r-lg hover:bg-gray-100 focus:outline-none focus:ring-0 transition-colors duration-200"
              >
                <span className="material-symbols-outlined text-xl">
                  {showDropdown ? "expand_less" : "expand_more"}
                </span>
              </button>
            </div>

            {/* Dropdown Content */}
            {showDropdown && (
              <div className="absolute z-50 w-full mt-2 bg-white border border-gray-200 rounded-lg shadow-lg max-h-80 overflow-y-auto animate-fade-in">
                {searchQuery && filteredLocations.length > 0 ? (
                  filteredLocations.map(({ city, areas }) => (
                    <div key={city} className="border-b border-gray-100 last:border-b-0">
                      <div
                        className="px-4 py-2.5 bg-gray-50 text-gray-800 font-semibold flex justify-between items-center cursor-pointer hover:bg-gray-100 transition-colors duration-150"
                        onClick={() => toggleCityDropdown(city)}
                      >
                        <span>{city.charAt(0).toUpperCase() + city.slice(1)}</span>
                        <span className="material-symbols-outlined text-lg">
                          {openCities[city] ? "expand_less" : "expand_more"}
                        </span>
                      </div>
                      {openCities[city] && (
                        <div className="bg-white">
                          {areas.map((area) => (
                            <div
                              key={area.name}
                              className="px-6 py-2 text-gray-700 hover:bg-blue-50 cursor-pointer transition-colors duration-150 text-sm"
                              onClick={() => handleLocationSelect(city, area)}
                            >
                              {area.name}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ))
                ) : searchQuery && filteredLocations.length === 0 ? (
                  <div className="p-4 text-center text-gray-500 text-sm">
                    No locations found
                  </div>
                ) : (
                  Object.entries(locationData).map(([city, areas]) => (
                    <div key={city} className="border-b border-gray-100 last:border-b-0">
                      <div
                        className="px-4 py-2.5 bg-gray-50 text-gray-800 font-semibold flex justify-between items-center cursor-pointer hover:bg-gray-100 transition-colors duration-150"
                        onClick={() => toggleCityDropdown(city)}
                      >
                        <span>{city.charAt(0).toUpperCase() + city.slice(1)}</span>
                        <span className="material-symbols-outlined text-lg">
                          {openCities[city] ? "expand_less" : "expand_more"}
                        </span>
                      </div>
                      {openCities[city] && (
                        <div className="bg-white">
                          {areas.map((area) => (
                            <div
                              key={area}
                              className="px-6 py-2 text-gray-700 hover:bg-blue-50 cursor-pointer transition-colors duration-150 text-sm"
                              onClick={() =>
                                handleLocationSelect(city, {
                                  name: area,
                                  products: getProductsByLocation(city, area),
                                })
                              }
                            >
                              {area}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}