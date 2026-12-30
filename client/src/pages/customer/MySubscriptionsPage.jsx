import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  CalendarDays,
  Clock,
  IndianRupee,
  Package,
  RefreshCw,
  XCircle,
  Eye,
  PauseCircle,
  PlayCircle,
} from "lucide-react";
import api from "../../services/api";

function MySubscriptionsPage() {
  const [subscriptions, setSubscriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cancellingId, setCancellingId] = useState(null);
  const [processingId, setProcessingId] = useState(null);

  useEffect(() => {
    fetchSubscriptions();
  }, []);

  const fetchSubscriptions = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/subscriptions/my");
      setSubscriptions(response.data.subscriptions || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load your subscriptions. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async (subscriptionId) => {
    const reason = window.prompt(
      "Please enter a reason for cancelling your subscription:"
    );

    if (reason === null) return;

    if (!reason.trim()) {
      alert("Please enter a cancellation reason.");
      return;
    }

    const confirmed = window.confirm(
      "Are you sure you want to cancel this subscription?"
    );

    if (!confirmed) return;

    try {
      setCancellingId(subscriptionId);

      await api.patch(`/subscriptions/${subscriptionId}/cancel`, {
        reason: reason.trim(),
      });

      alert("Subscription cancelled successfully.");
      await fetchSubscriptions();
    } catch (err) {
      alert(
        err.response?.data?.message ||
          "Unable to cancel subscription. Please try again."
      );
    } finally {
      setCancellingId(null);
    }
  };

  const handlePause = async (subscriptionId) => {
    const reason = window.prompt(
      "Please enter a reason for pausing your subscription:"
    );

    if (reason === null) return;

    if (!reason.trim()) {
      alert("Please enter a pause reason.");
      return;
    }

    const confirmed = window.confirm(
      "Are you sure you want to pause this subscription?"
    );

    if (!confirmed) return;

    try {
      setProcessingId(subscriptionId);

      await api.patch(`/subscriptions/${subscriptionId}/pause`, {
        reason: reason.trim(),
      });

      alert("Subscription paused successfully.");
      await fetchSubscriptions();
    } catch (err) {
      alert(
        err.response?.data?.message ||
          "Unable to pause subscription. Please try again."
      );
    } finally {
      setProcessingId(null);
    }
  };

  const handleResume = async (subscriptionId) => {
    const confirmed = window.confirm(
      "Do you want to resume this subscription?"
    );

    if (!confirmed) return;

    try {
      setProcessingId(subscriptionId);

      await api.patch(`/subscriptions/${subscriptionId}/resume`);

      alert("Subscription resumed successfully.");
      await fetchSubscriptions();
    } catch (err) {
      alert(
        err.response?.data?.message ||
          "Unable to resume subscription. Please try again."
      );
    } finally {
      setProcessingId(null);
    }
  };

  const getStatusStyle = (status) => {
    const styles = {
      pending: "bg-yellow-100 text-yellow-800",
      active: "bg-green-100 text-green-800",
      paused: "bg-blue-100 text-blue-800",
      cancelled: "bg-red-100 text-red-800",
      completed: "bg-gray-100 text-gray-700",
      rejected: "bg-red-100 text-red-800",
    };

    return styles[status] || "bg-gray-100 text-gray-700";
  };

  const formatDate = (date) => {
    if (!date) return "Not available";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-tiffin-background">
        <div className="text-center">
          <RefreshCw className="w-10 h-10 animate-spin text-tiffin-primary mx-auto mb-3" />
          <p className="text-gray-600">Loading your subscriptions...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-tiffin-background px-4 py-10">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-tiffin-secondary">
              My Subscriptions
            </h1>

            <p className="text-gray-600 mt-2">
              Manage your homemade food subscription plans.
            </p>
          </div>

          <Link
            to="/subscription-plans"
            className="inline-flex items-center justify-center bg-tiffin-primary text-white px-5 py-3 rounded-lg hover:opacity-90"
          >
            Explore Plans
          </Link>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-4 mb-6">
            {error}

            <button
              onClick={fetchSubscriptions}
              className="ml-3 underline font-semibold"
            >
              Retry
            </button>
          </div>
        )}

        {!error && subscriptions.length === 0 && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-10 text-center">
            <Package className="w-14 h-14 text-gray-400 mx-auto mb-4" />

            <h2 className="text-xl font-semibold text-tiffin-secondary mb-2">
              No subscriptions yet
            </h2>

            <p className="text-gray-500 mb-6">
              Explore our homemade food plans and subscribe to your favourite
              provider.
            </p>

            <Link
              to="/subscription-plans"
              className="inline-block bg-tiffin-primary text-white px-6 py-3 rounded-lg hover:opacity-90"
            >
              Browse Subscription Plans
            </Link>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {subscriptions.map((subscription) => (
            <div
              key={subscription._id}
              className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6"
            >
              <div className="flex items-start justify-between gap-3 mb-5">
                <div>
                  <h2 className="text-xl font-bold text-tiffin-secondary">
                    {subscription.planSnapshot?.name || "Subscription Plan"}
                  </h2>

                  <p className="text-sm text-gray-500 mt-1">
                    {subscription.planSnapshot?.planType || "Custom"} Plan
                  </p>
                </div>

                <span
                  className={`px-3 py-1 rounded-full text-xs font-semibold capitalize ${getStatusStyle(
                    subscription.status
                  )}`}
                >
                  {subscription.status}
                </span>
              </div>

              <div className="space-y-3 text-sm text-gray-600">
                <div className="flex items-center gap-3">
                  <IndianRupee className="w-4 h-4 text-tiffin-primary" />
                  <span>
                    Plan Price: ₹
                    {subscription.totalPrice ??
                      subscription.planSnapshot?.price ??
                      0}
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <CalendarDays className="w-4 h-4 text-tiffin-primary" />
                  <span>
                    Start Date: {formatDate(subscription.startDate)}
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <CalendarDays className="w-4 h-4 text-tiffin-primary" />
                  <span>
                    End Date: {formatDate(subscription.endDate)}
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <Clock className="w-4 h-4 text-tiffin-primary" />
                  <span className="capitalize">
                    Payment: {subscription.paymentStatus || "Pending"}
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <Package className="w-4 h-4 text-tiffin-primary" />
                  <span className="capitalize">
                    Fulfillment: {subscription.fulfillmentMethod}
                  </span>
                </div>
              </div>

              {subscription.selectedDays?.length > 0 && (
                <div className="mt-5">
                  <p className="text-sm font-semibold text-tiffin-secondary mb-2">
                    Selected Days
                  </p>

                  <div className="flex flex-wrap gap-2">
                    {subscription.selectedDays.map((day) => (
                      <span
                        key={day}
                        className="bg-tiffin-background text-tiffin-primary px-3 py-1 rounded-full text-xs capitalize"
                      >
                        {day}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex flex-wrap gap-3 mt-6 pt-5 border-t border-gray-100">
                <Link
                  to={`/my-subscriptions/${subscription._id}`}
                  className="flex-1 min-w-30 inline-flex items-center justify-center gap-2 border border-tiffin-primary text-tiffin-primary px-4 py-2.5 rounded-lg hover:bg-tiffin-background"
                >
                  <Eye className="w-4 h-4" />
                  View Details
                </Link>

                {subscription.status === "active" && (
                  <button
                    onClick={() => handlePause(subscription._id)}
                    disabled={processingId === subscription._id}
                    className="flex-1 min-w-30 inline-flex items-center justify-center gap-2 bg-blue-50 text-blue-700 px-4 py-2.5 rounded-lg hover:bg-blue-100 disabled:opacity-50"
                  >
                    <PauseCircle className="w-4 h-4" />
                    {processingId === subscription._id
                      ? "Processing..."
                      : "Pause"}
                  </button>
                )}

                {subscription.status === "paused" && (
                  <button
                    onClick={() => handleResume(subscription._id)}
                    disabled={processingId === subscription._id}
                    className="flex-1 min-w-30 inline-flex items-center justify-center gap-2 bg-green-50 text-green-700 px-4 py-2.5 rounded-lg hover:bg-green-100 disabled:opacity-50"
                  >
                    <PlayCircle className="w-4 h-4" />
                    {processingId === subscription._id
                      ? "Processing..."
                      : "Resume"}
                  </button>
                )}

                {["pending", "active", "paused"].includes(
                  subscription.status
                ) && (
                  <button
                    onClick={() => handleCancel(subscription._id)}
                    disabled={
                      cancellingId === subscription._id ||
                      processingId === subscription._id
                    }
                    className="flex-1 min-w-30 inline-flex items-center justify-center gap-2 bg-red-50 text-red-600 px-4 py-2.5 rounded-lg hover:bg-red-100 disabled:opacity-50"
                  >
                    <XCircle className="w-4 h-4" />

                    {cancellingId === subscription._id
                      ? "Cancelling..."
                      : "Cancel"}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default MySubscriptionsPage;