import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Search,
  MapPin,
  ChefHat,
  LoaderCircle,
  AlertCircle,
  Utensils,
  Truck,
  Store,
  BadgeCheck,
} from "lucide-react";

import api from "../../services/api";

function DiscoverProvidersPage() {
  const [providers, setProviders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [filters, setFilters] = useState({
    city: "",
    locality: "",
    pincode: "",
    specialty: "",
  });

  const fetchProviders = async (searchFilters = filters) => {
    try {
      setLoading(true);
      setError("");

      const params = {};

      Object.entries(searchFilters).forEach(([key, value]) => {
        if (value.trim()) {
          params[key] = value.trim();
        }
      });

      // This endpoint will be implemented in the backend next.
      const response = await api.get("/providers/discover", {
        params,
      });

      setProviders(response.data.data || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load providers. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProviders();
  }, []);

  const handleChange = (e) => {
    setFilters({
      ...filters,
      [e.target.name]: e.target.value,
    });
  };

  const handleSearch = (e) => {
    e.preventDefault();
    fetchProviders();
  };

  const handleReset = () => {
    const emptyFilters = {
      city: "",
      locality: "",
      pincode: "",
      specialty: "",
    };

    setFilters(emptyFilters);
    fetchProviders(emptyFilters);
  };

  return (
    <div className="min-h-screen bg-tiffin-background">

      {/* Hero Section */}

      <section className="bg-tiffin-secondary px-4 py-16 text-white sm:px-6">
        <div className="mx-auto max-w-7xl text-center">

          <div className="mb-5 inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm">
            <ChefHat size={18} />
            Discover Homemade Food Experts
          </div>

          <h1 className="text-3xl font-extrabold sm:text-5xl">
            Meet Your Local{" "}
            <span className="text-tiffin-pink">
              Food Providers
            </span>
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-white/75 sm:text-base">
            Discover talented home cooks and homemade food
            providers serving delicious meals in your area.
          </p>

        </div>
      </section>

      {/* Search Section */}

      <section className="relative mx-auto -mt-8 max-w-6xl px-4 sm:px-6">

        <form
          onSubmit={handleSearch}
          className="rounded-2xl bg-white p-5 shadow-lg sm:p-7"
        >

          <div className="mb-5 flex items-center gap-2">
            <Search className="text-tiffin-primary" />

            <h2 className="text-xl font-bold text-tiffin-secondary">
              Find Food Providers
            </h2>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">

            <input
              type="text"
              name="city"
              value={filters.city}
              onChange={handleChange}
              placeholder="Enter city"
              className="rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-tiffin-primary"
            />

            <input
              type="text"
              name="locality"
              value={filters.locality}
              onChange={handleChange}
              placeholder="Enter locality"
              className="rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-tiffin-primary"
            />

            <input
              type="text"
              name="pincode"
              value={filters.pincode}
              onChange={handleChange}
              placeholder="Enter PIN code"
              maxLength={6}
              className="rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-tiffin-primary"
            />

            <select
              name="specialty"
              value={filters.specialty}
              onChange={handleChange}
              className="rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-tiffin-primary"
            >
              <option value="">All Specialties</option>
              <option value="Gujarati">Gujarati</option>
              <option value="Punjabi">Punjabi</option>
              <option value="South Indian">South Indian</option>
              <option value="North Indian">North Indian</option>
              <option value="Chinese">Chinese</option>
              <option value="Jain">Jain Food</option>
            </select>

          </div>

          <div className="mt-5 flex flex-wrap gap-3">

            <button
              type="submit"
              disabled={loading}
              className="flex items-center gap-2 rounded-xl bg-tiffin-primary px-7 py-3 font-semibold text-white transition hover:bg-tiffin-secondary disabled:opacity-60"
            >
              <Search size={18} />
              Search Providers
            </button>

            <button
              type="button"
              onClick={handleReset}
              className="rounded-xl border border-gray-200 px-6 py-3 font-semibold text-gray-600 transition hover:bg-gray-50"
            >
              Reset Filters
            </button>

          </div>

        </form>

      </section>

      {/* Providers Section */}

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">

        <div className="mb-8">
          <h2 className="text-2xl font-bold text-tiffin-secondary">
            Homemade Food Providers
          </h2>

          <p className="mt-2 text-gray-500">
            Explore verified providers and their homemade food services.
          </p>
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <LoaderCircle className="h-10 w-10 animate-spin text-tiffin-primary" />
          </div>
        ) : error ? (
          <div className="rounded-2xl bg-white p-10 text-center shadow-sm">

            <AlertCircle className="mx-auto mb-4 h-12 w-12 text-red-500" />

            <h3 className="text-lg font-bold text-tiffin-secondary">
              Unable to Load Providers
            </h3>

            <p className="mt-2 text-gray-500">
              {error}
            </p>

            <button
              onClick={() => fetchProviders()}
              className="mt-5 rounded-xl bg-tiffin-primary px-6 py-3 font-semibold text-white"
            >
              Try Again
            </button>

          </div>
        ) : providers.length === 0 ? (
          <div className="rounded-2xl bg-white px-5 py-16 text-center shadow-sm">

            <ChefHat className="mx-auto mb-4 h-14 w-14 text-tiffin-pink" />

            <h3 className="text-xl font-bold text-tiffin-secondary">
              No Providers Found
            </h3>

            <p className="mt-2 text-gray-500">
              Try searching with another city, locality or PIN code.
            </p>

          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">

            {providers.map((provider) => (
              <div
                key={provider._id}
                className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
              >

                <div className="flex h-44 items-center justify-center bg-tiffin-background">

                  {provider.profileImage ? (
                    <img
                      src={provider.profileImage}
                      alt={provider.businessName}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <ChefHat
                      size={65}
                      className="text-tiffin-pink"
                    />
                  )}

                </div>

                <div className="p-5">

                  <div className="flex items-start justify-between gap-2">

                    <h3 className="text-lg font-bold text-tiffin-secondary">
                      {provider.businessName}
                    </h3>

                    {provider.verificationStatus === "approved" && (
                      <BadgeCheck
                        size={22}
                        className="shrink-0 text-green-600"
                      />
                    )}

                  </div>

                  <p className="mt-2 line-clamp-2 text-sm text-gray-500">
                    {provider.description ||
                      "Homemade food prepared with care and fresh ingredients."}
                  </p>

                  <div className="mt-4 space-y-3 text-sm text-gray-600">

                    <div className="flex items-center gap-2">
                      <MapPin
                        size={17}
                        className="text-tiffin-primary"
                      />

                      {[
                        provider.address?.locality,
                        provider.address?.city,
                      ]
                        .filter(Boolean)
                        .join(", ") || "Location not available"}
                    </div>

                    <div className="flex items-center gap-2">
                      <Utensils
                        size={17}
                        className="text-tiffin-primary"
                      />

                      {provider.foodSpecialties?.length
                        ? provider.foodSpecialties.join(", ")
                        : "Homemade Food"}
                    </div>

                    <div className="flex flex-wrap gap-3">

                      {provider.deliveryAvailable && (
                        <span className="flex items-center gap-1 text-green-600">
                          <Truck size={15} />
                          Delivery
                        </span>
                      )}

                      {provider.pickupAvailable && (
                        <span className="flex items-center gap-1 text-tiffin-primary">
                          <Store size={15} />
                          Pickup
                        </span>
                      )}

                    </div>

                  </div>

                  <Link
                    to={`/providers/${provider._id}`}
                    className="mt-6 block rounded-xl bg-tiffin-primary py-3 text-center font-semibold text-white transition hover:bg-tiffin-secondary"
                  >
                    View Provider
                  </Link>

                </div>

              </div>
            ))}

          </div>
        )}

      </section>

    </div>
  );
}

export default DiscoverProvidersPage;