import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  UserRound,
  MapPin,
  Mail,
  Phone,
  Pencil,
  LoaderCircle,
  Save,
  X,
} from "lucide-react";

import api from "../../services/api";

function CustomerProfilePage() {
  const [profile, setProfile] = useState(null);
  const [form, setForm] = useState({
    name: "",
    phone: "",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchProfile = async () => {
    try {
      setLoading(true);

      const response = await api.get("/users/profile");

      const user = response.data.data;

      setProfile(user);
      setForm({
        name: user.name || "",
        phone: user.phone || "",
      });
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load profile."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const response = await api.patch("/users/profile", form);

      const updatedUser = response.data.data;

      setProfile(updatedUser);
      setForm({
        name: updatedUser.name,
        phone: updatedUser.phone || "",
      });

      setEditing(false);
      setSuccess("Profile updated successfully.");
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to update profile."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex justify-center items-center">
        <LoaderCircle
          size={35}
          className="animate-spin text-tiffin-primary"
        />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen flex justify-center items-center text-red-600">
        {error || "Profile not found."}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-tiffin-background py-12 px-4">
      <div className="max-w-4xl mx-auto">

        <div className="mb-8">
          <h1 className="text-3xl font-bold text-tiffin-secondary">
            My Profile
          </h1>
          <p className="text-gray-500 mt-2">
            Manage your Apna Tiffin account.
          </p>
        </div>

        {error && (
          <div className="bg-red-50 text-red-700 p-4 rounded-xl mb-5">
            {error}
          </div>
        )}

        {success && (
          <div className="bg-green-50 text-green-700 p-4 rounded-xl mb-5">
            {success}
          </div>
        )}

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">

          <div className="bg-tiffin-secondary p-8 text-white flex items-center gap-5">

            <div className="w-20 h-20 rounded-full bg-white/15 flex items-center justify-center">
              <UserRound size={38} />
            </div>

            <div>
              <h2 className="text-2xl font-bold">
                {profile.name}
              </h2>
              <p className="text-white/70 capitalize">
                {profile.role} Account
              </p>
            </div>

          </div>

          <div className="p-8">

            <div className="flex justify-between items-center mb-7">

              <h3 className="text-xl font-bold text-tiffin-secondary">
                Personal Information
              </h3>

              {!editing && (
                <button
                  onClick={() => setEditing(true)}
                  className="flex items-center gap-2 text-tiffin-primary font-semibold"
                >
                  <Pencil size={17} />
                  Edit Profile
                </button>
              )}

            </div>

            {editing ? (
              <form onSubmit={handleSubmit} className="space-y-5">

                <div>
                  <label className="block text-sm font-semibold mb-2">
                    Full Name
                  </label>

                  <input
                    type="text"
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    required
                    minLength={2}
                    maxLength={50}
                    className="w-full border rounded-xl px-4 py-3 outline-none focus:border-tiffin-primary"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold mb-2">
                    Phone Number
                  </label>

                  <input
                    type="tel"
                    name="phone"
                    value={form.phone}
                    onChange={handleChange}
                    placeholder="Enter phone number"
                    className="w-full border rounded-xl px-4 py-3 outline-none focus:border-tiffin-primary"
                  />
                </div>

                <div className="flex flex-wrap gap-3">

                  <button
                    type="submit"
                    disabled={saving}
                    className="flex items-center gap-2 bg-tiffin-primary text-white px-6 py-3 rounded-xl font-semibold disabled:opacity-60"
                  >
                    {saving ? (
                      <LoaderCircle size={18} className="animate-spin" />
                    ) : (
                      <Save size={18} />
                    )}
                    {saving ? "Saving..." : "Save Changes"}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setEditing(false);
                      setForm({
                        name: profile.name,
                        phone: profile.phone || "",
                      });
                    }}
                    className="flex items-center gap-2 border px-6 py-3 rounded-xl"
                  >
                    <X size={18} />
                    Cancel
                  </button>

                </div>

              </form>
            ) : (
              <div className="space-y-6">

                <div className="flex items-center gap-4">
                  <UserRound className="text-tiffin-primary" />
                  <div>
                    <p className="text-sm text-gray-500">Full Name</p>
                    <p className="font-semibold text-tiffin-secondary">
                      {profile.name}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <Mail className="text-tiffin-primary" />
                  <div>
                    <p className="text-sm text-gray-500">Email Address</p>
                    <p className="font-semibold text-tiffin-secondary">
                      {profile.email || "Not provided"}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <Phone className="text-tiffin-primary" />
                  <div>
                    <p className="text-sm text-gray-500">Phone Number</p>
                    <p className="font-semibold text-tiffin-secondary">
                      {profile.phone || "Not provided"}
                    </p>
                  </div>
                </div>

              </div>
            )}

          </div>
        </div>

        <div className="mt-6 bg-white rounded-2xl border border-gray-100 p-7">

          <div className="flex items-center gap-3 mb-3">
            <MapPin className="text-tiffin-primary" size={23} />

            <h3 className="text-xl font-bold text-tiffin-secondary">
              Delivery Addresses
            </h3>
          </div>

          <p className="text-gray-500 mb-5">
            Manage your home, work and other delivery addresses.
          </p>

          <Link
            to="/profile/addresses"
            className="inline-flex bg-tiffin-primary text-white px-6 py-3 rounded-xl font-semibold hover:bg-tiffin-secondary"
          >
            Manage Addresses
          </Link>

        </div>

      </div>
    </div>
  );
}

export default CustomerProfilePage;