import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  Search,
  UtensilsCrossed,
  SlidersHorizontal,
  RotateCcw,
  MapPin,
} from "lucide-react";

import api from "../../services/api";
import FoodCard from "../../components/customer/FoodCard";

const initialFilters = {
  search: "",
  city: "",
  locality: "",
  pincode: "",
  foodType: "",
  mealType: "",
  category: "",
  minPrice: "",
  maxPrice: "",
  deliveryAvailable: "",
  pickupAvailable: "",
  sort: "newest",
};

const BrowseFoodPage = () => {
  const navigate = useNavigate();

  // Food and category states
  const [foods, setFoods] = useState([]);
  const [categories, setCategories] = useState([]);

  // Filter states
  const [filters, setFilters] = useState(initialFilters);

  // Loading and error states
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Pagination state
  const [pagination, setPagination] = useState({
    page: 1,
    totalPages: 1,
    total: 0,
  });

  // Favorite states
  const [favoriteIds, setFavoriteIds] = useState([]);
  const [favoriteLoadingIds, setFavoriteLoadingIds] = useState([]);
  const [cartLoadingIds, setCartLoadingIds] = useState([]);

  // Update filter values
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFilters((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Fetch food categories
  const fetchCategories = async () => {
    try {
      const response = await api.get("/food/categories");

      if (response.data.success) {
        setCategories(response.data.data || []);
      }
    } catch (error) {
      console.error(
        "Category loading error:",
        error.response?.data || error.message
      );
    }
  };

  // Fetch food items
  // Fetch food items
  const fetchFoods = async (page = 1, appliedFilters = filters) => {
    try {
      setLoading(true);
      setError("");

      const params = {};

      Object.entries(appliedFilters).forEach(([key, value]) => {
        if (value !== "") {
          params[key] = value;
        }
      });

      params.page = page;
      params.limit = 12;

      const response = await api.get("/food", { params });

      if (response.data.success) {
        // Backend returns foodItems, not data
        setFoods(
          response.data.foodItems ||
          response.data.data ||
          []
        );

        setPagination({
          page: response.data.page || 1,
          totalPages: response.data.totalPages || 1,
          total: response.data.total || response.data.count || 0,
        });
      } else {
        setFoods([]);
        setError(response.data.message || "Unable to load food.");
      }
    } catch (err) {
      setFoods([]);
      setError(
        err.response?.data?.message ||
          "Unable to connect to the server."
      );
    } finally {
      setLoading(false);
    }
  };

  // Fetch customer's existing favorites
  const fetchFavorites = async () => {
    const token = localStorage.getItem("token");

    if (!token) {
      setFavoriteIds([]);
      return;
    }

    try {
      const response = await api.get("/favorites");

      if (response.data.success) {
        const favorites = response.data.data || [];

        const ids = favorites
          .map((favorite) => {
            return favorite.foodItem?._id || favorite.foodItem;
          })
          .filter(Boolean)
          .map(String);

        setFavoriteIds(ids);
      }
    } catch (error) {
      console.error(
        "Favorite loading error:",
        error.response?.data || error.message
      );
    }
  };

  // Add or remove favorite
  const handleToggleFavorite = async (foodItemId) => {
    const token = localStorage.getItem("token");

    // Check login
    if (!token) {
      alert("Please log in to add food to your favorites.");
      navigate("/login");
      return;
    }

    const foodId = String(foodItemId);

    // Prevent duplicate requests
    if (favoriteLoadingIds.includes(foodId)) {
      return;
    }

    setFavoriteLoadingIds((prev) => [...prev, foodId]);

    const alreadyFavorite = favoriteIds.includes(foodId);

    try {
      if (alreadyFavorite) {
        // Remove favorite
        await api.delete(`/favorites/${foodItemId}`);

        setFavoriteIds((prev) =>
          prev.filter((id) => id !== foodId)
        );
      } else {
        // Add favorite
        await api.post(`/favorites/${foodItemId}`);

        setFavoriteIds((prev) => [...prev, foodId]);
      }
    } catch (error) {
      alert(
        error.response?.data?.message ||
          "Unable to update favorites. Please try again."
      );
    } finally {
      setFavoriteLoadingIds((prev) =>
        prev.filter((id) => id !== foodId)
      );
    }
  };

  // Add food item to cart
  const handleAddToCart = async (foodItemId) => {
    const token = localStorage.getItem("token");

    if (!token) {
      alert("Please log in to add food to your cart.");
      navigate("/login");
      return;
    }

    const foodId = String(foodItemId);

    if (cartLoadingIds.includes(foodId)) {
      return;
    }

    setCartLoadingIds((prev) => [...prev, foodId]);

    try {
      const response = await api.post("/cart/items", {
        foodItemId,
        quantity: 1,
      });

      if (response.data.success) {
        alert("Food item added to your cart successfully!");
      }
    } catch (error) {
      alert(
        error.response?.data?.message ||
          "Unable to add food to cart. Please try again."
      );
    } finally {
      setCartLoadingIds((prev) =>
        prev.filter((id) => id !== foodId)
      );
    }
  };

  // Initial loading
  useEffect(() => {
    fetchFoods(1, initialFilters);
    fetchCategories();
    fetchFavorites();
  }, []);

  // Search and apply filters
  const handleSubmit = (e) => {
    e.preventDefault();
    fetchFoods(1, filters);
  };

  // Reset filters
  const handleReset = () => {
    setFilters(initialFilters);
    fetchFoods(1, initialFilters);
  };

  // Pagination
  const handlePageChange = (page) => {
    fetchFoods(page, filters);

    window.scrollTo({
      top: 400,
      behavior: "smooth",
    });
  };

  return (
    <div className="min-h-screen bg-tiffin-background">

      {/* HERO SECTION */}
      <section className="bg-tiffin-secondary text-white py-16 px-5">
        <div className="max-w-7xl mx-auto text-center">

          <UtensilsCrossed size={42} className="mx-auto mb-5" />

          <h1 className="text-3xl md:text-5xl font-bold">
            Discover Homemade Food
          </h1>

          <p className="mt-4 text-white/75 max-w-2xl mx-auto">
            Explore delicious homemade meals prepared with care
            by local home cooks.
          </p>

          {/* SEARCH */}
          <form
            onSubmit={handleSubmit}
            className="max-w-2xl mx-auto mt-8 flex bg-white rounded-xl overflow-hidden"
          >
            <div className="flex items-center pl-4 text-gray-400">
              <Search size={20} />
            </div>

            <input
              type="text"
              name="search"
              value={filters.search}
              onChange={handleChange}
              placeholder="Search thali, paratha, homemade food..."
              className="flex-1 min-w-0 px-4 py-4 text-gray-800 outline-none"
            />

            <button
              type="submit"
              disabled={loading}
              className="bg-tiffin-primary text-white px-6 font-semibold hover:bg-tiffin-orange disabled:opacity-50"
            >
              Search
            </button>
          </form>

        </div>
      </section>

      {/* MAIN CONTENT */}
      <section className="max-w-7xl mx-auto px-5 py-14">

        <div className="mb-9">
          <h2 className="text-2xl md:text-3xl font-bold text-tiffin-secondary">
            Homemade Food Near You
          </h2>

          <p className="text-gray-500 mt-2">
            Discover fresh meals from verified home cooks.
          </p>
        </div>

        <div className="grid lg:grid-cols-4 gap-8">

          {/* FILTER SIDEBAR */}
          <aside className="lg:col-span-1">
            <form
              onSubmit={handleSubmit}
              className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 space-y-6"
            >

              <div className="flex justify-between items-center">
                <h3 className="font-bold text-lg text-tiffin-secondary flex items-center gap-2">
                  <SlidersHorizontal size={19} />
                  Filters
                </h3>

                <button
                  type="button"
                  onClick={handleReset}
                  className="text-xs text-tiffin-primary font-semibold flex items-center gap-1"
                >
                  <RotateCcw size={13} />
                  Reset
                </button>
              </div>

              {/* LOCATION */}
              <div>
                <h4 className="font-semibold text-sm mb-3 flex items-center gap-2">
                  <MapPin size={16} />
                  Location
                </h4>

                <div className="space-y-3">
                  <input
                    name="city"
                    value={filters.city}
                    onChange={handleChange}
                    placeholder="City"
                    className="filter-input"
                  />

                  <input
                    name="locality"
                    value={filters.locality}
                    onChange={handleChange}
                    placeholder="Locality / Area"
                    className="filter-input"
                  />

                  <input
                    name="pincode"
                    value={filters.pincode}
                    onChange={handleChange}
                    placeholder="PIN Code"
                    maxLength={6}
                    className="filter-input"
                  />
                </div>
              </div>

              {/* FOOD TYPE */}
              <div>
                <h4 className="font-semibold text-sm mb-3">
                  Food Preference
                </h4>

                <select
                  name="foodType"
                  value={filters.foodType}
                  onChange={handleChange}
                  className="filter-input"
                >
                  <option value="">All Food Types</option>
                  <option value="veg">Vegetarian</option>
                  <option value="non_veg">Non-Vegetarian</option>
                  <option value="vegan">Vegan</option>
                  <option value="jain">Jain</option>
                </select>
              </div>

              {/* MEAL TYPE */}
              <div>
                <h4 className="font-semibold text-sm mb-3">
                  Meal Type
                </h4>

                <select
                  name="mealType"
                  value={filters.mealType}
                  onChange={handleChange}
                  className="filter-input"
                >
                  <option value="">All Meals</option>
                  <option value="breakfast">Breakfast</option>
                  <option value="lunch">Lunch</option>
                  <option value="snacks">Snacks</option>
                  <option value="dinner">Dinner</option>
                  <option value="other">Other</option>
                </select>
              </div>

              {/* CATEGORY */}
              <div>
                <h4 className="font-semibold text-sm mb-3">
                  Food Category
                </h4>

                <select
                  name="category"
                  value={filters.category}
                  onChange={handleChange}
                  className="filter-input"
                >
                  <option value="">All Categories</option>

                  {categories.map((category) => (
                    <option
                      key={category._id}
                      value={category._id}
                    >
                      {category.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* PRICE */}
              <div>
                <h4 className="font-semibold text-sm mb-3">
                  Price Range (₹)
                </h4>

                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="number"
                    name="minPrice"
                    value={filters.minPrice}
                    onChange={handleChange}
                    placeholder="Min"
                    min="0"
                    className="filter-input"
                  />

                  <input
                    type="number"
                    name="maxPrice"
                    value={filters.maxPrice}
                    onChange={handleChange}
                    placeholder="Max"
                    min="0"
                    className="filter-input"
                  />
                </div>
              </div>

              {/* DELIVERY */}
              <div>
                <h4 className="font-semibold text-sm mb-3">
                  Order Preference
                </h4>

                <select
                  name="deliveryAvailable"
                  value={filters.deliveryAvailable}
                  onChange={handleChange}
                  className="filter-input"
                >
                  <option value="">Any Delivery Option</option>
                  <option value="true">Delivery Available</option>
                  <option value="false">Delivery Not Available</option>
                </select>

                <select
                  name="pickupAvailable"
                  value={filters.pickupAvailable}
                  onChange={handleChange}
                  className="filter-input mt-3"
                >
                  <option value="">Any Pickup Option</option>
                  <option value="true">Pickup Available</option>
                  <option value="false">Pickup Not Available</option>
                </select>
              </div>

              {/* APPLY FILTERS */}
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-tiffin-primary text-white py-3 rounded-xl font-semibold hover:bg-tiffin-secondary disabled:opacity-50"
              >
                Apply Filters
              </button>

            </form>
          </aside>

          {/* FOOD RESULTS */}
          <div className="lg:col-span-3">

            <div className="flex flex-wrap justify-between items-center gap-4 mb-6">

              <p className="text-gray-500 text-sm">
                {pagination.total} food items found
              </p>

              {/* SORT */}
              <select
                name="sort"
                value={filters.sort}
                onChange={(e) => {
                  const updatedFilters = {
                    ...filters,
                    sort: e.target.value,
                  };

                  setFilters(updatedFilters);
                  fetchFoods(1, updatedFilters);
                }}
                className="filter-input max-w-48"
              >
                <option value="newest">Newest First</option>
                <option value="price_low">Price: Low to High</option>
                <option value="price_high">Price: High to Low</option>
              </select>

            </div>

            {/* LOADING */}
            {loading && (
              <div className="text-center py-16 text-tiffin-primary">
                Loading delicious food...
              </div>
            )}

            {/* ERROR */}
            {!loading && error && (
              <div className="bg-red-50 text-red-600 p-5 rounded-xl text-center">
                {error}

                <button
                  onClick={() => fetchFoods(1, filters)}
                  className="block mx-auto mt-3 font-semibold underline"
                >
                  Try Again
                </button>
              </div>
            )}

            {/* NO FOOD FOUND */}
            {!loading && !error && foods.length === 0 && (
              <div className="text-center py-16 bg-white rounded-2xl">
                <UtensilsCrossed
                  size={45}
                  className="mx-auto text-gray-300"
                />

                <h3 className="text-xl font-bold text-tiffin-secondary mt-4">
                  No Food Items Found
                </h3>

                <p className="text-gray-500 mt-2">
                  Try changing your search or filters.
                </p>
              </div>
            )}

            {/* FOOD CARDS */}
            {!loading && !error && foods.length > 0 && (
              <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-7">
                {foods.map((food) => (
                  <FoodCard
                    key={food._id}
                    food={food}
                    isFavorite={favoriteIds.includes(String(food._id))}
                    onToggleFavorite={handleToggleFavorite}
                    favoriteLoading={favoriteLoadingIds.includes(
                      String(food._id)
                    )}
                    onAddToCart={handleAddToCart}
                    cartLoading={cartLoadingIds.includes(String(food._id))}
                  />
                ))}
              </div>
            )}

            {/* PAGINATION */}
            {!loading && pagination.totalPages > 1 && (
              <div className="flex justify-center items-center gap-3 mt-10">

                <button
                  disabled={pagination.page === 1}
                  onClick={() => handlePageChange(pagination.page - 1)}
                  className="px-4 py-2 rounded-lg border disabled:opacity-40"
                >
                  Previous
                </button>

                <span className="text-sm text-gray-600">
                  Page {pagination.page} of {pagination.totalPages}
                </span>

                <button
                  disabled={pagination.page === pagination.totalPages}
                  onClick={() => handlePageChange(pagination.page + 1)}
                  className="px-4 py-2 rounded-lg border disabled:opacity-40"
                >
                  Next
                </button>

              </div>
            )}

          </div>
        </div>
      </section>
    </div>
  );
};

export default BrowseFoodPage;