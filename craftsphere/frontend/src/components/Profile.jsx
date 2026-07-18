import React, { useState, useRef, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import {
  Camera,
  User,
  Phone,
  MapPin,
  Mail,
  AlertCircle,
  CheckCircle,
} from "lucide-react";
import api from "../services/api";

const Profile = () => {
  const { user, setUser } = useAuth();
  const [formData, setFormData] = useState({
    full_name: "",
    phone: "",
    address: "",
  });
  const [profilePicture, setProfilePicture] = useState(null);
  const [preview, setPreview] = useState("");
  const [status, setStatus] = useState({
    loading: false,
    success: false,
    error: "",
  });
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (user) {
      setFormData({
        full_name: user.full_name || "",
        phone: user.phone || "",
        address: user.address || "",
      });
      if (user.profile_picture) {
        setPreview(`http://localhost:8000/storage/${user.profile_picture}`);
      }
    }
  }, [user]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleImageClick = () => {
    fileInputRef.current.click();
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setProfilePicture(file);
      setPreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus({ loading: true, success: false, error: "" });

    const data = new FormData();
    data.append("full_name", formData.full_name);
    if (formData.phone) data.append("phone", formData.phone);
    if (formData.address) data.append("address", formData.address);
    if (profilePicture) data.append("profile_picture", profilePicture);

    try {
      // Use POST method since FormData handles files better with POST in Laravel
      const response = await api.post("/user/profile", data, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      if (response.data.success) {
        setStatus({ loading: false, success: true, error: "" });
        setUser(response.data.data); // Update global context
        localStorage.setItem(
          "craftsphere_user",
          JSON.stringify(response.data.data),
        ); // Persist update
        setTimeout(
          () => setStatus((prev) => ({ ...prev, success: false })),
          3000,
        );
      }
    } catch (err) {
      setStatus({
        loading: false,
        success: false,
        error: err.response?.data?.message || "Failed to update profile.",
      });
    }
  };

  if (!user)
    return <div className="min-h-screen pt-24 text-center">Loading...</div>;

  return (
    <div className="min-h-screen bg-background pt-24 pb-16">
      <div className="max-w-3xl mx-auto px-4">
        <div className="bg-surface bg-opacity-30 p-8 rounded-3xl border border-surface shadow-sm">
          <h2 className="text-3xl font-serif font-bold text-primary mb-8">
            My Profile
          </h2>

          <form onSubmit={handleSubmit} className="space-y-8">
            {/* Profile Picture Section */}
            <div className="flex flex-col items-center sm:flex-row sm:items-start space-y-4 sm:space-y-0 sm:space-x-8">
              <div
                className="relative group cursor-pointer"
                onClick={handleImageClick}
              >
                <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-background shadow-md bg-surface flex items-center justify-center">
                  {preview ? (
                    <img
                      src={preview}
                      alt="Profile Preview"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <User size={48} className="text-secondary" />
                  )}
                </div>
                <div className="absolute inset-0 bg-text bg-opacity-40 rounded-full flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <Camera className="text-background mb-1" size={24} />
                  <span className="text-background text-xs font-bold">
                    Change
                  </span>
                </div>
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleImageChange}
                  accept="image/*"
                  className="hidden"
                />
              </div>

              <div className="flex-1 text-center sm:text-left pt-4">
                <h3 className="text-xl font-bold text-text">
                  {user.full_name}
                </h3>
                <p className="text-secondary text-sm mb-2">{user.email}</p>
                <span className="inline-block px-3 py-1 bg-primary bg-opacity-10 text-primary text-xs font-bold uppercase tracking-wider rounded-full">
                  {user.role}
                </span>
              </div>
            </div>

            {/* Status Messages */}
            {status.error && (
              <div className="bg-error bg-opacity-10 text-error px-4 py-3 rounded-xl flex items-center space-x-2 text-sm">
                <AlertCircle size={16} />
                <span>{status.error}</span>
              </div>
            )}
            {status.success && (
              <div className="bg-primary bg-opacity-10 text-primary px-4 py-3 rounded-xl flex items-center space-x-2 text-sm">
                <CheckCircle size={16} />
                <span>Profile updated successfully!</span>
              </div>
            )}

            {/* Form Fields */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-xs font-bold text-secondary uppercase tracking-wider mb-2 flex items-center">
                  <User size={14} className="mr-1" /> Full Name
                </label>
                <input
                  type="text"
                  name="full_name"
                  value={formData.full_name}
                  onChange={handleChange}
                  required
                  className="w-full bg-background border border-surface rounded-xl px-4 py-3 text-text focus:outline-none focus:border-primary transition"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-secondary uppercase tracking-wider mb-2 flex items-center">
                  <Mail size={14} className="mr-1" /> Email Address (Read-only)
                </label>
                <input
                  type="email"
                  value={user.email}
                  disabled
                  className="w-full bg-background border border-surface rounded-xl px-4 py-3 text-secondary opacity-70 cursor-not-allowed"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-bold text-secondary uppercase tracking-wider mb-2 flex items-center">
                  <Phone size={14} className="mr-1" /> Phone Number
                </label>
                <input
                  type="text"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="+94 77 123 4567"
                  className="w-full bg-background border border-surface rounded-xl px-4 py-3 text-text focus:outline-none focus:border-primary transition"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-bold text-secondary uppercase tracking-wider mb-2 flex items-center">
                  <MapPin size={14} className="mr-1" /> Shipping/Billing Address
                </label>
                <textarea
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  rows="3"
                  placeholder="Enter your full address"
                  className="w-full bg-background border border-surface rounded-xl px-4 py-3 text-text focus:outline-none focus:border-primary transition resize-none"
                ></textarea>
              </div>
            </div>

            <div className="pt-4 flex justify-end">
              <button
                type="submit"
                disabled={status.loading}
                className="bg-primary hover:bg-opacity-95 text-background font-bold tracking-wide px-8 py-3 rounded-xl transition shadow-md hover:shadow-lg disabled:opacity-50"
              >
                {status.loading ? "Saving Changes..." : "Save Changes"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Profile;
