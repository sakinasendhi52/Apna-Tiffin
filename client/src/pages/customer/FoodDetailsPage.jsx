import { useEffect, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import {
  ArrowLeft,
  Clock,
  MapPin,
  ShoppingBag,
  Utensils,
  Truck,
  Store,
  AlertCircle,
  Leaf,
  ChefHat,
} from "lucide-react";

import api from "../../services/api";

function FoodDetailsPage() {
  const { foodItemId } = useParams();
  const navigate = useNavigate();

  const [food, setFood] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchFoodDetails = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get(`/food/${foodItemId}`);

        if (response.data.success) {
          setFood(response.data.foodItem || response.data.data);
        } else {
          setError("Unable to load food details.");
        }
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Something went wrong while loading food details."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchFoodDetails();
  }, [foodItemId]);

  const handleOrderNow = () => {
    if (!localStorage.getItem("token")) {
      navigate("/login");
      return;
    }

    navigate(`/checkout/${food._id}`);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-tiffin-background">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-tiffin-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-tiffin-secondary font-medium">
            Loading food details...
          </p>
        </div>
      </div>
    );
  }

  if (error || !food) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-tiffin-background px-4">
        <div className="bg-white rounded-2xl shadow-md p-8 text-center max-w-md w-full">
          <AlertCircle size={45} className="text-red-500 mx-auto mb-4" />

          <h2 className="text-xl font-bold text-tiffin-secondary mb-2">
            Food Not Found
          </h2>

          <p className="text-gray-500 mb-6">
            {error || "This food item is currently unavailable."}
          </p>

          <Link
            to="/browse-food"
            className="inline-flex items-center gap-2 bg-tiffin-primary text-white px-6 py-3 rounded-xl hover:bg-tiffin-secondary"
          >
            <ArrowLeft size={18} />
            Back to Browse Food
          </Link>
        </div>
      </div>
    );
  }

  const provider = food.provider;
  console.log("COMPLETE PROVIDER DATA:", food.provider);

  const isAvailable =
    food.isAvailable === true &&
    food.moderationStatus === "approved" &&
    provider?.isAvailable === true &&
    provider?.isAcceptingOrders === true;

  const foodTypeLabel = {
    veg: "Vegetarian",
    non_veg: "Non-Vegetarian",
    vegan: "Vegan",
    jain: "Jain",
  };

  return (
    <div className="min-h-screen bg-tiffin-background py-10 px-4">
      <div className="max-w-6xl mx-auto">

        {/* Back Button */}
        <Link
          to="/browse-food"
          className="inline-flex items-center gap-2 text-tiffin-primary font-semibold mb-8 hover:text-tiffin-orange"
        >
          <ArrowLeft size={19} />
          Back to Browse Food
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">

          {/* Food Image */}
          <div>
            <div className="bg-white rounded-3xl overflow-hidden shadow-sm">
              <img
                src={
                  food.image ||
                  "https://placehold.co/800x600?text=Food+Image"
                }
                alt={food.name}
                className="w-full h-87.5 md:h-120 object-cover"
              />
            </div>
          </div>

          {/* Food Information */}
          <div className="flex flex-col">

            {/* Category */}
            <span className="text-tiffin-orange font-semibold uppercase tracking-wider text-sm mb-3">
              {food.category?.name || "Homemade Food"}
            </span>

            <h1 className="text-3xl md:text-4xl font-bold text-tiffin-secondary mb-4">
              {food.name}
            </h1>

            {/* Price */}
            <div className="text-3xl font-bold text-tiffin-primary mb-5">
              ₹{food.price}
              <span className="text-sm text-gray-500 font-normal ml-2">
                / serving
              </span>
            </div>

            {/* Description */}
            <p className="text-gray-600 leading-7 mb-6">
              {food.description || "Freshly prepared homemade food."}
            </p>

            {/* Food Information Cards */}
            <div className="grid grid-cols-2 gap-4 mb-6">

              <div className="bg-white rounded-xl p-4 shadow-sm">
                <div className="flex items-center gap-2 text-tiffin-primary mb-2">
                  <Leaf size={19} />
                  <span className="font-semibold text-sm">Food Type</span>
                </div>

                <p className="text-gray-600 text-sm">
                  {foodTypeLabel[food.foodType] || food.foodType}
                </p>
              </div>

              <div className="bg-white rounded-xl p-4 shadow-sm">
                <div className="flex items-center gap-2 text-tiffin-primary mb-2">
                  <Utensils size={19} />
                  <span className="font-semibold text-sm">Meal Type</span>
                </div>

                <p className="text-gray-600 text-sm capitalize">
                  {food.mealType || "Other"}
                </p>
              </div>

              <div className="bg-white rounded-xl p-4 shadow-sm">
                <div className="flex items-center gap-2 text-tiffin-primary mb-2">
                  <Clock size={19} />
                  <span className="font-semibold text-sm">Preparation</span>
                </div>

                <p className="text-gray-600 text-sm">
                  {food.preparationTime
                    ? `${food.preparationTime} minutes`
                    : "Not specified"}
                </p>
              </div>

              <div className="bg-white rounded-xl p-4 shadow-sm">
                <div className="flex items-center gap-2 text-tiffin-primary mb-2">
                  <ChefHat size={19} />
                  <span className="font-semibold text-sm">Daily Capacity</span>
                </div>

                <p className="text-gray-600 text-sm">
                  {food.dailyCapacity ?? "Not specified"} meals
                </p>
              </div>

            </div>

            {/* Provider Information */}
            <div className="bg-white rounded-2xl p-5 shadow-sm mb-6">
              <h3 className="text-lg font-bold text-tiffin-secondary mb-4">
                Homemade By
              </h3>

              <div className="flex items-start gap-3">
                <div className="w-12 h-12 bg-tiffin-pink/30 rounded-full flex items-center justify-center">
                  <ChefHat className="text-tiffin-primary" size={24} />
                </div>

                <div>
                  <p className="font-semibold text-tiffin-secondary">
                    {provider?.businessName || "Home Kitchen"}
                  </p>

                  <p className="text-sm text-gray-500 flex items-center gap-1 mt-1">
                    <MapPin size={15} />
                    {[
                      provider?.address?.locality,
                      provider?.address?.city,
                    ]
                      .filter(Boolean)
                      .join(", ") || "Location not specified"}
                  </p>

                  {provider?.verificationStatus === "approved" && (
                    <span className="inline-block mt-2 text-xs font-semibold text-green-700 bg-green-100 px-3 py-1 rounded-full">
                      Verified Provider
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Delivery and Pickup */}
            <div className="flex flex-wrap gap-4 mb-6">

              {provider?.deliveryAvailable && (
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Truck size={19} className="text-tiffin-primary" />
                  Delivery Available
                </div>
              )}

              {provider?.pickupAvailable && (
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Store size={19} className="text-tiffin-primary" />
                  Pickup Available
                </div>
              )}

            </div>

            {/* Ingredients */}
            {food.ingredients?.length > 0 && (
              <div className="mb-5">
                <h3 className="font-bold text-tiffin-secondary mb-2">
                  Ingredients
                </h3>

                <div className="flex flex-wrap gap-2">
                  {food.ingredients.map((ingredient, index) => (
                    <span
                      key={index}
                      className="bg-white text-gray-600 text-sm px-3 py-2 rounded-lg"
                    >
                      {ingredient}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Allergens */}
            {food.allergens?.length > 0 && (
              <div className="bg-orange-50 border border-orange-200 rounded-xl p-4 mb-6">
                <p className="font-semibold text-orange-800 mb-1">
                  Allergen Information
                </p>

                <p className="text-sm text-orange-700">
                  Contains or may contain: {food.allergens.join(", ")}
                </p>
              </div>
            )}

            {/* Order Button */}
            <button
              onClick={handleOrderNow}
              disabled={!isAvailable}
              className={`w-full flex items-center justify-center gap-3 py-4 rounded-xl font-bold text-lg transition ${
                isAvailable
                  ? "bg-tiffin-primary text-white hover:bg-tiffin-secondary shadow-lg"
                  : "bg-gray-300 text-gray-500 cursor-not-allowed"
              }`}
            >
              <ShoppingBag size={21} />

              {isAvailable ? "Order Now" : "Currently Unavailable"}
            </button>

            <p className="text-xs text-gray-400 text-center mt-3">
              Fresh homemade food, prepared with care.
            </p>

          </div>
        </div>
      </div>
    </div>
  );
}

export default FoodDetailsPage;