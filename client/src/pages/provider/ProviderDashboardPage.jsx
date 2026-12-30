import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ClipboardList,
  CalendarDays,
  Package,
  Plus,
  RefreshCw,
  LoaderCircle,
  CheckCircle,
  Clock,
  Utensils,
} from "lucide-react";
import api from "../../services/api";
import NotificationBell from "../../components/common/NotificationBell";

export default function ProviderDashboardPage() {
  const [plans, setPlans] = useState([]);
  const [subscriptions, setSubscriptions] = useState([]);
  const [orders, setOrders] = useState([]);
  const [totalOrders, setTotalOrders] = useState(0);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError("");

      const [
        plansResponse,
        subscriptionsResponse,
        ordersResponse,
      ] = await Promise.all([
        api.get("/providers/subscription-plans"),
        api.get("/subscriptions/provider/my"),
        api.get("/orders/orders?limit=100"),
      ]);

      setPlans(plansResponse.data.plans || []);

      setSubscriptions(
        subscriptionsResponse.data.subscriptions || []
      );

      const fetchedOrders = ordersResponse.data.data || [];

      setOrders(fetchedOrders);

      setTotalOrders(
        ordersResponse.data.pagination?.totalOrders ??
        fetchedOrders.length
      );

    } catch (err) {
      console.error("Provider dashboard loading error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to load provider dashboard."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const pendingRequests = subscriptions.filter(
    (item) => item.status === "pending"
  ).length;

  const activeSubscriptions = subscriptions.filter(
    (item) => item.status === "active"
  ).length;

  const activePlans = plans.filter(
    (item) => item.isActive
  ).length;

  const pendingOrders = orders.filter(
    (item) => item.orderStatus === "placed"
  ).length;

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-tiffin-background">
        <LoaderCircle
          size={40}
          className="animate-spin text-tiffin-primary"
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-tiffin-background px-4 py-8 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-7xl">

        {/* Header */}
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wider text-tiffin-primary">
              Apna Tiffin
            </p>

            <h1 className="mt-2 text-3xl font-bold text-tiffin-secondary">
              Provider Dashboard
            </h1>

            <p className="mt-2 text-gray-600">
              Manage your homemade food business from one place.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <NotificationBell />

            <button
              onClick={fetchDashboardData}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-tiffin-primary px-5 py-3 font-semibold text-tiffin-primary hover:bg-rose-50"
            >
              <RefreshCw size={18} />
              Refresh Dashboard
            </button>
          </div>
        </div>

        {error && (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">
            {error}
          </div>
        )}

        {/* Statistics */}
        <div className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">

          {/* Total Food Orders */}
          <div className="rounded-2xl bg-white p-6 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-500">
                Total Food Orders
              </p>
              <Package className="text-tiffin-primary" />
            </div>

            <h2 className="mt-3 text-3xl font-bold text-tiffin-secondary">
              {totalOrders}
            </h2>
          </div>

          {/* Pending Food Orders */}
          <div className="rounded-2xl bg-white p-6 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-500">
                Pending Food Orders
              </p>
              <Clock className="text-orange-500" />
            </div>

            <h2 className="mt-3 text-3xl font-bold text-orange-500">
              {pendingOrders}
            </h2>
          </div>

          {/* Total Plans */}
          <div className="rounded-2xl bg-white p-6 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-500">
                Total Plans
              </p>
              <Package className="text-tiffin-primary" />
            </div>

            <h2 className="mt-3 text-3xl font-bold text-tiffin-secondary">
              {plans.length}
            </h2>
          </div>

          {/* Active Plans */}
          <div className="rounded-2xl bg-white p-6 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-500">
                Active Plans
              </p>
              <Utensils className="text-green-600" />
            </div>

            <h2 className="mt-3 text-3xl font-bold text-green-600">
              {activePlans}
            </h2>
          </div>

          {/* Pending Subscription Requests */}
          <div className="rounded-2xl bg-white p-6 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-500">
                Pending Requests
              </p>
              <Clock className="text-orange-500" />
            </div>

            <h2 className="mt-3 text-3xl font-bold text-orange-500">
              {pendingRequests}
            </h2>
          </div>

          {/* Active Subscriptions */}
          <div className="rounded-2xl bg-white p-6 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-500">
                Active Subscriptions
              </p>
              <CheckCircle className="text-green-600" />
            </div>

            <h2 className="mt-3 text-3xl font-bold text-green-600">
              {activeSubscriptions}
            </h2>
          </div>

        </div>

        {/* Quick Actions */}
        <h2 className="mb-5 text-xl font-bold text-tiffin-secondary">
          Quick Actions
        </h2>

        <div className="mb-10 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">

          <Link
            to="/provider/orders"
            className="group rounded-2xl border border-gray-100 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
          >
            <Package className="mb-4 text-tiffin-primary" size={32} />

            <h3 className="text-lg font-bold text-tiffin-secondary">
              Food Orders
            </h3>

            <p className="mt-2 text-sm text-gray-500">
              View customer food orders and manage their status.
            </p>

            {pendingOrders > 0 && (
              <span className="mt-4 inline-block rounded-full bg-orange-100 px-3 py-1 text-xs font-bold text-orange-700">
                {pendingOrders} Pending
              </span>
            )}
          </Link>

          <Link
            to="/provider/subscription-plans"
            className="group rounded-2xl border border-gray-100 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
          >
            <Package className="mb-4 text-tiffin-primary" size={32} />

            <h3 className="text-lg font-bold text-tiffin-secondary">
              Manage Subscription Plans
            </h3>

            <p className="mt-2 text-sm text-gray-500">
              Create, edit and manage your meal subscription plans.
            </p>
          </Link>

          <Link
            to="/provider/subscription-requests"
            className="group rounded-2xl border border-gray-100 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
          >
            <ClipboardList className="mb-4 text-tiffin-primary" size={32} />

            <h3 className="text-lg font-bold text-tiffin-secondary">
              Subscription Requests
            </h3>

            <p className="mt-2 text-sm text-gray-500">
              Review incoming customer subscription requests.
            </p>

            {pendingRequests > 0 && (
              <span className="mt-4 inline-block rounded-full bg-orange-100 px-3 py-1 text-xs font-bold text-orange-700">
                {pendingRequests} Pending
              </span>
            )}
          </Link>

          <Link
            to="/provider/subscription-plans/new"
            className="group rounded-2xl border border-gray-100 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
          >
            <Plus className="mb-4 text-tiffin-primary" size={32} />

            <h3 className="text-lg font-bold text-tiffin-secondary">
              Create New Plan
            </h3>

            <p className="mt-2 text-sm text-gray-500">
              Offer new daily, weekly or monthly homemade meal plans.
            </p>
          </Link>

        </div>

        {/* Recent Subscriptions */}
        <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">

          <div className="flex flex-col justify-between gap-3 border-b border-gray-100 p-6 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-xl font-bold text-tiffin-secondary">
                Recent Subscriptions
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                Latest customer subscription requests.
              </p>
            </div>

            <Link
              to="/provider/subscription-requests"
              className="text-sm font-semibold text-tiffin-primary hover:underline"
            >
              View All
            </Link>
          </div>

          {subscriptions.length === 0 ? (
            <div className="p-10 text-center">
              <CalendarDays
                size={40}
                className="mx-auto text-tiffin-pink"
              />

              <p className="mt-3 font-semibold text-tiffin-secondary">
                No subscriptions yet
              </p>

              <p className="mt-1 text-sm text-gray-500">
                Customer requests will appear here.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {[...subscriptions]
                .sort(
                  (a, b) =>
                    new Date(b.createdAt) - new Date(a.createdAt)
                )
                .slice(0, 5)
                .map((subscription) => (
                  <div
                    key={subscription._id}
                    className="flex flex-col justify-between gap-3 p-5 sm:flex-row sm:items-center"
                  >
                    <div>
                      <p className="font-semibold text-tiffin-secondary">
                        {subscription.planSnapshot?.name ||
                          "Tiffin Subscription"}
                      </p>

                      <p className="mt-1 text-sm text-gray-500">
                        Started:{" "}
                        {subscription.startDate
                          ? new Date(
                              subscription.startDate
                            ).toLocaleDateString("en-IN")
                          : "Not available"}
                      </p>
                    </div>

                    <span
                      className={`w-fit rounded-full px-3 py-1 text-xs font-bold capitalize ${
                        subscription.status === "active"
                          ? "bg-green-100 text-green-700"
                          : subscription.status === "pending"
                          ? "bg-yellow-100 text-yellow-700"
                          : "bg-gray-100 text-gray-600"
                      }`}
                    >
                      {subscription.status}
                    </span>
                  </div>
                ))}
            </div>
          )}

        </div>

      </div>
    </div>
  );
}