import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle,
  XCircle,
  RefreshCw,
  LoaderCircle,
  Package,
  User,
  IndianRupee,
} from "lucide-react";
import api from "../../services/api";

const formatDate = (date) => {
  if (!date) return "Not available";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const formatLabel = (value) => {
  if (!value) return "Not specified";

  return value.replaceAll("_", " ");
};

const statusStyles = {
  pending: "bg-yellow-100 text-yellow-800",
  active: "bg-green-100 text-green-800",
  paused: "bg-orange-100 text-orange-800",
  rejected: "bg-red-100 text-red-800",
  cancelled: "bg-gray-100 text-gray-700",
  completed: "bg-blue-100 text-blue-800",
};

export default function ProviderSubscriptionRequestsPage() {
  const [subscriptions, setSubscriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [processingId, setProcessingId] = useState("");
  const [filter, setFilter] = useState("all");

  const fetchSubscriptions = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/subscriptions/provider/my");

      setSubscriptions(response.data.subscriptions || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load subscription requests."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSubscriptions();
  }, []);

  const handleStatusChange = async (subscription, status) => {
    const confirmed = window.confirm(
      `Are you sure you want to ${status === "active" ? "accept" : "reject"} this subscription request?`
    );

    if (!confirmed) return;

    try {
      setProcessingId(subscription._id);

      await api.patch(`/subscriptions/${subscription._id}/status`, {
        status,
      });

      alert(
        status === "active"
          ? "Subscription accepted successfully."
          : "Subscription rejected successfully."
      );

      await fetchSubscriptions();
    } catch (err) {
      alert(
        err.response?.data?.message ||
          "Unable to update subscription status."
      );
    } finally {
      setProcessingId("");
    }
  };

  const filteredSubscriptions = subscriptions.filter((subscription) => {
    if (filter === "all") return true;
    return subscription.status === filter;
  });

  const pendingCount = subscriptions.filter(
    (item) => item.status === "pending"
  ).length;

  const activeCount = subscriptions.filter(
    (item) => item.status === "active"
  ).length;

  const rejectedCount = subscriptions.filter(
    (item) => item.status === "rejected"
  ).length;

  return (
    <div className="min-h-screen bg-tiffin-background px-4 py-8 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-7xl">

        <Link
          to="/provider/subscription-plans"
          className="mb-6 inline-flex items-center gap-2 font-semibold text-tiffin-primary hover:underline"
        >
          <ArrowLeft size={18} />
          Back to Subscription Plans
        </Link>

        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-tiffin-primary">
              Provider Dashboard
            </p>

            <h1 className="text-3xl font-bold text-tiffin-secondary">
              Subscription Requests
            </h1>

            <p className="mt-2 text-gray-600">
              View and manage customer subscription requests.
            </p>
          </div>

          <button
            onClick={fetchSubscriptions}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-tiffin-primary px-5 py-3 font-semibold text-tiffin-primary hover:bg-rose-50"
          >
            <RefreshCw
              size={18}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>

        {/* Summary Cards */}
        <div className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-3">
          <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
            <p className="text-sm text-gray-500">Pending Requests</p>
            <h2 className="mt-2 text-3xl font-bold text-yellow-600">
              {pendingCount}
            </h2>
          </div>

          <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
            <p className="text-sm text-gray-500">Active Subscriptions</p>
            <h2 className="mt-2 text-3xl font-bold text-green-600">
              {activeCount}
            </h2>
          </div>

          <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
            <p className="text-sm text-gray-500">Rejected Requests</p>
            <h2 className="mt-2 text-3xl font-bold text-red-600">
              {rejectedCount}
            </h2>
          </div>
        </div>

        {/* Filter */}
        <div className="mb-6 flex flex-wrap gap-2">
          {["all", "pending", "active", "paused", "rejected", "cancelled", "completed"].map(
            (status) => (
              <button
                key={status}
                onClick={() => setFilter(status)}
                className={`rounded-full px-4 py-2 text-sm font-semibold capitalize ${
                  filter === status
                    ? "bg-tiffin-primary text-white"
                    : "border border-gray-200 bg-white text-gray-600 hover:bg-rose-50"
                }`}
              >
                {status}
              </button>
            )
          )}
        </div>

        {/* Loading */}
        {loading && (
          <div className="flex justify-center py-20">
            <LoaderCircle
              size={38}
              className="animate-spin text-tiffin-primary"
            />
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-red-700">
            {error}
            <button
              onClick={fetchSubscriptions}
              className="ml-2 font-semibold underline"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Empty */}
        {!loading && !error && filteredSubscriptions.length === 0 && (
          <div className="rounded-2xl border border-gray-100 bg-white px-6 py-16 text-center shadow-sm">
            <Package
              size={50}
              className="mx-auto text-tiffin-pink"
            />

            <h2 className="mt-5 text-xl font-bold text-tiffin-secondary">
              No Subscription Requests Found
            </h2>

            <p className="mt-2 text-gray-500">
              Customer subscription requests will appear here.
            </p>
          </div>
        )}

        {/* Subscription Cards */}
        {!loading && !error && filteredSubscriptions.length > 0 && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {filteredSubscriptions.map((subscription) => {
              const plan = subscription.planSnapshot || {};
              const customer = subscription.customer;

              return (
                <div
                  key={subscription._id}
                  className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm"
                >
                  <div className="mb-5 flex items-start justify-between gap-3">
                    <div>
                      <h2 className="text-xl font-bold text-tiffin-secondary">
                        {plan.name || "Tiffin Subscription"}
                      </h2>

                      <p className="mt-1 text-xs text-gray-400">
                        ID: {subscription._id}
                      </p>
                    </div>

                    <span
                      className={`rounded-full px-3 py-1 text-xs font-bold capitalize ${
                        statusStyles[subscription.status] ||
                        "bg-gray-100 text-gray-700"
                      }`}
                    >
                      {subscription.status}
                    </span>
                  </div>

                  <div className="space-y-4">

                    <div className="flex items-center gap-3">
                      <User className="text-tiffin-primary" />
                      <div>
                        <p className="text-xs text-gray-500">Customer</p>
                        <p className="font-semibold text-gray-800">
                          {customer?.name || customer?.fullName || "Customer"}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <Package className="text-tiffin-primary" />
                      <div>
                        <p className="text-xs text-gray-500">Meal Plan</p>
                        <p className="font-semibold capitalize">
                          {formatLabel(plan.mealType)}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <IndianRupee className="text-tiffin-primary" />
                      <div>
                        <p className="text-xs text-gray-500">Plan Price</p>
                        <p className="font-semibold">
                          ₹{subscription.totalPrice ?? plan.price ?? 0}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <CalendarDays className="text-tiffin-primary" />
                      <div>
                        <p className="text-xs text-gray-500">Subscription Period</p>
                        <p className="font-semibold">
                          {formatDate(subscription.startDate)} –{" "}
                          {formatDate(subscription.endDate)}
                        </p>
                      </div>
                    </div>

                    <div>
                      <p className="mb-2 text-xs text-gray-500">
                        Selected Days
                      </p>

                      <div className="flex flex-wrap gap-2">
                        {subscription.selectedDays?.length ? (
                          subscription.selectedDays.map((day) => (
                            <span
                              key={day}
                              className="rounded-lg bg-rose-50 px-3 py-1 text-xs capitalize text-tiffin-primary"
                            >
                              {day}
                            </span>
                          ))
                        ) : (
                          <span className="text-sm text-gray-500">
                            Not specified
                          </span>
                        )}
                      </div>
                    </div>

                    <div>
                      <p className="text-xs text-gray-500">Fulfillment</p>
                      <p className="font-semibold capitalize">
                        {formatLabel(subscription.fulfillmentMethod)}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-gray-500">Payment Status</p>
                      <p className="font-semibold capitalize">
                        {formatLabel(subscription.paymentStatus)}
                      </p>
                    </div>

                  </div>

                  {/* Actions */}
                  {subscription.status === "pending" && (
                    <div className="mt-6 grid grid-cols-2 gap-3 border-t border-gray-100 pt-5">
                      <button
                        onClick={() =>
                          handleStatusChange(subscription, "active")
                        }
                        disabled={processingId === subscription._id}
                        className="flex items-center justify-center gap-2 rounded-lg bg-green-600 px-3 py-3 text-sm font-semibold text-white hover:bg-green-700 disabled:opacity-50"
                      >
                        {processingId === subscription._id ? (
                          <LoaderCircle size={17} className="animate-spin" />
                        ) : (
                          <CheckCircle size={17} />
                        )}
                        Accept
                      </button>

                      <button
                        onClick={() =>
                          handleStatusChange(subscription, "rejected")
                        }
                        disabled={processingId === subscription._id}
                        className="flex items-center justify-center gap-2 rounded-lg bg-red-50 px-3 py-3 text-sm font-semibold text-red-600 hover:bg-red-100 disabled:opacity-50"
                      >
                        <XCircle size={17} />
                        Reject
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}