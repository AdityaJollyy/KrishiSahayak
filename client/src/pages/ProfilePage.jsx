/**
 * IMPORTANT: This file needs to be manually restored or created.
 * 
 * The original ProfilePage.jsx was 1232 lines with business hours and farm images.
 * A simplified version should be created that includes:
 * 
 * 1. General user information (name, email, phone, address)
 * 2. Farmer profile information (farm name, description, farming practices, established year, social media)
 * 3. Location detection functionality
 * 
 * WITHOUT:
 * - Business hours UI
 * - Farm images upload
 * - UploadProgress components
 * 
 * See ProfilePage_CLEANUP_GUIDE.md for detailed instructions.
 * Or create a new file based on the patterns in AddProductPage.jsx
 */

import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";

const ProfilePage = () => {
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);

  useEffect(() => {
    if (!user) {
      navigate("/login");
    }
  }, [user, navigate]);

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-6 text-gray-800">My Profile</h1>
        <div className="bg-white rounded-lg shadow-md p-6">
          <p className="text-gray-600">
            Profile page is under construction.
          </p>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
