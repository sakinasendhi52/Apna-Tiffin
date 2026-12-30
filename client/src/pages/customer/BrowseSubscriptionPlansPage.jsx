import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Search,
  Filter,
  CalendarDays,
  Utensils,
  MapPin,
  IndianRupee,
  RefreshCw,
} from "lucide-react";
import api from "../../services/api";

function BrowseSubscriptionPlansPage() {
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState({
    planType: "",
    mealType: "",
    foodType: "",
    minPrice: "",
    maxPrice: "",
  });

  const fetchPlans = async () => {
    try {
      setLoading(true);
      setError("");

      const params = {};

      if (search.trim()) params.search = search.trim();

      Object.entries(filters).forEach(([key, value]) => {
        if (value !== "") params[key] = value;
      });

      const response = await api.get("/subscription-plans", { params });

      const result =
        response.data?.data ||
        response.data?.plans ||
        [];

      setPlans(Array.isArray(result) ? result : []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load subscription plans."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPlans();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchPlans();
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;

    setFilters((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const clearFilters = () => {
    setSearch("");
    setFilters({
      planType: "",
      mealType: "",
      foodType: "",
      minPrice: "",
      maxPrice: "",
    });

    setTimeout(() => {
      api
        .get("/subscription-plans")
        .then((response) => {
          const result =
            response.data?.data ||
            response.data?.plans ||
            [];
          setPlans(Array.isArray(result) ? result : []);
        })
        .catch(() => {
          setError("Unable to load subscription plans.");
        });
    }, 0);
  };

  const formatText = (value) => {
    if (!value) return "Not specified";

    return value
      .replaceAll("_", " ")
      .replaceAll("-", " ")
      .replace(/\b\w/g, (letter) => letter.toUpperCase());
  };

  return (
    <div className="min-h-screen bg-tiffin-background px-4 py-10">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 text-center">
          <p className="mb-2 font-semibold text-tiffin-primary">
            HOMEMADE FOOD, MADE SIMPLE
          </p>

          <h1 className="text-3xl font-bold text-tiffin-secondary md:text-4xl">
            Explore Tiffin Subscription Plans
          </h1>

          <p className="mx-auto mt-3 max-w-2xl text-gray-600">
            Discover homemade meals from local cooks and choose a
            subscription that fits your daily routine.
          </p>
        </div>

        <form
          onSubmit={handleSearch}
          className="mb-6 flex flex-col gap-3 rounded-xl bg-white p-4 shadow-sm sm:flex-row"
        >
          <div className="relative flex-1">
            <Search
              size={20}
              className="absolute left-3 top-3 text-gray-400"
            />

            <input
              type="text"
              placeholder="Search subscription plans..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-lg border border-gray-300 py-3 pl-10 pr-3 outline-none focus:border-tiffin-primary"
            />
          </div>

          <button
            type="submit"
            className="rounded-lg bg-tiffin-primary px-7 py-3 font-semibold text-white hover:opacity-90"
          >
            Search Plans
          </button>
        </form>

        <div className="mb-8 grid grid-cols-1 gap-4 rounded-xl bg-white p-5 shadow-sm sm:grid-cols-2 lg:grid-cols-5">
          <div>
            <label className="mb-2 block text-sm font-medium">
              Plan Type
            </label>
            <select
              name="planType"
              value={filters.planType}
              onChange={handleFilterChange}
              className="w-full rounded-lg border border-gray-300 p-2.5"
            >
              <option value="">All Plans</option>
              <option value="daily">Daily</option>
              <option value="weekly">Weekly</option>
              <option value="monthly">Monthly</option>
              <option value="custom">Custom</option>
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">
              Meal Type
            </label>
            <select
              name="mealType"
              value={filters.mealType}
              onChange={handleFilterChange}
              className="w-full rounded-lg border border-gray-300 p-2.5"
            >
              <option value="">All Meals</option>
              <option value="breakfast">Breakfast</option>
              <option value="lunch">Lunch</option>
              <option value="dinner">Dinner</option>
              <option value="snacks">Snacks</option>
              <option value="all_meals">All Meals</option>
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">
              Food Preference
            </label>
            <select
              name="foodType"
              value={filters.foodType}
              onChange={handleFilterChange}
              className="w-full rounded-lg border border-gray-300 p-2.5"
            >
              <option value="">All Food Types</option>
              <option value="veg">Vegetarian</option>
              <option value="non_veg">Non-Vegetarian</option>
              <option value="vegan">Vegan</option>
              <option value="jain">Jain</option>
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">
              Minimum Price (₹)
            </label>
            <input
              type="number"
              name="minPrice"
              min="0"
              value={filters.minPrice}
              onChange={handleFilterChange}
              placeholder="Min price"
              className="w-full rounded-lg border border-gray-300 p-2.5"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">
              Maximum Price (₹)
            </label>
            <input
              type="number"
              name="maxPrice"
              min="0"
              value={filters.maxPrice}
              onChange={handleFilterChange}
              placeholder="Max price"
              className="w-full rounded-lg border border-gray-300 p-2.5"
            />
          </div>

          <div className="flex items-end gap-2 sm:col-span-2 lg:col-span-5">
            <button
              type="button"
              onClick={fetchPlans}
              className="flex items-center gap-2 rounded-lg bg-tiffin-secondary px-5 py-2.5 font-medium text-white hover:opacity-90"
            >
              <Filter size={17} />
              Apply Filters
            </button>

            <button
              type="button"
              onClick={clearFilters}
              className="flex items-center gap-2 rounded-lg border border-gray-300 px-5 py-2.5 font-medium text-gray-700 hover:bg-gray-50"
            >
              <RefreshCw size={16} />
              Clear
            </button>
          </div>
        </div>

        {loading ? (
          <div className="py-16 text-center text-gray-600">
            Loading subscription plans...
          </div>
        ) : error ? (
          <div className="rounded-xl bg-red-50 p-6 text-center text-red-600">
            {error}
            <button
              onClick={fetchPlans}
              className="ml-3 font-semibold underline"
            >
              Try Again
            </button>
          </div>
        ) : plans.length === 0 ? (
          <div className="rounded-xl bg-white p-12 text-center shadow-sm">
            <Utensils
              size={45}
              className="mx-auto mb-4 text-gray-400"
            />
            <h2 className="text-xl font-bold text-tiffin-secondary">
              No Subscription Plans Found
            </h2>
            <p className="mt-2 text-gray-500">
              Try changing your filters or check back later.
            </p>
          </div>
        ) : (
          <>
            <p className="mb-5 text-gray-600">
              Showing {plans.length} subscription plan(s)
            </p>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {plans.map((plan) => (
                <div
                  key={plan._id}
                  className="overflow-hidden rounded-xl bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
                >
                  {plan.image ? (
                    <img
                      src={plan.image}
                      alt={plan.name}
                      className="h-48 w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-48 items-center justify-center bg-pink-50">
                      <Utensils
                        size={55}
                        className="text-tiffin-primary"
                      />
                    </div>
                  )}

                  <div className="p-5">
                    <div className="mb-3 flex items-start justify-between gap-2">
                      <h2 className="text-xl font-bold text-tiffin-secondary">
                        {plan.name}
                      </h2>

                      <span className="shrink-0 rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700">
                        Active
                      </span>
                    </div>

                    <p className="mb-4 line-clamp-2 text-sm text-gray-600">
                      {plan.description || "Homemade food subscription plan."}
                    </p>

                    <div className="mb-4 space-y-2 text-sm text-gray-600">
                      <p className="flex items-center gap-2">
                        <CalendarDays size={17} className="text-tiffin-primary" />
                        {formatText(plan.planType)} Plan · {plan.durationDays} Days
                      </p>

                      <p className="flex items-center gap-2">
                        <Utensils size={17} className="text-tiffin-primary" />
                        {formatText(plan.mealType)} · {formatText(plan.foodType)}
                      </p>

                      <p className="flex items-center gap-2">
                        <MapPin size={17} className="text-tiffin-primary" />
                        {plan.deliveryAvailable ? "Delivery" : ""}
                        {plan.deliveryAvailable && plan.pickupAvailable ? " & " : ""}
                        {plan.pickupAvailable ? "Pickup" : ""}
                      </p>
                    </div>

                    <div className="mb-5 flex items-center justify-between border-t border-gray-100 pt-4">
                      <div>
                        <p className="text-xs text-gray-500">Subscription Price</p>
                        <p className="flex items-center text-2xl font-bold text-tiffin-primary">
                          <IndianRupee size={20} />
                          {Number(plan.price).toLocaleString("en-IN")}
                        </p>
                      </div>

                      <span className="text-xs text-gray-500">
                        {plan.mealsPerWeek} meals/week
                      </span>
                    </div>

                    <Link
                      to={`/subscription-plans/${plan._id}`}
                      className="block rounded-lg bg-tiffin-primary py-3 text-center font-semibold text-white hover:opacity-90"
                    >
                      View Plan Details
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default BrowseSubscriptionPlansPage;