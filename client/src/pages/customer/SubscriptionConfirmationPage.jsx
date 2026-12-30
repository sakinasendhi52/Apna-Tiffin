import { useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import {
  CheckCircle,
  CalendarDays,
  Clock,
  Truck,
  Store,
  IndianRupee,
  ClipboardList,
} from "lucide-react";
import api from "../../services/api";

function SubscriptionConfirmationPage() {
  const { subscriptionId } = useParams();
  const location = useLocation();

  const [subscription, setSubscription] = useState(
    location.state?.subscription || null
  );

  const [loading, setLoading] = useState(!location.state?.subscription);
  const [error, setError] = useState("");

  useEffect(() => {
    if (subscription) return;

    const fetchSubscription = async () => {
      try {
        setLoading(true);

        const response = await api.get(
          `/subscriptions/${subscriptionId}`
        );

        const result =
          response.data?.subscription ||
          response.data?.data?.subscription ||
          response.data?.data;

        setSubscription(result);
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Unable to load subscription confirmation."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchSubscription();
  }, [subscriptionId, subscription]);

  const formatDate = (date) => {
    if (!date) return "Not specified";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  const formatText = (value) => {
    if (!value) return "Not specified";

    return String(value)
      .replaceAll("_", " ")
      .replaceAll("-", " ")
      .replace(/\b\w/g, (letter) => letter.toUpperCase());
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-tiffin-background">
        <p className="font-medium text-tiffin-secondary">
          Loading confirmation...
        </p>
      </div>
    );
  }

  if (error || !subscription) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-tiffin-background px-4 text-center">
        <h2 className="text-2xl font-bold text-tiffin-secondary">
          Confirmation Not Available
        </h2>

        <p className="mt-3 text-gray-600">
          {error || "Subscription details could not be found."}
        </p>

        <Link
          to="/my-subscriptions"
          className="mt-6 rounded-lg bg-tiffin-primary px-6 py-3 font-semibold text-white"
        >
          My Subscriptions
        </Link>
      </div>
    );
  }

  const plan = subscription.planSnapshot || {};
  const address = subscription.deliveryAddress || {};

  return (
    <div className="min-h-screen bg-tiffin-background px-4 py-12">
      <div className="mx-auto max-w-3xl">

        {/* Success Message */}
        <div className="rounded-2xl bg-white p-8 text-center shadow-sm">

          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-green-100">
            <CheckCircle
              size={48}
              className="text-green-600"
            />
          </div>

          <h1 className="mt-5 text-3xl font-bold text-tiffin-secondary">
            Subscription Request Submitted!
          </h1>

          <p className="mt-3 text-gray-600">
            {location.state?.message ||
              "Your subscription request has been successfully submitted to the provider."}
          </p>

          <div className="mt-5 inline-block rounded-full bg-yellow-100 px-5 py-2 text-sm font-semibold text-yellow-800">
            Status: {formatText(subscription.status)}
          </div>

          <p className="mt-4 text-sm text-gray-500">
            Subscription ID: {subscription._id}
          </p>

        </div>

        {/* Subscription Details */}
        <div className="mt-8 rounded-2xl bg-white p-6 shadow-sm sm:p-8">

          <h2 className="mb-6 flex items-center gap-2 text-xl font-bold text-tiffin-secondary">
            <ClipboardList className="text-tiffin-primary" />
            Subscription Details
          </h2>

          <div className="space-y-5">

            <div className="flex items-start justify-between gap-4">
              <span className="text-gray-500">
                Plan Name
              </span>

              <span className="text-right font-semibold text-tiffin-secondary">
                {plan.name || "Subscription Plan"}
              </span>
            </div>

            <div className="flex items-start justify-between gap-4">
              <span className="text-gray-500">
                Plan Type
              </span>

              <span className="text-right font-semibold">
                {formatText(plan.planType)}
              </span>
            </div>

            <div className="flex items-center justify-between gap-4">
              <span className="flex items-center gap-2 text-gray-500">
                <Clock size={17} />
                Duration
              </span>

              <span className="font-semibold">
                {plan.durationDays || "-"} Days
              </span>
            </div>

            <div className="flex items-center justify-between gap-4">
              <span className="flex items-center gap-2 text-gray-500">
                <CalendarDays size={17} />
                Start Date
              </span>

              <span className="text-right font-semibold">
                {formatDate(subscription.startDate)}
              </span>
            </div>

            <div className="flex items-center justify-between gap-4">
              <span className="flex items-center gap-2 text-gray-500">
                <CalendarDays size={17} />
                End Date
              </span>

              <span className="text-right font-semibold">
                {formatDate(subscription.endDate)}
              </span>
            </div>

            <div className="border-t border-gray-100" />

            <div>
              <p className="mb-2 text-gray-500">
                Selected Subscription Days
              </p>

              <div className="flex flex-wrap gap-2">
                {(subscription.selectedDays || []).map((day) => (
                  <span
                    key={day}
                    className="rounded-full bg-pink-50 px-3 py-2 text-sm font-semibold capitalize text-tiffin-primary"
                  >
                    {day}
                  </span>
                ))}
              </div>
            </div>

            <div className="border-t border-gray-100" />

            <div className="flex items-center justify-between gap-4">
              <span className="flex items-center gap-2 text-gray-500">
                {subscription.fulfillmentMethod === "delivery" ? (
                  <Truck size={18} />
                ) : (
                  <Store size={18} />
                )}
                Fulfilment
              </span>

              <span className="font-semibold">
                {formatText(subscription.fulfillmentMethod)}
              </span>
            </div>

            {subscription.fulfillmentMethod === "delivery" && (
              <div className="rounded-xl bg-gray-50 p-4">
                <h3 className="mb-2 font-bold text-tiffin-secondary">
                  Delivery Address
                </h3>

                <p className="text-sm leading-6 text-gray-600">
                  {address.fullName}
                  <br />
                  {address.phone}
                  <br />
                  {address.addressLine}
                  {address.landmark && (
                    <>
                      <br />
                      {address.landmark}
                    </>
                  )}
                  <br />
                  {address.city}, {address.state}
                  <br />
                  PIN: {address.pincode}
                </p>
              </div>
            )}

            {subscription.specialInstructions && (
              <div>
                <p className="mb-1 text-gray-500">
                  Special Instructions
                </p>

                <p className="text-sm text-tiffin-secondary">
                  {subscription.specialInstructions}
                </p>
              </div>
            )}

            <div className="border-t border-gray-100" />

            <div className="flex items-center justify-between gap-4">
              <span className="font-bold text-tiffin-secondary">
                Total Subscription Price
              </span>

              <span className="flex items-center text-xl font-bold text-tiffin-primary">
                <IndianRupee size={19} />
                {Number(
                  subscription.totalPrice ?? plan.price ?? 0
                ).toLocaleString("en-IN")}
              </span>
            </div>

            <div className="flex items-center justify-between gap-4">
              <span className="text-gray-500">
                Payment Status
              </span>

              <span className="rounded-full bg-yellow-100 px-3 py-1 text-sm font-semibold capitalize text-yellow-800">
                {formatText(subscription.paymentStatus || "pending")}
              </span>
            </div>

          </div>
        </div>

        {/* Important Information */}
        <div className="mt-6 rounded-xl border border-blue-200 bg-blue-50 p-5">
          <h3 className="font-bold text-blue-900">
            What's Next?
          </h3>

          <p className="mt-2 text-sm leading-6 text-blue-800">
            Your subscription request is now submitted. The provider
            will review your request and update its status. Payment
            is not collected through this checkout yet.
          </p>
        </div>

        {/* Buttons */}
        <div className="mt-8 flex flex-col gap-4 sm:flex-row">

          <Link
            to="/my-subscriptions"
            className="flex-1 rounded-xl bg-tiffin-primary px-6 py-3 text-center font-bold text-white hover:bg-tiffin-secondary"
          >
            View My Subscriptions
          </Link>

          <Link
            to="/subscription-plans"
            className="flex-1 rounded-xl border border-tiffin-primary px-6 py-3 text-center font-bold text-tiffin-primary hover:bg-pink-50"
          >
            Browse More Plans
          </Link>

        </div>

      </div>
    </div>
  );
}

export default SubscriptionConfirmationPage;