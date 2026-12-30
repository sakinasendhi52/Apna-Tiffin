import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  MapPin,
  Plus,
  ArrowLeft,
  LoaderCircle,
  Save,
  X,
} from "lucide-react";

import api from "../../services/api";
import AddressCard from "../../components/customer/AddressCard";

const initialForm = {
  fullName: "",
  phone: "",
  houseNumber: "",
  street: "",
  locality: "",
  landmark: "",
  city: "",
  state: "",
  pincode: "",
  addressType: "home",
  isDefault: false,
};

function ManageAddressesPage() {
  const [addresses, setAddresses] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [showForm, setShowForm] = useState(false);

  // Fetch saved addresses
  const fetchAddresses = async () => {
    try {
      setError("");

      const response = await api.get("/users/addresses");

      setAddresses(response.data.data || []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load addresses."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAddresses();
  }, []);

  // Handle form input
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  // Open add form
  const handleAdd = () => {
    setEditingId(null);
    setForm(initialForm);
    setError("");
    setMessage("");
    setShowForm(true);
  };

  // Open edit form
  const handleEdit = (address) => {
    setEditingId(address._id);

    setForm({
      fullName: address.fullName || "",
      phone: address.phone || "",
      houseNumber: address.houseNumber || "",
      street: address.street || "",
      locality: address.locality || "",
      landmark: address.landmark || "",
      city: address.city || "",
      state: address.state || "",
      pincode: address.pincode || "",
      addressType: address.addressType || "home",
      isDefault: address.isDefault || false,
    });

    setError("");
    setMessage("");
    setShowForm(true);
  };

  // Save address
  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setMessage("");

    if (!/^[0-9]{10}$/.test(form.phone)) {
      setError("Enter a valid 10-digit phone number.");
      return;
    }

    if (!/^[0-9]{6}$/.test(form.pincode)) {
      setError("Enter a valid 6-digit PIN code.");
      return;
    }

    try {
      setSaving(true);

      if (editingId) {
        await api.patch(`/users/addresses/${editingId}`, form);
        setMessage("Address updated successfully.");
      } else {
        await api.post("/users/addresses", form);
        setMessage("Address added successfully.");
      }

      setForm(initialForm);
      setEditingId(null);
      setShowForm(false);

      await fetchAddresses();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to save address."
      );
    } finally {
      setSaving(false);
    }
  };

  // Set default address
  const handleSetDefault = async (addressId) => {
    try {
      setError("");
      await api.patch(`/users/addresses/${addressId}/default`);

      setMessage("Default address updated successfully.");
      await fetchAddresses();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to update default address."
      );
    }
  };

  // Delete address
  const handleDelete = async (addressId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this address?"
    );

    if (!confirmed) return;

    try {
      setError("");
      await api.delete(`/users/addresses/${addressId}`);

      setMessage("Address deleted successfully.");
      await fetchAddresses();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to delete address."
      );
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <LoaderCircle
          size={35}
          className="animate-spin text-tiffin-primary"
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-tiffin-background px-4 py-12">
      <div className="mx-auto max-w-5xl">

        {/* Heading */}
        <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <Link
              to="/profile"
              className="mb-4 inline-flex items-center gap-2 text-sm font-semibold text-tiffin-primary hover:text-tiffin-orange"
            >
              <ArrowLeft size={17} />
              Back to Profile
            </Link>

            <h1 className="text-3xl font-bold text-tiffin-secondary">
              Manage Addresses
            </h1>

            <p className="mt-2 text-gray-600">
              Manage your saved delivery addresses.
            </p>
          </div>

          {!showForm && (
            <button
              onClick={handleAdd}
              className="flex items-center justify-center gap-2 rounded-xl bg-tiffin-primary px-5 py-3 font-semibold text-white hover:bg-tiffin-secondary"
            >
              <Plus size={19} />
              Add New Address
            </button>
          )}
        </div>

        {/* Messages */}
        {error && (
          <div className="mb-5 rounded-xl bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {message && (
          <div className="mb-5 rounded-xl bg-green-50 p-4 text-sm text-green-700">
            {message}
          </div>
        )}

        {/* Address Form */}
        {showForm && (
          <div className="mb-8 rounded-2xl bg-white p-6 shadow-sm">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-xl font-bold text-tiffin-secondary">
                {editingId ? "Edit Address" : "Add New Address"}
              </h2>

              <button
                onClick={() => {
                  setShowForm(false);
                  setEditingId(null);
                  setForm(initialForm);
                  setError("");
                }}
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
                type="button"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="grid gap-5 sm:grid-cols-2">

                {[
                  ["fullName", "Full Name"],
                  ["phone", "10-digit Phone Number"],
                  ["houseNumber", "House / Flat Number"],
                  ["street", "Street / Building"],
                  ["locality", "Area / Locality"],
                  ["landmark", "Landmark (Optional)"],
                  ["city", "City"],
                  ["state", "State"],
                  ["pincode", "6-digit PIN Code"],
                ].map(([field, label]) => (
                  <div key={field}>
                    <label className="mb-2 block text-sm font-semibold text-tiffin-secondary">
                      {label}
                    </label>

                    <input
                      type="text"
                      name={field}
                      value={form[field]}
                      onChange={handleChange}
                      required={!["landmark"].includes(field)}
                      maxLength={
                        field === "phone" ? 10 :
                        field === "pincode" ? 6 :
                        undefined
                      }
                      className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-tiffin-primary"
                      placeholder={`Enter ${label.toLowerCase()}`}
                    />
                  </div>
                ))}

                {/* Address Type */}
                <div>
                  <label className="mb-2 block text-sm font-semibold text-tiffin-secondary">
                    Address Type
                  </label>

                  <select
                    name="addressType"
                    value={form.addressType}
                    onChange={handleChange}
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-tiffin-primary"
                  >
                    <option value="home">Home</option>
                    <option value="work">Work</option>
                    <option value="other">Other</option>
                  </select>
                </div>

              </div>

              {/* Default Address */}
              <label className="mt-6 flex cursor-pointer items-center gap-3 text-sm text-gray-700">
                <input
                  type="checkbox"
                  name="isDefault"
                  checked={form.isDefault}
                  onChange={handleChange}
                  className="h-4 w-4 accent-[#8E0D3C]"
                />
                Set as my default delivery address
              </label>

              <button
                type="submit"
                disabled={saving}
                className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-tiffin-primary px-6 py-3 font-semibold text-white hover:bg-tiffin-secondary disabled:opacity-60 sm:w-auto"
              >
                {saving ? (
                  <>
                    <LoaderCircle size={18} className="animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save size={18} />
                    {editingId ? "Update Address" : "Save Address"}
                  </>
                )}
              </button>
            </form>
          </div>
        )}

        {/* Saved Addresses */}
        {!showForm && (
          <>
            {addresses.length === 0 ? (
              <div className="rounded-2xl bg-white px-6 py-16 text-center shadow-sm">
                <MapPin
                  size={45}
                  className="mx-auto mb-4 text-tiffin-primary"
                />

                <h2 className="text-xl font-bold text-tiffin-secondary">
                  No addresses saved yet
                </h2>

                <p className="mt-2 text-gray-500">
                  Add an address to make ordering easier.
                </p>

                <button
                  onClick={handleAdd}
                  className="mt-6 rounded-xl bg-tiffin-primary px-6 py-3 font-semibold text-white hover:bg-tiffin-secondary"
                >
                  Add Your First Address
                </button>
              </div>
            ) : (
              <div className="grid gap-5 md:grid-cols-2">
                {addresses.map((address) => (
                  <AddressCard
                    key={address._id}
                    address={address}
                    onEdit={handleEdit}
                    onDelete={handleDelete}
                    onSetDefault={handleSetDefault}
                  />
                ))}
              </div>
            )}
          </>
        )}

      </div>
    </div>
  );
}

export default ManageAddressesPage;