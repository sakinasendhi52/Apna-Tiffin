import { useEffect, useState, useCallback } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  CalendarDays,
  Clock,
  IndianRupee,
  MapPin,
  Package,
  RefreshCw,
  Truck,
  User,
  CalendarCheck,
  History,
  UtensilsCrossed,
} from "lucide-react";
import api from "../../services/api";

const formatDate = (date) => {
  if (!date) return "Not available";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
};

const formatLabel = (value) => {
  if (!value) return "Not specified";

  return value
    .replaceAll("_", " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
};

const statusStyles = {
  pending: "bg-yellow-100 text-yellow-800",
  active: "bg-green-100 text-green-800",
  paused: "bg-orange-100 text-orange-800",
  cancelled: "bg-red-100 text-red-800",
  rejected: "bg-red-100 text-red-800",
  completed: "bg-blue-100 text-blue-800",
};

export default function MySubscriptionDetailsPage() {
  const { subscriptionId } = useParams();

  const [subscription, setSubscription] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [skipDate, setSkipDate] = useState("");
  const [skipMealType, setSkipMealType] = useState("lunch");
  const [skipReason, setSkipReason] = useState("");
  const [skipping, setSkipping] = useState(false);
  const [skipError, setSkipError] = useState("");
  const [skipSuccess, setSkipSuccess] = useState("");

  const fetchSubscription = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get(
        `/subscriptions/${subscriptionId}`
      );

      const data = response.data.subscription;
      setSubscription(data);

      const mealType = data.planSnapshot?.mealType;

      if (mealType && mealType !== "all_meals") {
        setSkipMealType(mealType);
      } else {
        setSkipMealType("lunch");
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load subscription details."
      );
    } finally {
      setLoading(false);
    }
  }, [subscriptionId]);

  useEffect(() => {
    fetchSubscription();
  }, [fetchSubscription]);

  const handleSkipMeal = async (e) => {
    e.preventDefault();

    setSkipError("");
    setSkipSuccess("");

    if (!skipDate) {
      setSkipError("Please select a date.");
      return;
    }

    try {
      setSkipping(true);

      await api.post(
        `/subscriptions/${subscriptionId}/skip-meal`,
        {
          date: skipDate,
          mealType: skipMealType,
          reason: skipReason.trim(),
        }
      );

      setSkipSuccess("Meal skipped successfully.");
      setSkipDate("");
      setSkipReason("");

      await fetchSubscription();
    } catch (err) {
      setSkipError(
        err.response?.data?.message ||
          "Unable to skip this meal. Please try again."
      );
    } finally {
      setSkipping(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <p className="text-tiffin-secondary font-medium">
          Loading subscription details...
        </p>
      </div>
    );
  }

  if (error || !subscription) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <p className="text-red-600 mb-5">
          {error || "Subscription not found."}
        </p>

        <Link
          to="/my-subscriptions"
          className="inline-flex items-center gap-2 bg-tiffin-primary text-white px-5 py-3 rounded-lg"
        >
          <ArrowLeft size={18} />
          Back to My Subscriptions
        </Link>
      </div>
    );
  }

  const plan = subscription.planSnapshot || {};
  const provider = subscription.providerProfile;
  const address = subscription.deliveryAddress;

  const availableMealTypes =
    plan.mealType === "all_meals"
      ? ["breakfast", "lunch", "dinner", "snacks", "all_meals"]
      : [plan.mealType || "lunch"];

  return (
    <div className="min-h-screen bg-tiffin-background px-4 py-8">
      <div className="max-w-5xl mx-auto">
        <Link
          to="/my-subscriptions"
          className="inline-flex items-center gap-2 text-tiffin-primary font-semibold mb-6 hover:underline"
        >
          <ArrowLeft size={18} />
          Back to My Subscriptions
        </Link>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          {/* Header */}
          <div className="p-6 md:p-8 border-b border-gray-100 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <p className="text-sm text-gray-500 mb-2">
                Subscription Details
              </p>

              <h1 className="text-2xl md:text-3xl font-bold text-tiffin-secondary">
                {plan.name || "Tiffin Subscription"}
              </h1>

              <p className="text-sm text-gray-500 mt-2">
                Subscription ID: {subscription._id}
              </p>
            </div>

            <span
              className={`px-4 py-2 rounded-full text-sm font-semibold capitalize w-fit ${
                statusStyles[subscription.status] ||
                "bg-gray-100 text-gray-700"
              }`}
            >
              {formatLabel(subscription.status)}
            </span>
          </div>

          {/* Plan and Schedule */}
          <div className="p-6 md:p-8 grid grid-cols-1 md:grid-cols-2 gap-6">
            <section className="space-y-4">
              <h2 className="text-lg font-bold text-tiffin-secondary">
                Plan Information
              </h2>

              <div className="flex items-center gap-3">
                <Package className="text-tiffin-primary" />
                <div>
                  <p className="text-sm text-gray-500">Plan Type</p>
                  <p className="font-medium">{formatLabel(plan.planType)}</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Clock className="text-tiffin-primary" />
                <div>
                  <p className="text-sm text-gray-500">Meal Type</p>
                  <p className="font-medium">{formatLabel(plan.mealType)}</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <RefreshCw className="text-tiffin-primary" />
                <div>
                  <p className="text-sm text-gray-500">Food Preference</p>
                  <p className="font-medium">{formatLabel(plan.foodType)}</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <IndianRupee className="text-tiffin-primary" />
                <div>
                  <p className="text-sm text-gray-500">Subscription Price</p>
                  <p className="font-bold text-lg">
                    ₹{subscription.totalPrice ?? plan.price ?? 0}
                  </p>
                </div>
              </div>
            </section>

            <section className="space-y-4">
              <h2 className="text-lg font-bold text-tiffin-secondary">
                Subscription Schedule
              </h2>

              <div className="flex items-center gap-3">
                <CalendarDays className="text-tiffin-primary" />
                <div>
                  <p className="text-sm text-gray-500">Start Date</p>
                  <p className="font-medium">
                    {formatDate(subscription.startDate)}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <CalendarDays className="text-tiffin-primary" />
                <div>
                  <p className="text-sm text-gray-500">End Date</p>
                  <p className="font-medium">
                    {formatDate(subscription.endDate)}
                  </p>
                </div>
              </div>

              <div>
                <p className="text-sm text-gray-500 mb-2">
                  Selected Days
                </p>

                <div className="flex flex-wrap gap-2">
                  {subscription.selectedDays?.length ? (
                    subscription.selectedDays.map((day) => (
                      <span
                        key={day}
                        className="px-3 py-1 bg-pink-50 text-tiffin-primary rounded-full text-sm capitalize"
                      >
                        {day}
                      </span>
                    ))
                  ) : (
                    <span className="text-gray-500">Not specified</span>
                  )}
                </div>
              </div>

              <div>
                <p className="text-sm text-gray-500">Fulfillment Method</p>
                <p className="font-medium flex items-center gap-2 mt-1">
                  {subscription.fulfillmentMethod === "delivery" ? (
                    <Truck size={18} />
                  ) : (
                    <Package size={18} />
                  )}
                  {formatLabel(subscription.fulfillmentMethod)}
                </p>
              </div>
            </section>
          </div>

          {/* Provider and Payment */}
          <div className="px-6 md:px-8 pb-8 grid grid-cols-1 md:grid-cols-2 gap-6">
            <section className="bg-gray-50 rounded-xl p-5">
              <h2 className="font-bold text-tiffin-secondary mb-4">
                Provider Information
              </h2>

              <div className="flex items-center gap-3">
                <User className="text-tiffin-primary" />
                <div>
                  <p className="text-sm text-gray-500">Provider</p>
                  <p className="font-medium">
                    {provider?.businessName ||
                      "Provider information unavailable"}
                  </p>
                </div>
              </div>
            </section>

            <section className="bg-gray-50 rounded-xl p-5">
              <h2 className="font-bold text-tiffin-secondary mb-4">
                Payment Information
              </h2>

              <p className="text-sm text-gray-500">Payment Status</p>
              <p className="font-semibold capitalize mt-1">
                {formatLabel(subscription.paymentStatus)}
              </p>

              <p className="text-sm text-gray-500 mt-3">Amount Paid</p>
              <p className="font-semibold">
                ₹{subscription.paidAmount || 0}
              </p>
            </section>
          </div>

          {/* Delivery Address */}
          {subscription.fulfillmentMethod === "delivery" && address && (
            <div className="px-6 md:px-8 pb-8">
              <section className="bg-gray-50 rounded-xl p-5">
                <h2 className="font-bold text-tiffin-secondary mb-4 flex items-center gap-2">
                  <MapPin size={19} />
                  Delivery Address
                </h2>

                <p className="font-medium">{address.fullName}</p>
                <p className="text-gray-600">{address.phone}</p>
                <p className="text-gray-600">{address.addressLine}</p>

                {address.landmark && (
                  <p className="text-gray-600">
                    Landmark: {address.landmark}
                  </p>
                )}

                <p className="text-gray-600">
                  {address.city}, {address.state} - {address.pincode}
                </p>
              </section>
            </div>
          )}

          {/* Special Instructions */}
          {subscription.specialInstructions && (
            <div className="px-6 md:px-8 pb-8">
              <section className="bg-gray-50 rounded-xl p-5">
                <h2 className="font-bold text-tiffin-secondary mb-2">
                  Special Instructions
                </h2>
                <p className="text-gray-600">
                  {subscription.specialInstructions}
                </p>
              </section>
            </div>
          )}

          {/* Skip Meal Form */}
          {subscription.status === "active" && (
            <div className="px-6 md:px-8 pb-8">
              <section className="border border-pink-100 rounded-xl p-5 md:p-6">
                <h2 className="font-bold text-tiffin-secondary text-lg mb-2 flex items-center gap-2">
                  <UtensilsCrossed className="text-tiffin-primary" />
                  Skip a Meal
                </h2>

                <p className="text-sm text-gray-500 mb-5">
                  Select a scheduled date to skip a meal. Please follow your
                  provider's cutoff policy.
                </p>

                {skipError && (
                  <div className="bg-red-50 border border-red-200 text-red-700 p-3 rounded-lg mb-4 text-sm">
                    {skipError}
                  </div>
                )}

                {skipSuccess && (
                  <div className="bg-green-50 border border-green-200 text-green-700 p-3 rounded-lg mb-4 text-sm">
                    {skipSuccess}
                  </div>
                )}

                <form onSubmit={handleSkipMeal} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Meal Date
                      </label>

                      <input
                        type="date"
                        value={skipDate}
                        onChange={(e) => setSkipDate(e.target.value)}
                        min={new Date().toLocaleDateString("en-CA")}
                        max={
                          subscription.endDate
                            ? new Date(subscription.endDate)
                                .toISOString()
                                .split("T")[0]
                            : undefined
                        }
                        required
                        className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-tiffin-primary"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Meal Type
                      </label>

                      <select
                        value={skipMealType}
                        onChange={(e) => setSkipMealType(e.target.value)}
                        required
                        className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-tiffin-primary"
                      >
                        {availableMealTypes.map((meal) => (
                          <option key={meal} value={meal}>
                            {formatLabel(meal)}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Reason (Optional)
                    </label>

                    <textarea
                      rows="3"
                      value={skipReason}
                      onChange={(e) => setSkipReason(e.target.value)}
                      placeholder="Tell the provider why you want to skip this meal..."
                      className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-tiffin-primary"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={skipping}
                    className="inline-flex items-center justify-center gap-2 bg-tiffin-primary text-white px-6 py-3 rounded-lg hover:opacity-90 disabled:opacity-50"
                  >
                    {skipping ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        Processing...
                      </>
                    ) : (
                      <>
                        <CalendarCheck className="w-4 h-4" />
                        Skip Meal
                      </>
                    )}
                  </button>
                </form>
              </section>
            </div>
          )}

          {/* Pause History */}
          <div className="px-6 md:px-8 pb-8">
            <section className="bg-gray-50 rounded-xl p-5">
              <h2 className="font-bold text-tiffin-secondary mb-4 flex items-center gap-2">
                <History className="text-tiffin-primary" />
                Pause History
              </h2>

              {subscription.pauseHistory?.length > 0 ? (
                <div className="space-y-4">
                  {subscription.pauseHistory.map((item) => (
                    <div
                      key={item._id || item.startDate}
                      className="border-l-4 border-blue-400 pl-4 py-1"
                    >
                      <p className="font-semibold text-gray-800">
                        Paused: {formatDate(item.startDate)}
                      </p>

                      <p className="text-sm text-gray-600 mt-1">
                        Resumed:{" "}
                        {item.resumedAt
                          ? formatDate(item.resumedAt)
                          : "Not resumed yet"}
                      </p>

                      {item.reason && (
                        <p className="text-sm text-gray-600 mt-1">
                          Reason: {item.reason}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-gray-500">
                  No pause history available.
                </p>
              )}
            </section>
          </div>

          {/* Skipped Meals History */}
          <div className="px-6 md:px-8 pb-8">
            <section className="bg-gray-50 rounded-xl p-5">
              <h2 className="font-bold text-tiffin-secondary mb-4 flex items-center gap-2">
                <CalendarCheck className="text-tiffin-primary" />
                Skipped Meals
              </h2>

              {subscription.skippedMeals?.length > 0 ? (
                <div className="space-y-4">
                  {subscription.skippedMeals.map((item) => (
                    <div
                      key={item._id || item.date}
                      className="border-l-4 border-pink-400 pl-4 py-1"
                    >
                      <p className="font-semibold text-gray-800">
                        {formatLabel(item.mealType)} — {formatDate(item.date)}
                      </p>

                      {item.reason && (
                        <p className="text-sm text-gray-600 mt-1">
                          Reason: {item.reason}
                        </p>
                      )}

                      {item.createdAt && (
                        <p className="text-xs text-gray-400 mt-1">
                          Requested on: {formatDate(item.createdAt)}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-gray-500">
                  No meals have been skipped.
                </p>
              )}
            </section>
          </div>

          {/* Special Instructions and Created Date */}
          <div className="px-6 md:px-8 py-5 bg-gray-50 border-t border-gray-100">
            <p className="text-sm text-gray-500">
              Created on {formatDate(subscription.createdAt)}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}