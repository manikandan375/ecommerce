import React, { useState } from "react";
import axios from "axios";
import Loading from '../Components/Loading';
import { useSelector } from "react-redux";

const Usercontact = () => {
  const { user } = useSelector((state) => state.auth);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({ ContactType: "Suggestion", Comment: "" });
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);

  const validateForm = () => {
    const newErrors = {};
    if (!formData.Comment.trim()) newErrors.Comment = "Comment cannot be empty";
    return newErrors;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const formErrors = validateForm();
    if (Object.keys(formErrors).length > 0) {
      setErrors(formErrors);
      return;
    }

    try {
      setLoading(true);
      const contactData = {
        id: Date.now(),
        username: user ? user.username : "Guest",
        mobileNumber: user ? user.phone : "N/A",
        ...formData,
        timestamp: new Date().toLocaleString('en-US', { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: true })
      };
      const response = await axios.post("http://localhost:5000/contacts", contactData);
      if (response.status === 201 || response.status === 200) {
        setSubmitted(true);
        setErrors({});
        setFormData({ ContactType: "Suggestion", Comment: "" });
      }
    } catch (error) {
      console.error("Error submitting contact form:", error);
      setErrors({ submit: "Failed to submit. Please try again." });
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <Loading />;
  
  return (
    <div className="bg-gray-100 py-8">
      <div className="container bg-gray-100 mx-auto">
        <div className="w-full max-w-4xl mx-auto bg-white rounded-3xl shadow-lg overflow-hidden">
          <div className="px-6 py-8">
            <h3 className="text-center text-2xl font-semibold text-gray-800 mb-6">
              Contact Us
            </h3>

            {submitted ? (
              <div className="text-center text-green-600 text-xl font-semibold">
                Successfully submitted!
              </div>
            ) : (
              <form onSubmit={handleSubmit}>
                <div className="mb-6">
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Contact Type *
                  </label>
                  <select
                    name="ContactType"
                    value={formData.ContactType}
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="Suggestion">Suggestion</option>
                    <option value="Feedback">Feedback</option>
                    <option value="Complaint">Complaint</option>
                  </select>
                </div>

                <div className="mb-6">
                  <label
                    htmlFor="Feedbacklbl"
                    className="block text-sm font-semibold text-gray-700 mb-2"
                  >
                    Comment *
                  </label>
                  <textarea
                    name="Comment"
                    value={formData.Comment}
                    onChange={handleChange}
                    rows="5"
                    placeholder="Enter your comment here"
                    className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                      errors.Comment ? 'border-red-500' : 'border-gray-300'
                    }`}
                  ></textarea>
                  {errors.Comment && (
                    <p className="text-red-500 text-sm mt-1">{errors.Comment}</p>
                  )}
                </div>

                {errors.submit && (
                  <p className="text-red-500 text-sm mb-4 text-center">{errors.submit}</p>
                )}

                <div className="text-center">
                  <button
                    type="submit"
                    className="bg-green-600 font-semibold text-white px-6 py-2 rounded-md hover:bg-green-500 focus:outline-none focus:ring-2 focus:ring-green-500"
                  >
                    Submit
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Usercontact;