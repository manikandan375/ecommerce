import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { login, logout } from "../store/authSlice";

export default function Userprofile() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const [profileUser, setProfileUser] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editedUser, setEditedUser] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Handle authentication check in useEffect
    if (!user) {
      navigate("/", { replace: true });
      return;
    }

    const fetchUserProfile = async () => {
      if (!user?.email) {
        setLoading(false);
        return;
      }

      try {
        const response = await fetch(`http://localhost:5000/register-users?email=${user.email}`);
        if (!response.ok) {
          throw new Error("Failed to fetch user profile");
        }

        const users = await response.json();
        if (!users || users.length === 0) {
          throw new Error("User profile not found");
        }

        const userData = users[0];
        const { password, ...userDataWithoutPassword } = userData;

        setProfileUser(userDataWithoutPassword);
        setEditedUser(userDataWithoutPassword);
      } catch (error) {
        console.error("Error fetching user data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchUserProfile();
  }, [user, navigate]);

  const handleEditClick = () => {
    setIsEditing(true);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;

    if (name === "email" && value && !value.includes("@")) {
      return;
    }

    if (name === "mobileNumber" && value && !/^\d{0,10}$/.test(value)) {
      return;
    }

    setEditedUser((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSaveClick = async () => {
    try {
      if (!profileUser?.id) {
        throw new Error("User ID not found");
      }

      if (!editedUser.username || !editedUser.email || !editedUser.mobileNumber) {
        throw new Error("All fields are required");
      }

      if (!editedUser.email.includes("@")) {
        throw new Error("Please enter a valid email address");
      }

      if (!/^\d{10}$/.test(editedUser.mobileNumber)) {
        throw new Error("Please enter a valid 10-digit mobile number");
      }

      const updateData = {
        ...profileUser,
        username: editedUser.username,
        email: editedUser.email,
        mobileNumber: editedUser.mobileNumber,
        updatedAt: new Date().toLocaleString("en-US", {
          year: "numeric",
          month: "2-digit",
          day: "2-digit",
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: true,
        }),
      };

      const response = await fetch(`http://localhost:5000/register-users/${profileUser.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(updateData),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Failed to update profile: ${errorText}`);
      }

      const updatedUser = await response.json();
      const { password, ...updatedUserWithoutPassword } = updatedUser;

      setProfileUser(updatedUserWithoutPassword);
      setEditedUser(updatedUserWithoutPassword);
      setIsEditing(false);

      dispatch(login({ ...user, ...updatedUserWithoutPassword }));

      alert("Profile updated successfully!");
    } catch (error) {
      console.error("Error updating user data:", error);
      alert(error.message || "Failed to update profile. Please try again.");
    }
  };

  const handleLogout = () => {
    dispatch(logout());
    navigate("/", { replace: true });
  };

  // Remove direct navigation call and use conditional rendering
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <div className="text-gray-600 text-lg">Loading profile...</div>
      </div>
    );
  }

  if (!user) {
    return null; // Return null instead of navigating directly
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full bg-white rounded-lg shadow-lg p-6">
        {/* Profile Header */}
        <div className="flex flex-col items-center mb-6">
          <div className="w-24 h-24 bg-gray-200 rounded-full flex items-center justify-center mb-4">
            <span className="material-symbols-outlined text-5xl text-gray-600">
              account_circle
            </span>
          </div>
          <h2 className="text-2xl font-bold text-gray-800">User Profile</h2>
          <p className="text-sm text-gray-500 mt-1">
            Manage your personal information
          </p>
        </div>

        {/* Profile Form */}
        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Username
            </label>
            {isEditing ? (
              <input
                type="text"
                name="username"
                value={editedUser.username || ""}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
                placeholder="Enter your username"
              />
            ) : (
              <div className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-md text-gray-700">
                {profileUser?.username}
              </div>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Email Address
            </label>
            {isEditing ? (
              <input
                type="email"
                name="email"
                value={editedUser.email || ""}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
                placeholder="Enter your email"
              />
            ) : (
              <div className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-md text-gray-700">
                {profileUser?.email}
              </div>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Mobile Number
            </label>
            {isEditing ? (
              <input
                type="tel"
                name="mobileNumber"
                value={editedUser.mobileNumber || ""}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
                placeholder="Enter your mobile number"
              />
            ) : (
              <div className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-md text-gray-700">
                {profileUser?.mobileNumber}
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col space-y-4">
            <div className="flex justify-center">
              {isEditing ? (
                <div className="flex space-x-4">
                  <button
                    onClick={handleSaveClick}
                    className="bg-blue-600 text-white font-semibold py-2 px-6 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-all duration-200"
                  >
                    Save Changes
                  </button>
                  <button
                    onClick={() => {
                      setIsEditing(false);
                      setEditedUser(profileUser);
                    }}
                    className="bg-gray-200 text-gray-700 font-semibold py-2 px-6 rounded-md hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-400 focus:ring-offset-2 transition-all duration-200"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  onClick={handleEditClick}
                  className="bg-blue-600 text-white font-semibold py-2 px-6 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-all duration-200"
                >
                  Edit Profile
                </button>
              )}
            </div>
            
          </div>
        </div>
      </div>
    </div>
  );
}