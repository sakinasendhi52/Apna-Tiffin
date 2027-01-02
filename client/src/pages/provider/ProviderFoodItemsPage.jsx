import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Plus,
  Search,
  Utensils,
  Clock,
  IndianRupee,
  Pencil,
  Trash2,
  Eye,
  EyeOff,
  RefreshCw,
  LoaderCircle,
  PackageOpen,
  CheckCircle,
  AlertCircle,
  XCircle,
  Filter,
} from "lucide-react";

import api from "../../services/api";

const ProviderFoodItemsPage = () => {
  const [foodItems, setFoodItems] = useState([]);
  const [categories, setCategories] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const [filters, setFilters] = useState({
    category: "",
    foodType: "",
    mealType: "",
  });

  const [deletingId, setDeletingId] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);

  const fetchCategories = async () => {
    try {
      const response = await api.get("/food/categories");
      setCategories(response.data.data || []);
    } catch (err) {
      console.error("Category loading error:", err);
    }
  };

  const fetchFoodItems = async () => {
    try {
      setLoading(true);
      setError("");

      const params = {
        page: 1,
        limit: 100,
      };

      if (search.trim()) params.search = search.trim();
      if (filters.category) params.category = filters.category;
      if (filters.foodType) params.foodType = filters.foodType;
      if (filters.mealType) params.mealType = filters.mealType;

      const response = await api.get("/providers/food-items", {
        params,
      });

      setFoodItems(response.data.foodItems || response.data.data || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load your food items."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    fetchFoodItems();
  }, [search, filters]);

  const handleFilterChange = (e) => {
    setFilters({
      ...filters,
      [e.target.name]: e.target.value,
    });
  };

  const handleDelete = async (foodItem) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${foodItem.name}"?`
    );

    if (!confirmed) return;

    try {
      setDeletingId(foodItem._id);

      await api.delete(`/providers/food-items/${foodItem._id}`);

      setFoodItems((previous) =>
        previous.filter((item) => item._id !== foodItem._id)
      );
    } catch (err) {
      alert(
        err.response?.data?.message ||
          "Unable to delete this food item."
      );
    } finally {
      setDeletingId(null);
    }
  };

  const handleAvailabilityToggle = async (foodItem) => {
    try {
      setUpdatingId(foodItem._id);

      const response = await api.put(
        `/providers/food-items/${foodItem._id}`,
        {
          isAvailable: !foodItem.isAvailable,
        }
      );

      const updatedFoodItem = response.data.foodItem;

      setFoodItems((previous) =>
        previous.map((item) =>
          item._id === foodItem._id
            ? updatedFoodItem
            : item
        )
      );
    } catch (err) {
      alert(
        err.response?.data?.message ||
          "Unable to update food availability."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const totalItems = foodItems.length;

  const approvedItems = foodItems.filter(
    (item) => item.moderationStatus === "approved"
  ).length;

  const pendingItems = foodItems.filter(
    (item) => item.moderationStatus === "pending"
  ).length;

  const rejectedItems = foodItems.filter(
    (item) => item.moderationStatus === "rejected"
  ).length;

  const availableItems = foodItems.filter(
    (item) => item.isAvailable
  ).length;

  const getStatusStyle = (status) => {
    if (status === "approved") {
      return "bg-green-100 text-green-700";
    }

    if (status === "rejected") {
      return "bg-red-100 text-red-700";
    }

    return "bg-amber-100 text-amber-700";
  };

  const getFoodTypeStyle = (type) => {
    if (type === "non_veg") {
      return "border-red-500 text-red-600";
    }

    return "border-green-600 text-green-700";
  };

  const formatLabel = (value = "") =>
    value.replaceAll("_", " ").replace(/\b\w/g, (char) =>
      char.toUpperCase()
    );

  return (
    <div className="min-h-screen bg-tiffin-background px-4 py-8 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-7xl">

        {/* Page Header */}
        <div className="mb-8 flex flex-col justify-between gap-5 md:flex-row md:items-center">
          <div>
            <p className="mb-2 text-sm font-bold uppercase tracking-widest text-tiffin-primary">
              Manage Your Kitchen
            </p>

            <h1 className="text-3xl font-extrabold text-tiffin-secondary sm:text-4xl">
              My Food Items
            </h1>

            <p className="mt-2 text-gray-500">
              Manage your homemade dishes, pricing and availability.
            </p>
          </div>

          <Link
            to="/provider/food-items/new"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-tiffin-primary px-6 py-3.5 font-bold text-white shadow-lg shadow-rose-200 transition hover:-translate-y-0.5 hover:bg-tiffin-secondary"
          >
            <Plus size={20} />
            Add New Food
          </Link>
        </div>

        {/* Statistics Cards */}
        <div className="mb-9 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">

          <StatCard
            title="Total Items"
            value={totalItems}
            icon={Utensils}
            color="text-tiffin-primary"
            bg="bg-rose-50"
          />

          <StatCard
            title="Approved"
            value={approvedItems}
            icon={CheckCircle}
            color="text-green-600"
            bg="bg-green-50"
          />

          <StatCard
            title="Pending Review"
            value={pendingItems}
            icon={AlertCircle}
            color="text-amber-600"
            bg="bg-amber-50"
          />

          <StatCard
            title="Rejected"
            value={rejectedItems}
            icon={XCircle}
            color="text-red-600"
            bg="bg-red-50"
          />

          <StatCard
            title="Available"
            value={availableItems}
            icon={PackageOpen}
            color="text-blue-600"
            bg="bg-blue-50"
          />

        </div>

        {/* Search and Filters */}
        <div className="mb-8 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">

          <div className="mb-4 flex items-center gap-2">
            <Filter size={19} className="text-tiffin-primary" />

            <h2 className="font-bold text-tiffin-secondary">
              Search & Filter
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">

            <div className="relative">
              <Search
                size={19}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search food items..."
                className="w-full rounded-xl border border-gray-200 py-3 pl-11 pr-4 outline-none transition focus:border-tiffin-primary focus:ring-2 focus:ring-rose-100"
              />
            </div>

            <select
              name="category"
              value={filters.category}
              onChange={handleFilterChange}
              className="rounded-xl border border-gray-200 bg-white px-4 py-3 outline-none focus:border-tiffin-primary"
            >
              <option value="">All Categories</option>

              {categories.map((category) => (
                <option key={category._id} value={category._id}>
                  {category.name}
                </option>
              ))}
            </select>

            <select
              name="foodType"
              value={filters.foodType}
              onChange={handleFilterChange}
              className="rounded-xl border border-gray-200 bg-white px-4 py-3 outline-none focus:border-tiffin-primary"
            >
              <option value="">All Food Types</option>
              <option value="veg">Vegetarian</option>
              <option value="non_veg">Non-Vegetarian</option>
              <option value="vegan">Vegan</option>
              <option value="jain">Jain</option>
            </select>

            <select
              name="mealType"
              value={filters.mealType}
              onChange={handleFilterChange}
              className="rounded-xl border border-gray-200 bg-white px-4 py-3 outline-none focus:border-tiffin-primary"
            >
              <option value="">All Meal Types</option>
              <option value="breakfast">Breakfast</option>
              <option value="lunch">Lunch</option>
              <option value="snacks">Snacks</option>
              <option value="dinner">Dinner</option>
              <option value="other">Other</option>
            </select>

          </div>

          <button
            onClick={() => {
              setSearch("");
              setFilters({
                category: "",
                foodType: "",
                mealType: "",
              });
            }}
            className="mt-4 text-sm font-semibold text-tiffin-primary hover:underline"
          >
            Clear all filters
          </button>
        </div>

        {/* Food Items Heading */}
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-extrabold text-tiffin-secondary">
              Your Dishes
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              {foodItems.length} food items found
            </p>
          </div>

          <button
            onClick={fetchFoodItems}
            className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-semibold text-gray-600 hover:border-tiffin-primary hover:text-tiffin-primary"
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>

        {/* Loading */}
        {loading && (
          <div className="flex min-h-64 items-center justify-center">
            <LoaderCircle
              size={40}
              className="animate-spin text-tiffin-primary"
            />
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
            <AlertCircle className="mx-auto mb-3 text-red-500" size={32} />

            <p className="font-semibold text-red-700">{error}</p>

            <button
              onClick={fetchFoodItems}
              className="mt-4 rounded-lg bg-red-600 px-5 py-2 text-sm font-bold text-white"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && foodItems.length === 0 && (
          <div className="rounded-3xl border border-dashed border-rose-200 bg-white px-6 py-16 text-center shadow-sm">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-rose-50">
              <Utensils size={36} className="text-tiffin-primary" />
            </div>

            <h3 className="mt-5 text-xl font-bold text-tiffin-secondary">
              No food items found
            </h3>

            <p className="mx-auto mt-2 max-w-md text-sm text-gray-500">
              Add your homemade dishes to showcase them to customers.
              You can also adjust your search filters.
            </p>

            <Link
              to="/provider/food-items/new"
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-tiffin-primary px-6 py-3 font-bold text-white hover:bg-tiffin-secondary"
            >
              <Plus size={18} />
              Add Your First Dish
            </Link>
          </div>
        )}

        {/* Food Cards */}
        {!loading && !error && foodItems.length > 0 && (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">

            {foodItems.map((item) => (
              <div
                key={item._id}
                className="group overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl"
              >

                {/* Image */}
                <div className="relative h-52 overflow-hidden bg-rose-50">

                  {item.image ? (
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center">
                      <Utensils
                        size={55}
                        className="text-rose-200"
                      />
                    </div>
                  )}

                  <div className="absolute left-4 top-4">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-bold capitalize ${getStatusStyle(
                        item.moderationStatus
                      )}`}
                    >
                      {item.moderationStatus || "pending"}
                    </span>
                  </div>

                  <div className="absolute right-4 top-4">
                    <span
                      className={`rounded-md border-2 bg-white px-2 py-1 text-xs font-bold ${getFoodTypeStyle(
                        item.foodType
                      )}`}
                    >
                      {formatLabel(item.foodType)}
                    </span>
                  </div>

                </div>

                {/* Card Content */}
                <div className="p-5">

                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide text-tiffin-primary">
                        {item.category?.name || "Food Category"}
                      </p>

                      <h3 className="mt-1 text-xl font-bold text-tiffin-secondary">
                        {item.name}
                      </h3>
                    </div>

                    <div className="flex items-center gap-1 whitespace-nowrap font-extrabold text-tiffin-primary">
                      <IndianRupee size={17} />
                      {item.price}
                    </div>
                  </div>

                  <p className="mt-3 line-clamp-2 min-h-10 text-sm leading-6 text-gray-500">
                    {item.description}
                  </p>

                  <div className="mt-4 flex flex-wrap gap-3 text-xs text-gray-500">
                    <span className="flex items-center gap-1">
                      <Utensils size={14} />
                      {formatLabel(item.mealType)}
                    </span>

                    <span className="flex items-center gap-1">
                      <Clock size={14} />
                      {item.preparationTime} mins
                    </span>
                  </div>

                  {/* Availability */}
                  <div className="mt-5 flex items-center justify-between border-t border-gray-100 pt-4">

                    <div>
                      <p className="text-xs text-gray-400">
                        Availability
                      </p>

                      <p
                        className={`mt-1 text-sm font-bold ${
                          item.isAvailable
                            ? "text-green-600"
                            : "text-gray-500"
                        }`}
                      >
                        {item.isAvailable ? "Available" : "Unavailable"}
                      </p>
                    </div>

                    <button
                      onClick={() => handleAvailabilityToggle(item)}
                      disabled={
                        updatingId === item._id ||
                        item.moderationStatus !== "approved"
                      }
                      title={
                        item.moderationStatus !== "approved"
                          ? "Only approved items can be made available"
                          : "Change availability"
                      }
                      className="flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-xs font-bold text-gray-600 transition hover:border-tiffin-primary hover:text-tiffin-primary disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      {updatingId === item._id ? (
                        <LoaderCircle size={15} className="animate-spin" />
                      ) : item.isAvailable ? (
                        <EyeOff size={15} />
                      ) : (
                        <Eye size={15} />
                      )}

                      {item.isAvailable ? "Hide" : "Show"}
                    </button>

                  </div>

                  {/* Rejection Reason */}
                  {item.moderationStatus === "rejected" &&
                    item.moderationReason && (
                      <div className="mt-4 rounded-lg bg-red-50 p-3 text-xs text-red-700">
                        <strong>Admin feedback:</strong>{" "}
                        {item.moderationReason}
                      </div>
                    )}

                  {/* Actions */}
                  <div className="mt-4 flex gap-3">

                    <Link
                      to={`/provider/food-items/${item._id}/edit`}
                      className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-rose-50 py-3 text-sm font-bold text-tiffin-primary transition hover:bg-tiffin-primary hover:text-white"
                    >
                      <Pencil size={16} />
                      Edit
                    </Link>

                    <button
                      onClick={() => handleDelete(item)}
                      disabled={deletingId === item._id}
                      className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-red-50 py-3 text-sm font-bold text-red-600 transition hover:bg-red-600 hover:text-white disabled:opacity-50"
                    >
                      {deletingId === item._id ? (
                        <LoaderCircle size={16} className="animate-spin" />
                      ) : (
                        <Trash2 size={16} />
                      )}

                      Delete
                    </button>

                  </div>

                </div>
              </div>
            ))}

          </div>
        )}

      </div>
    </div>
  );
};

const StatCard = ({ title, value, icon: Icon, color, bg }) => {
  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
      <div className="flex items-center justify-between">
        <p className="text-sm font-semibold text-gray-500">
          {title}
        </p>

        <div className={`rounded-xl p-3 ${bg} ${color}`}>
          <Icon size={21} />
        </div>
      </div>

      <h3 className="mt-4 text-3xl font-extrabold text-tiffin-secondary">
        {value}
      </h3>
    </div>
  );
};

export default ProviderFoodItemsPage;