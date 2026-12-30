import { useEffect, useState } from "react";
import {
  User,
  Store,
  MapPin,
  Phone,
  Image,
  Utensils,
  Truck,
  Save,
  LoaderCircle,
  BadgeCheck,
  Plus,
  Trash2,
} from "lucide-react";

import api from "../../services/api";

const emptyAddress = {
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
  isDefault: true,
};

const initialProfile = {
  name: "",
  phone: "",
  businessName: "",
  businessDescription: "",
  profileImage: "",
  foodSpecialties: [],
  deliveryAvailable: false,
  pickupAvailable: false,
  addresses: [],
};

const specialtyOptions = [
  "Gujarati",
  "Punjabi",
  "North Indian",
  "South Indian",
  "Chinese",
  "Jain Food",
  "Rajasthani",
  "Maharashtrian",
  "Continental",
];

function ProviderProfilePage() {
  const [profile, setProfile] = useState(initialProfile);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/providers/profile");

      const provider = response.data.provider;

      setProfile({
        name: provider.name || "",
        phone: provider.phone || "",

        businessName: provider.businessName || "",
        businessDescription: provider.businessDescription || "",
        profileImage: provider.profileImage || "",

        foodSpecialties: provider.foodSpecialties || [],

        deliveryAvailable: provider.deliveryAvailable || false,
        pickupAvailable: provider.pickupAvailable || false,

        addresses: provider.addresses?.length
          ? provider.addresses.map((address) => ({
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
              _id: address._id,
            }))
          : [],
      });
    } catch (err) {
      console.error(err);

      setError(
        err.response?.data?.message ||
          "Unable to load provider profile."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setProfile((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSpecialtyChange = (specialty) => {
    setProfile((prev) => {
      const exists = prev.foodSpecialties.includes(specialty);

      return {
        ...prev,
        foodSpecialties: exists
          ? prev.foodSpecialties.filter((item) => item !== specialty)
          : [...prev.foodSpecialties, specialty],
      };
    });
  };

  const handleAddressChange = (index, field, value) => {
    setProfile((prev) => {
      const updatedAddresses = [...prev.addresses];

      updatedAddresses[index] = {
        ...updatedAddresses[index],
        [field]: value,
      };

      return {
        ...prev,
        addresses: updatedAddresses,
      };
    });
  };

  const addAddress = () => {
    setProfile((prev) => ({
      ...prev,
      addresses: [
        ...prev.addresses,
        {
          ...emptyAddress,
          fullName: prev.name,
          phone: prev.phone,
          isDefault: prev.addresses.length === 0,
        },
      ],
    }));
  };

  const removeAddress = (index) => {
    setProfile((prev) => {
      const updatedAddresses = prev.addresses.filter(
        (_, i) => i !== index
      );

      if (updatedAddresses.length > 0 && !updatedAddresses.some((a) => a.isDefault)) {
        updatedAddresses[0].isDefault = true;
      }

      return {
        ...prev,
        addresses: updatedAddresses,
      };
    });
  };

  const setDefaultAddress = (index) => {
    setProfile((prev) => ({
      ...prev,
      addresses: prev.addresses.map((address, i) => ({
        ...address,
        isDefault: i === index,
      })),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const payload = {
        name: profile.name,
        phone: profile.phone,

        businessName: profile.businessName,
        businessDescription: profile.businessDescription,
        profileImage: profile.profileImage,

        foodSpecialties: profile.foodSpecialties,

        deliveryAvailable: profile.deliveryAvailable,
        pickupAvailable: profile.pickupAvailable,

        addresses: profile.addresses,
      };

      const response = await api.put(
        "/providers/profile",
        payload
      );

      const provider = response.data.provider;

      setProfile((prev) => ({
        ...prev,
        name: provider.name || "",
        phone: provider.phone || "",
        businessName: provider.businessName || "",
        businessDescription: provider.businessDescription || "",
        profileImage: provider.profileImage || "",
        foodSpecialties: provider.foodSpecialties || [],
        deliveryAvailable: provider.deliveryAvailable || false,
        pickupAvailable: provider.pickupAvailable || false,
        addresses: provider.addresses || [],
      }));

      setSuccess("Your business profile has been updated successfully!");

      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });
    } catch (err) {
      console.error(err);

      setError(
        err.response?.data?.message ||
          "Unable to update provider profile."
      );
    } finally {
      setSaving(false);
    }
  };

  const inputClass =
    "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 outline-none transition focus:border-tiffin-primary focus:ring-2 focus:ring-tiffin-primary/10";

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center gap-3">
        <LoaderCircle className="h-8 w-8 animate-spin text-tiffin-primary" />
        <span className="font-medium text-gray-500">
          Loading your business profile...
        </span>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-tiffin-background px-4 py-8 sm:px-6">

      <div className="mx-auto max-w-5xl">

        {/* Header */}
        <div className="mb-8">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-medium text-tiffin-primary shadow-sm">
            <Store size={17} />
            Provider Dashboard
          </div>

          <h1 className="text-3xl font-extrabold text-tiffin-secondary sm:text-4xl">
            Business Profile
          </h1>

          <p className="mt-2 text-gray-500">
            Manage your business information and help customers
            discover your homemade food services.
          </p>
        </div>

        {/* Alerts */}
        {error && (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-6 flex items-center gap-2 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
            <BadgeCheck size={20} />
            {success}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-7">

          {/* Personal Information */}
          <section className="rounded-2xl bg-white p-6 shadow-sm">

            <div className="mb-6 flex items-center gap-3">
              <div className="rounded-xl bg-orange-50 p-3 text-tiffin-primary">
                <User size={23} />
              </div>

              <div>
                <h2 className="text-xl font-bold text-tiffin-secondary">
                  Personal Information
                </h2>
                <p className="text-sm text-gray-500">
                  Your personal contact details
                </p>
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Full Name *
                </label>

                <input
                  type="text"
                  name="name"
                  value={profile.name}
                  onChange={handleChange}
                  className={inputClass}
                  required
                  minLength={2}
                  maxLength={50}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Phone Number
                </label>

                <input
                  type="tel"
                  name="phone"
                  value={profile.phone}
                  onChange={handleChange}
                  className={inputClass}
                  placeholder="+919876543210"
                  pattern="^\+?[1-9]\d{7,14}$"
                  title="Enter a valid phone number"
                />
              </div>

            </div>
          </section>

          {/* Business Information */}
          <section className="rounded-2xl bg-white p-6 shadow-sm">

            <div className="mb-6 flex items-center gap-3">
              <div className="rounded-xl bg-orange-50 p-3 text-tiffin-primary">
                <Store size={23} />
              </div>

              <div>
                <h2 className="text-xl font-bold text-tiffin-secondary">
                  Business Information
                </h2>
                <p className="text-sm text-gray-500">
                  Tell customers about your tiffin business
                </p>
              </div>
            </div>

            <div className="space-y-5">

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Business Name
                </label>

                <input
                  type="text"
                  name="businessName"
                  value={profile.businessName}
                  onChange={handleChange}
                  className={inputClass}
                  placeholder="Example: Maa Ki Rasoi"
                  maxLength={100}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Business Description
                </label>

                <textarea
                  name="businessDescription"
                  value={profile.businessDescription}
                  onChange={handleChange}
                  rows={4}
                  maxLength={1000}
                  className={inputClass}
                  placeholder="Tell customers about your homemade food, cooking style and services..."
                />

                <p className="mt-1 text-right text-xs text-gray-400">
                  {profile.businessDescription.length}/1000
                </p>
              </div>

              <div>
                <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-gray-700">
                  <Image size={18} />
                  Profile Image URL
                </label>

                <input
                  type="url"
                  name="profileImage"
                  value={profile.profileImage}
                  onChange={handleChange}
                  className={inputClass}
                  placeholder="https://example.com/my-business.jpg"
                />

                {profile.profileImage && (
                  <div className="mt-4">
                    <img
                      src={profile.profileImage}
                      alt="Business preview"
                      className="h-32 w-32 rounded-xl border object-cover"
                      onError={(e) => {
                        e.currentTarget.style.display = "none";
                      }}
                    />
                  </div>
                )}
              </div>

            </div>
          </section>

          {/* Food Specialties */}
          <section className="rounded-2xl bg-white p-6 shadow-sm">

            <div className="mb-6 flex items-center gap-3">
              <div className="rounded-xl bg-orange-50 p-3 text-tiffin-primary">
                <Utensils size={23} />
              </div>

              <div>
                <h2 className="text-xl font-bold text-tiffin-secondary">
                  Food Specialties
                </h2>
                <p className="text-sm text-gray-500">
                  Select the cuisines you prepare
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              {specialtyOptions.map((specialty) => {
                const selected =
                  profile.foodSpecialties.includes(specialty);

                return (
                  <button
                    key={specialty}
                    type="button"
                    onClick={() => handleSpecialtyChange(specialty)}
                    className={`rounded-full border px-4 py-2 text-sm font-medium transition ${
                      selected
                        ? "border-tiffin-primary bg-tiffin-primary text-white"
                        : "border-gray-200 bg-white text-gray-600 hover:border-tiffin-primary"
                    }`}
                  >
                    {selected ? "✓ " : "+ "}
                    {specialty}
                  </button>
                );
              })}
            </div>

          </section>

          {/* Services */}
          <section className="rounded-2xl bg-white p-6 shadow-sm">

            <div className="mb-6">
              <h2 className="text-xl font-bold text-tiffin-secondary">
                Delivery & Pickup Services
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                Select the services available to customers
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">

              <label className="flex cursor-pointer items-center justify-between rounded-xl border border-gray-200 p-5 transition hover:border-tiffin-primary">

                <div className="flex items-center gap-3">
                  <Truck className="text-tiffin-primary" size={27} />

                  <div>
                    <p className="font-semibold text-tiffin-secondary">
                      Home Delivery
                    </p>

                    <p className="text-xs text-gray-500">
                      Deliver meals to customers
                    </p>
                  </div>
                </div>

                <input
                  type="checkbox"
                  name="deliveryAvailable"
                  checked={profile.deliveryAvailable}
                  onChange={handleChange}
                  className="h-5 w-5 accent-orange-600"
                />

              </label>

              <label className="flex cursor-pointer items-center justify-between rounded-xl border border-gray-200 p-5 transition hover:border-tiffin-primary">

                <div className="flex items-center gap-3">
                  <Store className="text-tiffin-primary" size={27} />

                  <div>
                    <p className="font-semibold text-tiffin-secondary">
                      Self Pickup
                    </p>

                    <p className="text-xs text-gray-500">
                      Customers collect their meals
                    </p>
                  </div>
                </div>

                <input
                  type="checkbox"
                  name="pickupAvailable"
                  checked={profile.pickupAvailable}
                  onChange={handleChange}
                  className="h-5 w-5 accent-orange-600"
                />

              </label>

            </div>
          </section>

          {/* Address Management */}
          <section className="rounded-2xl bg-white p-6 shadow-sm">

            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">

              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-orange-50 p-3 text-tiffin-primary">
                  <MapPin size={23} />
                </div>

                <div>
                  <h2 className="text-xl font-bold text-tiffin-secondary">
                    Business Addresses
                  </h2>

                  <p className="text-sm text-gray-500">
                    Add your business location
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={addAddress}
                className="flex items-center gap-2 rounded-xl bg-tiffin-primary px-4 py-2.5 text-sm font-semibold text-white hover:bg-tiffin-secondary"
              >
                <Plus size={18} />
                Add Address
              </button>

            </div>

            {profile.addresses.length === 0 && (
              <div className="rounded-xl bg-tiffin-background p-8 text-center">
                <MapPin className="mx-auto mb-3 text-tiffin-pink" size={35} />

                <p className="font-semibold text-tiffin-secondary">
                  No business address added
                </p>

                <p className="mt-1 text-sm text-gray-500">
                  Add an address so customers can find your business.
                </p>
              </div>
            )}

            <div className="space-y-6">

              {profile.addresses.map((address, index) => (
                <div
                  key={address._id || index}
                  className="rounded-xl border border-gray-200 p-5"
                >

                  <div className="mb-5 flex items-center justify-between">

                    <h3 className="font-bold text-tiffin-secondary">
                      Address {index + 1}
                    </h3>

                    <button
                      type="button"
                      onClick={() => removeAddress(index)}
                      className="flex items-center gap-1 text-sm font-medium text-red-500 hover:text-red-700"
                    >
                      <Trash2 size={16} />
                      Remove
                    </button>

                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">

                    {[
                      ["fullName", "Contact Person"],
                      ["phone", "Contact Phone"],
                      ["houseNumber", "House / Building Number"],
                      ["street", "Street"],
                      ["locality", "Locality"],
                      ["landmark", "Landmark"],
                      ["city", "City"],
                      ["state", "State"],
                      ["pincode", "PIN Code"],
                    ].map(([field, label]) => (
                      <div key={field}>
                        <label className="mb-1 block text-sm font-medium text-gray-700">
                          {label}
                        </label>

                        <input
                          type="text"
                          value={address[field] || ""}
                          onChange={(e) =>
                            handleAddressChange(
                              index,
                              field,
                              e.target.value
                            )
                          }
                          className={inputClass}
                          required={[
                            "fullName",
                            "phone",
                            "houseNumber",
                            "locality",
                            "city",
                            "state",
                            "pincode",
                          ].includes(field)}
                          maxLength={field === "pincode" ? 6 : undefined}
                          pattern={field === "pincode" ? "[1-9][0-9]{5}" : undefined}
                        />
                      </div>
                    ))}

                    <div>
                      <label className="mb-1 block text-sm font-medium text-gray-700">
                        Address Type
                      </label>

                      <select
                        value={address.addressType}
                        onChange={(e) =>
                          handleAddressChange(
                            index,
                            "addressType",
                            e.target.value
                          )
                        }
                        className={inputClass}
                      >
                        <option value="home">Home</option>
                        <option value="work">Work</option>
                        <option value="other">Other</option>
                      </select>
                    </div>

                  </div>

                  <label className="mt-5 flex cursor-pointer items-center gap-2 text-sm font-medium text-gray-700">
                    <input
                      type="radio"
                      name="defaultAddress"
                      checked={address.isDefault}
                      onChange={() => setDefaultAddress(index)}
                      className="h-4 w-4 accent-orange-600"
                    />

                    Set as default business address
                  </label>

                </div>
              ))}

            </div>

          </section>

          {/* Save Button */}
          <div className="sticky bottom-4 z-10 rounded-2xl border border-gray-100 bg-white p-4 shadow-lg">

            <button
              type="submit"
              disabled={saving}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-tiffin-primary py-4 font-bold text-white transition hover:bg-tiffin-secondary disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? (
                <>
                  <LoaderCircle className="animate-spin" size={20} />
                  Saving Profile...
                </>
              ) : (
                <>
                  <Save size={20} />
                  Save Business Profile
                </>
              )}
            </button>

          </div>

        </form>

      </div>
    </div>
  );
}

export default ProviderProfilePage;