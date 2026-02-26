import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { login } from "../store/authSlice";
import axios from "axios";

const Userlogin = ({ onClose, onRegisterClick, onLoginSuccess, redirectAfterLogin = true }) => {
  const [mobileNumber, setMobileNumber] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const handleLoginSuccess = () => {
    if (onLoginSuccess) {
      onLoginSuccess();
    }
    navigate('/', { replace: true });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const mobileNumberPattern = /^[6-9]\d{9}$/;
    if (!mobileNumberPattern.test(mobileNumber)) {
      setError("Please enter a valid 10-digit mobile number.");
      return;
    }

    try {
      // Fetch registered users
      const userResponse = await axios.get("http://localhost:5000/register-users");
      const users = userResponse.data;
      const user = users.find((u) => u.mobileNumber === mobileNumber);

      if (!user) {
        setError("Mobile number not found. Please register first.");
        return;
      }

      // Fetch existing login records
      const loginResponse = await axios.get(
        `http://localhost:5000/login-users?userId=${user.id}`
      );
      const existingLogin = loginResponse.data[0]; // Get the first matching record

      const currentTime = new Date().toLocaleString();

      if (existingLogin) {
        // Update existing login record with new login time
        await axios.patch(`http://localhost:5000/login-users/${existingLogin.id}`, {
          loginTime: currentTime,
        });
      } else {
        // Create new login record for first-time login
        const loginData = {
          id: Date.now().toString(),
          userId: user.id,
          mobileNumber: user.mobileNumber,
          username: user.username,
          loginTime: currentTime,
        };
        await axios.post("http://localhost:5000/login-users", loginData);
      }

      // Update Redux store
      dispatch(login({ ...user, lastLoginTime: currentTime }));
      setError("");
      setMobileNumber("");
      onClose(true);
      handleLoginSuccess();
    } catch (error) {
      console.error("Login error:", error);
      setError("An error occurred. Please try again.");
    }
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
      <div className="bg-white p-6 rounded-md shadow-md w-96 relative">
        <button
          className="absolute top-2 right-4 text-4xl text-gray-500 hover:text-red-600"
          onClick={() => onClose()}
        >
          ×
        </button>
        <h2 className="text-xl font-bold mb-4 text-center">Sign In</h2>
        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="block text-gray-700 mb-2">Mobile Number</label>
            <input
              type="text"
              value={mobileNumber}
              onChange={(e) => setMobileNumber(e.target.value)}
              className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
            {error && <p className="text-red-500 text-sm mt-1 mb-1">{error}</p>}
          </div>
          <button
            type="submit"
            className="w-full mt-4 bg-gradient-to-r from-blue-600 to-blue-400 text-center text-white font-semibold py-2 rounded-md hover:from-blue-400 hover:to-blue-600"
          >
            Sign In
          </button>
        </form>

        <div className="flex items-center mb-4 mt-4">
          <hr className="h-0 border-b border-solid border-grey-500 grow" />
          <p className="mx-4 text-grey-600">or</p>
          <hr className="h-0 border-b border-solid border-grey-500 grow" />
        </div>

        <div className="mt-4 text-center flex justify-center items-center">
          <p className="mr-2">Not yet Registered?</p>
          <button
            className="text-blue-500 hover:underline"
            onClick={onRegisterClick}  // This prop will be used to switch to register
          >
            Sign Up
          </button>
        </div>
      </div>
    </div>
  );
};

export default Userlogin;