import React, { Suspense } from "react";
import { Routes, Route } from "react-router-dom";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import Userheader from "./Components/Userheader";
import Contact from "./Pages/Usercontact";
import Userfooter from "./Components/Userfooter";
import LocationProducts from "./Pages/LocationProducts";
import Products from "./Pages/UserProductsCategory";
import SearchResult from './Pages/SearchResut';

const Home = React.lazy(() => import('./Pages/Userhome'));
const Cart = React.lazy(() => import('./Pages/UserCart'));
const ProductDetails = React.lazy(() => import("./Pages/UserProductDetails"));
const UserOrders = React.lazy(() => import('./Pages/Userorders'));
const Useraddress = React.lazy(() => import('./Pages/Useraddress'));
const Login = React.lazy(() => import('./Components/Userlogin'));
const Profile =React.lazy(()=> import('./Pages/Userprofile'))


export default function Mainroute() {
  return (
    <div className="flex flex-col min-h-screen">
      <Userheader />
      <main className="flex-grow">
        <Suspense fallback={<div>Loading...</div>}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/products" element={<Products />} />
            <Route path="/products/:id" element={<ProductDetails />} />
            <Route path="/orders" element={<UserOrders />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/cart" element={<Cart />} />
            <Route path="/search" element={<Products />} />
            <Route path="/location-products" element={<LocationProducts />} />
            <Route path="/delivery-address" element={<Useraddress />} /> 
            <Route path="/profile" element={<Profile/>} />
            <Route path="/search-result" element={<SearchResult />} />
            <Route path="/login" element={<Login />} />
          </Routes>
        </Suspense>
      </main>
      <Userfooter />
    </div>
  );
}
