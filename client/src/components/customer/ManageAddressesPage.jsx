import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  Plus,
  MapPin,
  X,
  LoaderCircle,
  AlertCircle,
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
  const [showForm, setShowForm] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Get saved addresses
  const fetchAddresses = async () => {
    try {
      setLoading(true);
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

  // Handle input changes
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  // Open add form
  const handleAdd = () => {
    setForm(initialForm);
    setEditingId(null);
    setShowForm(true);
    setError("");
    setSuccess("");
  };

  // Open edit form
  const handleEdit = (address) => {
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

    setEditingId(address._id);
    setShowForm(true);
    setError("");
    setSuccess("");
  };

  // Save address
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const payload = {
        ...form,
        isDefault: Boolean(form.isDefault),
      };

      if (editingId) {
        await api.patch(
          `/users/addresses/${editingId}`,
          payload
        );

        setSuccess("Address updated successfully.");
      } else {
        await api.post("/users/addresses", payload);

        setSuccess("Address added successfully.");
      }

      setShowForm(false);
      setForm(initialForm);
      setEditingId(null);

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
      setSuccess("");

      await api.patch(
        `/users/addresses/${addressId}/default`
      );

      setSuccess("Default address updated successfully.");

      await fetchAddresses();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to update default address."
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
      setSuccess("");

      await api.delete(`/users/addresses/${addressId}`);

      setSuccess("Address deleted successfully.");

      await fetchAddresses();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to delete address."
      );
    }
  };

  return (
    <div className="min-h-screen bg-tiffin-background py-10 px-4 sm:px-6">
      <div className="max-w-6xl mx-auto">

        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">

          <div>
            <Link
              to="/profile"
              className="inline-flex items-center gap-2 text-sm text-tiffin-primary font-medium mb-4 hover:underline"
            >
              <ArrowLeft size={17} />
              Back to Profile
            </Link>

            <h1 className="text-3xl font-bold text-tiffin-secondary">
              Manage Addresses
            </h1>

            <p className="text-gray-500 mt-2">
              Save and manage your food delivery addresses.
            </p>
          </div>

          <button
            onClick={handleAdd}
            className="flex items-center gap-2 bg-tiffin-primary text-white px-5 py-3 rounded-xl font-semibold hover:bg-tiffin-secondary"
          >
            <Plus size={19} />
            Add New Address
          </button>

        </div>

        {/* Notifications */}
        {error && (
          <div className="mb-5 p-4 bg-red-50 text-red-700 rounded-xl flex items-center gap-2">
            <AlertCircle size={19} />
            {error}
          </div>
        )}

        {success && (
          <div className="mb-5 p-4 bg-green-50 text-green-700 rounded-xl">
            {success}
          </div>
        )}

        {/* Address Form */}
        {showForm && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-8">

            <div className="flex justify-between items-center mb-6">

              <h2 className="text-xl font-bold text-tiffin-secondary">
                {editingId ? "Edit Address" : "Add New Address"}
              </h2>

              <button
                onClick={() => {
                  setShowForm(false);
                  setEditingId(null);
                  setForm(initialForm);
                }}
                className="p-2 hover:bg-gray-100 rounded-lg"
                aria-label="Close form"
              >
                <X size={20} />
              </button>

            </div>

            <form onSubmit={handleSubmit}>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

                {[
                  {
                    name: "fullName",
                    label: "Full Name",
                    required: true,
                  },
                  {
                    name: "phone",
                    label: "Phone Number",
                    required: true,
                  },
                  {
                    name: "houseNumber",
                    label: "House / Flat Number",
                    required: true,
                  },
                  {
                    name: "street",
                    label: "Street",
                  },
                  {
                    name: "locality",
                    label: "Locality / Area",
                    required: true,
                  },
                  {
                    name: "landmark",
                    label: "Landmark",
                  },
                  {
                    name: "city",
                    label: "City",
                    required: true,
                  },
                  {
                    name: "state",
                    label: "State",
                    required: true,
                  },
                  {
                    name: "pincode",
                    label: "PIN Code",
                    required: true,
                  },
                ].map((field) => (
                  <div key={field.name}>

                    <label className="block text-sm font-semibold text-tiffin-secondary mb-2">
                      {field.label}
                      {field.required && (
                        <span className="text-red-500"> *</span>
                      )}
                    </label>

                    <input
                      type={
                        field.name === "phone" ||
                        field.name === "pincode"
                          ? "tel"
                          : "text"
                      }
                      name={field.name}
                      value={form[field.name]}
                      onChange={handleChange}
                      required={field.required}
                      maxLength={
                        field.name === "pincode"
                          ? 6
                          : field.name === "phone"
                            ? 16
                            : undefined
                      }
                      className="w-full border border-gray-200 rounded-xl px-4 py-3 outline-none focus:border-tiffin-primary"
                      placeholder={`Enter ${field.label.toLowerCase()}`}
                    />

                  </div>
                ))}

                {/* Address type */}
                <div>
                  <label className="block text-sm font-semibold text-tiffin-secondary mb-2">
                    Address Type
                  </label>

                  <select
                    name="addressType"
                    value={form.addressType}
                    onChange={handleChange}
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 outline-none focus:border-tiffin-primary bg-white"
                  >
                    <option value="home">Home</option>
                    <option value="work">Work</option>
                    <option value="other">Other</option>
                  </select>
                </div>

              </div>

              {/* Default checkbox */}
              <label className="flex items-center gap-3 mt-6 text-sm text-gray-600">
                <input
                  type="checkbox"
                  name="isDefault"
                  checked={form.isDefault}
                  onChange={handleChange}
                  className="w-4 h-4 accent-tiffin-primary"
                />
                Set as default delivery address
              </label>

              <div className="flex flex-wrap gap-3 mt-7">

                <button
                  type="submit"
                  disabled={saving}
                  className="flex items-center gap-2 bg-tiffin-primary text-white px-6 py-3 rounded-xl font-semibold hover:bg-tiffin-secondary disabled:opacity-60"
                >
                  {saving && (
                    <LoaderCircle size={18} className="animate-spin" />
                  )}

                  {saving
                    ? "Saving..."
                    : editingId
                      ? "Update Address"
                      : "Save Address"}
                </button>

                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="px-6 py-3 rounded-xl border border-gray-200 text-gray-600 font-semibold hover:bg-gray-50"
                >
                  Cancel
                </button>

              </div>

            </form>
          </div>
        )}

        {/* Address List */}
        {loading ? (
          <div className="flex justify-center py-20">
            <LoaderCircle
              size={35}
              className="animate-spin text-tiffin-primary"
            />
          </div>
        ) : addresses.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 text-center border border-gray-100">

            <div className="w-16 h-16 bg-rose-50 text-tiffin-primary rounded-full flex items-center justify-center mx-auto mb-4">
              <MapPin size={30} />
            </div>

            <h2 className="text-xl font-bold text-tiffin-secondary">
              No Saved Addresses
            </h2>

            <p className="text-gray-500 mt-2">
              Add your first delivery address to get started.
            </p>

            <button
              onClick={handleAdd}
              className="mt-6 bg-tiffin-primary text-white px-6 py-3 rounded-xl font-semibold hover:bg-tiffin-secondary"
            >
              Add Your First Address
            </button>

          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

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

      </div>
    </div>
  );
}

export default ManageAddressesPage;