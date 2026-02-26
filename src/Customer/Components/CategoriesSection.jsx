import React from 'react';
import { useNavigate } from 'react-router-dom';

const CATEGORY_ICONS = {
  'Spices': 'restaurant',
  'Grains': 'grass',
  'Pulses': 'breakfast_dining',
  'Oil Seeds': 'water_drop',
  'Snacks': 'lunch_dining',
  'Beverages': 'local_cafe',
  'Vegetables': 'eco',
  'Fruits': 'nutrition',
  'Dairy': 'egg',
  'Meat': 'kebab_dining',
  'Fish': 'set_meal',
  'Poultry': 'egg_alt',
  'Bakery': 'bakery_dining',
  'Sweets': 'cake',
};

const categories = [
  { id: "1", name: "Spices", icon: CATEGORY_ICONS['Spices'], bgImage: "https://c4.wallpaperflare.com/wallpaper/441/38/477/pepper-carnation-spices-diversity-wallpaper-preview.jpg" },
  { id: "2", name: "Grains", icon: CATEGORY_ICONS['Grains'], bgImage: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTiLZuppvD3TlJTX9EXnxc7KKlo7OEiItM2mA&s" },
  { id: "3", name: "Pulses", icon: CATEGORY_ICONS['Pulses'], bgImage: "https://cdn.shopaccino.com/refresh/articles/dal-pulse-745535_l.jpg?v=531" },
  { id: "4", name: "Oil Seeds", icon: CATEGORY_ICONS['Oil Seeds'], bgImage: "https://c1.wallpaperflare.com/preview/901/583/705/oil-seed-grain-vegetarian.jpg" },
  { id: "5", name: "Snacks", icon: CATEGORY_ICONS['Snacks'], bgImage: "https://c4.wallpaperflare.com/wallpaper/837/898/423/food-fruit-healthy-acorn-wallpaper-preview.jpg" },
  { id: "7", name: "Vegetables", icon: CATEGORY_ICONS['Vegetables'], bgImage: "https://c4.wallpaperflare.com/wallpaper/694/699/579/food-vegetables-cucumber-carrot-wallpaper-preview.jpg" },
  { id: "8", name: "Fruits", icon: CATEGORY_ICONS['Fruits'], bgImage: "https://c4.wallpaperflare.com/wallpaper/437/455/804/food-fruit-strawberries-blood-orange-wallpaper-preview.jpg" },
  { id: "9", name: "Dairy", icon: CATEGORY_ICONS['Dairy'], bgImage: "https://cu-website-cms-prd.s3.us-east-1.amazonaws.com/large_How_Long_Does_Dairy_Stay_in_Your_System_c44b2d2c2b.jpg" },
  { id: "10", name: "Meat", icon: CATEGORY_ICONS['Meat'], bgImage: "https://c4.wallpaperflare.com/wallpaper/99/757/318/meat-pieces-greens-wallpaper-preview.jpg" },
  { id: "11", name: "Fish", icon: CATEGORY_ICONS['Fish'], bgImage: "https://c1.wallpaperflare.com/preview/267/404/900/fish-oven-baked-sea-bass-tasty.jpg" },
  { id: "13", name: "Bakery", icon: CATEGORY_ICONS['Bakery'], bgImage: "https://c4.wallpaperflare.com/wallpaper/681/930/507/bread-rye-bread-baked-goods-baguette-wallpaper-preview.jpg" },
  { id: "14", name: "Sweets", icon: CATEGORY_ICONS['Sweets'], bgImage: "https://c4.wallpaperflare.com/wallpaper/484/98/442/cake-sweets-food-wallpaper-preview.jpg" },
];

const CategoryGrid = () => {
  const navigate = useNavigate();

  const handleCategoryClick = (categoryName) => {
    navigate(`/products?category=${encodeURIComponent(categoryName.toLowerCase())}`);
  };

  return (
    <div className="container mx-auto px-2 sm:px-4 py-6 sm:py-8">
      <div className="flex flex-wrap justify-center gap-2 sm:gap-4">
        {categories.map((category) => (
          <div key={category.id} className="w-[31%] sm:w-[30%] min-w-[100px] sm:min-w-[120px] max-w-[160px]">
            <button
              onClick={() => handleCategoryClick(category.name)}
              className="group relative overflow-hidden rounded-lg h-16 sm:h-20 w-full lg:w-46 lg:h-14 transition-all duration-300 ease-in-out 
                hover:shadow-xl hover:-translate-y-1 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
            >
              {/* Background Image */}
              <div className="absolute inset-0">
                <img
                  src={category.bgImage}
                  alt={category.name}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-gray-900/90 via-gray-900/50 to-transparent"></div>
              </div>

              {/* Content */}
              <div className="relative z-10 h-full flex items-center justify-center text-white px-1 sm:px-2">
                <div className="flex flex-col items-center space-y-0.5 sm:space-y-1 text-center">
                  <span className="material-symbols-outlined text-base sm:text-xl transition-transform duration-300 
                    group-hover:scale-110 group-hover:text-yellow-300">
                    {category.icon}
                  </span>
                  <h3 className="text-[10px] sm:text-sm font-semibold tracking-wide truncate w-full 
                    transition-colors duration-300 group-hover:text-yellow-300">
                    {category.name}
                  </h3>
                </div>
              </div>

              {/* Hover effects remain the same */}
              <div className="absolute inset-0 bg-gray-900/20 opacity-0 group-hover:opacity-100 
                transition-opacity duration-300"></div>
              <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full 
                bg-gradient-to-r from-transparent via-white/10 to-transparent transition-transform 
                duration-500 ease-out pointer-events-none"></div>
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default CategoryGrid;