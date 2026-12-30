import { useEffect, useState } from "react";
import { User, Mail, Phone, MapPin, Save, LoaderCircle } from "lucide-react";
import { Link } from "react-router-dom";
import api from "../../services/api";

function CustomerProfilePage() {
  const [profile, setProfile] = useState({
    name: "",
    email: "",
    phone: "",
    role: "",
  });

  const [name, setName] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  // Fetch customer profile
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await api.get("/users/profile");
        const user = response.data.data;

        setProfile(user);
        setName(user.name || "");
      } catch (err) {
        setError(
          err.response?.data?.message || "Unable to load your profile."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  // Update customer name
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    if (name.trim().length < 2) {
      setError("Name must contain at least 2 characters.");
      return;
    }

    try {
      setSaving(true);

      const response = await api.patch("/users/profile", {
        name: name.trim(),
      });

      const updatedUser = response.data.data;

      setProfile((previous) => ({
        ...previous,
        ...updatedUser,
      }));

      setName(updatedUser.name);
      setMessage("Your profile has been updated successfully.");
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to update your profile."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <LoaderCircle className="animate-spin text-tiffin-primary" size={35} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-tiffin-background px-4 py-12">
      <div className="mx-auto max-w-4xl">

        {/* Page Heading */}
        <div className="mb-8">
          <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-tiffin-primary">
            My Account
          </p>

          <h1 className="text-3xl font-bold text-tiffin-secondary md:text-4xl">
            My Profile
          </h1>

          <p className="mt-2 text-gray-600">
            Manage your personal information and delivery addresses.
          </p>
        </div>

        <div className="grid gap-7 md:grid-cols-3">

          {/* Profile Information */}
          <div className="rounded-2xl bg-white p-6 shadow-sm md:col-span-2">

            <div className="mb-7 flex items-center gap-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-rose-100 text-tiffin-primary">
                <User size={32} />
              </div>

              <div>
                <h2 className="text-xl font-bold text-tiffin-secondary">
                  Personal Information
                </h2>

                <p className="text-sm text-gray-500">
                  Update your account details.
                </p>
              </div>
            </div>

            {error && (
              <div className="mb-5 rounded-lg bg-red-50 p-3 text-sm text-red-700">
                {error}
              </div>
            )}

            {message && (
              <div className="mb-5 rounded-lg bg-green-50 p-3 text-sm text-green-700">
                {message}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">

              {/* Name */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-tiffin-secondary">
                  Full Name
                </label>

                <div className="relative">
                  <User
                    size={18}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                  />

                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full rounded-xl border border-gray-200 py-3 pl-10 pr-4 outline-none focus:border-tiffin-primary"
                    placeholder="Enter your full name"
                    required
                    minLength={2}
                    maxLength={50}
                  />
                </div>
              </div>

              {/* Email */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-tiffin-secondary">
                  Email Address
                </label>

                <div className="relative">
                  <Mail
                    size={18}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                  />

                  <input
                    type="email"
                    value={profile.email || ""}
                    readOnly
                    className="w-full cursor-not-allowed rounded-xl border border-gray-200 bg-gray-50 py-3 pl-10 pr-4 text-gray-500"
                  />
                </div>

                <p className="mt-1 text-xs text-gray-500">
                  Email changes require verification.
                </p>
              </div>

              {/* Phone */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-tiffin-secondary">
                  Phone Number
                </label>

                <div className="relative">
                  <Phone
                    size={18}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                  />

                  <input
                    type="tel"
                    value={profile.phone || ""}
                    readOnly
                    className="w-full cursor-not-allowed rounded-xl border border-gray-200 bg-gray-50 py-3 pl-10 pr-4 text-gray-500"
                  />
                </div>

                <p className="mt-1 text-xs text-gray-500">
                  Phone number changes require OTP verification.
                </p>
              </div>

              <button
                type="submit"
                disabled={saving}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-tiffin-primary px-6 py-3 font-semibold text-white hover:bg-tiffin-secondary disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
              >
                {saving ? (
                  <>
                    <LoaderCircle size={18} className="animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save size={18} />
                    Save Changes
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Address Management */}
          <div className="h-fit rounded-2xl bg-white p-6 shadow-sm">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-rose-100 text-tiffin-primary">
              <MapPin size={24} />
            </div>

            <h2 className="text-lg font-bold text-tiffin-secondary">
              My Addresses
            </h2>

            <p className="mt-2 text-sm leading-6 text-gray-500">
              Add and manage multiple delivery addresses for your tiffin orders.
            </p>

            <Link
              to="/profile/addresses"
              className="mt-6 block rounded-xl border border-tiffin-primary px-4 py-3 text-center font-semibold text-tiffin-primary hover:bg-tiffin-primary hover:text-white"
            >
              Manage Addresses
            </Link>
          </div>

        </div>
      </div>
    </div>
  );
}

export default CustomerProfilePage;