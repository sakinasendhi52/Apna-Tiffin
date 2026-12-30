import { useEffect, useState } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  CalendarDays,
  Clock,
  Utensils,
  Truck,
  Store,
  IndianRupee,
  UserCircle,
  CheckCircle,
} from "lucide-react";
import api from "../../services/api";

function SubscriptionPlanDetailsPage() {
  const { planId } = useParams();
  const navigate = useNavigate();

  const [plan, setPlan] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchPlanDetails = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get(
          `/subscription-plans/${planId}`
        );

        const result =
          response.data?.data ||
          response.data?.plan ||
          response.data;

        setPlan(result);
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Unable to load subscription plan details."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchPlanDetails();
  }, [planId]);

  const formatText = (value) => {
    if (!value) return "Not specified";

    return String(value)
      .replaceAll("_", " ")
      .replaceAll("-", " ")
      .replace(/\b\w/g, (letter) => letter.toUpperCase());
  };

  const handleSubscribe = () => {
    if (!localStorage.getItem("token")) {
      navigate("/login", {
        state: {
          from: `/subscription-checkout/${planId}`,
        },
      });
      return;
    }

    navigate(`/subscription-checkout/${planId}`);
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-tiffin-background">
        <p className="text-lg font-medium text-tiffin-secondary">
          Loading subscription details...
        </p>
      </div>
    );
  }

  if (error || !plan) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-tiffin-background px-4 text-center">
        <h2 className="text-2xl font-bold text-tiffin-secondary">
          Subscription Plan Not Found
        </h2>

        <p className="mt-3 text-gray-600">
          {error || "This subscription plan is unavailable."}
        </p>

        <Link
          to="/subscription-plans"
          className="mt-6 rounded-lg bg-tiffin-primary px-6 py-3 font-semibold text-white"
        >
          Back to Subscription Plans
        </Link>
      </div>
    );
  }

  const provider = plan.providerProfile || {};

  const foodItems = Array.isArray(plan.foodItems)
    ? plan.foodItems
    : [];

  const availableDays = Array.isArray(plan.availableDays)
    ? plan.availableDays
    : [];

  return (
    <div className="min-h-screen bg-tiffin-background px-4 py-10">
      <div className="mx-auto max-w-6xl">

        <Link
          to="/subscription-plans"
          className="mb-6 inline-flex items-center gap-2 font-semibold text-tiffin-primary hover:underline"
        >
          <ArrowLeft size={18} />
          Back to Subscription Plans
        </Link>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">

          {/* Main Plan Details */}
          <div className="space-y-6 lg:col-span-2">

            {/* Plan Image and Description */}
            <div className="overflow-hidden rounded-2xl bg-white shadow-sm">
              {plan.image ? (
                <img
                  src={plan.image}
                  alt={plan.name}
                  className="h-72 w-full object-cover"
                />
              ) : (
                <div className="flex h-72 items-center justify-center bg-pink-50">
                  <Utensils
                    size={75}
                    className="text-tiffin-primary"
                  />
                </div>
              )}

              <div className="p-6">
                <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700">
                  Available
                </span>

                <h1 className="mt-4 text-3xl font-bold text-tiffin-secondary">
                  {plan.name}
                </h1>

                <p className="mt-3 leading-7 text-gray-600">
                  {plan.description ||
                    "Enjoy fresh homemade meals with this subscription plan."}
                </p>
              </div>
            </div>

            {/* Subscription Information */}
            <div className="rounded-2xl bg-white p-6 shadow-sm">
              <h2 className="mb-5 text-xl font-bold text-tiffin-secondary">
                Subscription Information
              </h2>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

                <div className="flex items-center gap-3">
                  <CalendarDays
                    className="text-tiffin-primary"
                    size={22}
                  />
                  <div>
                    <p className="text-sm text-gray-500">
                      Plan Type
                    </p>
                    <p className="font-semibold">
                      {formatText(plan.planType)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <Clock
                    className="text-tiffin-primary"
                    size={22}
                  />
                  <div>
                    <p className="text-sm text-gray-500">
                      Duration
                    </p>
                    <p className="font-semibold">
                      {plan.durationDays} Days
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <Utensils
                    className="text-tiffin-primary"
                    size={22}
                  />
                  <div>
                    <p className="text-sm text-gray-500">
                      Meal Type
                    </p>
                    <p className="font-semibold">
                      {formatText(plan.mealType)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <CheckCircle
                    className="text-tiffin-primary"
                    size={22}
                  />
                  <div>
                    <p className="text-sm text-gray-500">
                      Food Preference
                    </p>
                    <p className="font-semibold">
                      {formatText(plan.foodType)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <CalendarDays
                    className="text-tiffin-primary"
                    size={22}
                  />
                  <div>
                    <p className="text-sm text-gray-500">
                      Meals Per Week
                    </p>
                    <p className="font-semibold">
                      {plan.mealsPerWeek || "Not specified"}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <UserCircle
                    className="text-tiffin-primary"
                    size={22}
                  />
                  <div>
                    <p className="text-sm text-gray-500">
                      Maximum Subscribers
                    </p>
                    <p className="font-semibold">
                      {plan.maxSubscribers || "Not specified"}
                    </p>
                  </div>
                </div>

              </div>
            </div>

            {/* Available Days */}
            <div className="rounded-2xl bg-white p-6 shadow-sm">
              <h2 className="mb-4 text-xl font-bold text-tiffin-secondary">
                Available Days
              </h2>

              {availableDays.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {availableDays.map((day) => (
                    <span
                      key={day}
                      className="rounded-full bg-pink-50 px-4 py-2 text-sm font-medium capitalize text-tiffin-primary"
                    >
                      {day}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500">
                  No specific days provided.
                </p>
              )}
            </div>

            {/* Included Food Items */}
            <div className="rounded-2xl bg-white p-6 shadow-sm">
              <h2 className="mb-5 text-xl font-bold text-tiffin-secondary">
                Included Food Items
              </h2>

              {foodItems.length === 0 ? (
                <p className="text-gray-500">
                  Food item details are not available.
                </p>
              ) : (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {foodItems.map((food) => (
                    <div
                      key={food._id || food}
                      className="overflow-hidden rounded-xl border border-gray-100"
                    >
                      {food.image ? (
                        <img
                          src={food.image}
                          alt={food.name}
                          className="h-36 w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-36 items-center justify-center bg-pink-50">
                          <Utensils
                            size={40}
                            className="text-tiffin-primary"
                          />
                        </div>
                      )}

                      <div className="p-3">
                        <h3 className="font-semibold text-tiffin-secondary">
                          {food.name || "Food Item"}
                        </h3>

                        {food.price !== undefined && (
                          <p className="mt-1 text-sm text-gray-500">
                            ₹{food.price}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

          </div>

          {/* Right Sidebar */}
          <div className="space-y-6">

            {/* Price and Subscribe Button */}
            <div className="sticky top-24 rounded-2xl bg-white p-6 shadow-sm">
              <p className="text-sm text-gray-500">
                Total Subscription Price
              </p>

              <div className="mt-2 flex items-center text-3xl font-bold text-tiffin-primary">
                <IndianRupee size={27} />
                {Number(plan.price).toLocaleString("en-IN")}
              </div>

              <p className="mt-2 text-sm text-gray-500">
                For {plan.durationDays} days
              </p>

              <div className="my-5 border-t border-gray-100" />

              <h3 className="mb-3 font-bold text-tiffin-secondary">
                Fulfilment Options
              </h3>

              <div className="space-y-3 text-sm">

                <p className="flex items-center gap-3">
                  <Truck
                    size={19}
                    className="text-tiffin-primary"
                  />
                  {plan.deliveryAvailable
                    ? "Home Delivery Available"
                    : "Home Delivery Not Available"}
                </p>

                <p className="flex items-center gap-3">
                  <Store
                    size={19}
                    className="text-tiffin-primary"
                  />
                  {plan.pickupAvailable
                    ? "Self Pickup Available"
                    : "Self Pickup Not Available"}
                </p>

              </div>

              <button
                type="button"
                onClick={handleSubscribe}
                disabled={
                  !plan.deliveryAvailable &&
                  !plan.pickupAvailable
                }
                className="mt-6 w-full rounded-xl bg-tiffin-primary py-3 font-bold text-white hover:bg-tiffin-secondary disabled:cursor-not-allowed disabled:opacity-50"
              >
                Subscribe Now
              </button>

              <p className="mt-3 text-center text-xs text-gray-500">
                Review your subscription details on the next page.
              </p>
            </div>

            {/* Provider Information */}
            <div className="rounded-2xl bg-white p-6 shadow-sm">
              <h3 className="mb-4 font-bold text-tiffin-secondary">
                About the Provider
              </h3>

              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-pink-50">
                  <UserCircle
                    size={30}
                    className="text-tiffin-primary"
                  />
                </div>

                <div>
                  <p className="font-semibold text-tiffin-secondary">
                    {provider.businessName ||
                      provider.user?.name ||
                      "Home Food Provider"}
                  </p>

                  <p className="text-xs text-gray-500">
                    Verified Provider
                  </p>
                </div>
              </div>

              {provider.description && (
                <p className="mt-4 text-sm leading-6 text-gray-600">
                  {provider.description}
                </p>
              )}
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}

export default SubscriptionPlanDetailsPage;