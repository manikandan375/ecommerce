import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { login } from "../store/authSlice";
import axios from "axios";

export default function Userregister({ onClose, onLoginClick }) {
  const [mobileNumber, setMobileNumber] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [errors, setErrors] = useState({});
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const validate = () => {
    const newErrors = {};
    const mobileNumberPattern = /^[6-9]\d{9}$/;
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!mobileNumberPattern.test(mobileNumber)) {
      newErrors.mobileNumber = "Please enter a valid 10-digit mobile number starting with 6-9.";
    }
    if (!username) {
      newErrors.username = "Username is required.";
    }
    if (!emailPattern.test(email)) {
      newErrors.email = "Please enter a valid email address.";
    }

    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const newErrors = validate();
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    try {
      // Check if mobile number already exists
      const response = await axios.get(
        `http://localhost:5000/register-users?mobileNumber=${mobileNumber}`
      );
      if (response.data.length > 0) {
        setErrors({ mobileNumber: "Mobile number already registered." });
        return;
      }

      // Create new user
      const userData = {
        id: Date.now().toString(),
        mobileNumber,
        username,
        email,
        createdAt: new Date().toLocaleString(),
        isActive: true,
        role: "user",
      };

      // Save to db.json
      await axios.post("http://localhost:5000/register-users", userData);

      // Clear form and errors
      setErrors({});
      setMobileNumber("");
      setUsername("");
      setEmail("");
      
      // Close register modal and show login modal
      onClose();
      onLoginClick(); // This will open the login modal
      
    } catch (error) {
      console.error("Registration error:", error);
      setErrors({ submit: "Registration failed. Please try again." });
    }
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
      <div className="bg-white p-6 rounded-md shadow-md w-96 relative">
        <button
          className="absolute top-2 right-3 text-4xl text-gray-500 hover:text-red-500"
          onClick={onClose}
        >
          ×
        </button>
        <h2 className="text-xl font-bold mb-4 text-center">Sign Up</h2>
        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="block text-gray-700 mb-2">Mobile Number</label>
            <input
              type="text"
              value={mobileNumber}
              onChange={(e) => setMobileNumber(e.target.value)}
              className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
            {errors.mobileNumber && (
              <p className="text-red-500 text-sm mt-1">{errors.mobileNumber}</p>
            )}
          </div>
          <div className="mb-4">
            <label className="block text-gray-700 mb-2">Username</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
            {errors.username && (
              <p className="text-red-500 text-sm mt-1">{errors.username}</p>
            )}
          </div>
          <div className="mb-4">
            <label className="block text-gray-700 mb-2">Email Address</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
            {errors.email && (
              <p className="text-red-500 text-sm mt-1">{errors.email}</p>
            )}
          </div>
          {errors.submit && (
            <p className="text-red-500 text-sm mb-2 text-center">
              {errors.submit}
            </p>
          )}
          <button
            type="submit"
            className="w-full mt-2 bg-gradient-to-r from-blue-600 to-blue-400 text-center text-white font-semibold py-2 rounded-md hover:from-blue-400 hover:to-blue-600"
          >
            Sign Up
          </button>
        </form>

        <div className="flex items-center mb-4 mt-4">
          <hr className="h-0 border-b border-solid border-grey-500 grow" />
          <p className="mx-4 text-grey-600">or</p>
          <hr className="h-0 border-b border-solid border-grey-500 grow" />
        </div>

        <div className="mt-4 text-center flex justify-center items-center">
          <p className="mr-2">Already have an account?</p>
          <button
            className="text-blue-500 hover:underline"
            onClick={onLoginClick}
          >
            Sign In
          </button>
        </div>
      </div>
    </div>
  );
}