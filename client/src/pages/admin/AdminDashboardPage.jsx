import { useEffect, useState } from "react";
import api from "../../services/api";
import {
  Users,
  UserRound,
  Store,
  ShieldCheck,
  Utensils,
  ClipboardList,
  CalendarCheck,
  IndianRupee,
  RefreshCw,
  AlertCircle,
} from "lucide-react";
import NotificationBell from "../../components/common/NotificationBell";

const AdminDashboardPage = () => {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/admin/dashboard");

      setDashboard(response.data.data);
    } catch (err) {
      console.error("Dashboard error:", err);
      setError(
        err.response?.data?.message || "Unable to load dashboard data."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  const stats = dashboard?.statistics;

  const cards = [
    {
      title: "Total Users",
      value: stats?.totalUsers ?? 0,
      icon: Users,
      color: "bg-blue-100 text-blue-600",
    },
    {
      title: "Customers",
      value: stats?.totalCustomers ?? 0,
      icon: UserRound,
      color: "bg-purple-100 text-purple-600",
    },
    {
      title: "Providers",
      value: stats?.totalProviders ?? 0,
      icon: Store,
      color: "bg-orange-100 text-orange-600",
    },
    {
      title: "Pending Verifications",
      value: stats?.pendingVerifications ?? 0,
      icon: ShieldCheck,
      color: "bg-yellow-100 text-yellow-600",
    },
    {
      title: "Total Food Items",
      value: stats?.totalFoodItems ?? 0,
      icon: Utensils,
      color: "bg-green-100 text-green-600",
    },
    {
      title: "Pending Food Approvals",
      value: stats?.pendingFoodItems ?? 0,
      icon: ClipboardList,
      color: "bg-pink-100 text-pink-600",
    },
    {
      title: "Total Orders",
      value: stats?.totalOrders ?? 0,
      icon: ClipboardList,
      color: "bg-indigo-100 text-indigo-600",
    },
    {
      title: "Active Subscriptions",
      value: stats?.activeSubscriptions ?? 0,
      icon: CalendarCheck,
      color: "bg-teal-100 text-teal-600",
    },
  ];

  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const formatCurrency = (amount) =>
    `₹${Number(amount || 0).toLocaleString("en-IN")}`;

  if (loading) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center">
        <div className="text-center">
          <RefreshCw className="mx-auto mb-3 animate-spin text-orange-500" size={32} />
          <p className="text-gray-500">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto mt-10 max-w-xl rounded-xl border border-red-200 bg-red-50 p-6 text-center">
        <AlertCircle className="mx-auto mb-3 text-red-500" size={35} />
        <h2 className="font-semibold text-red-700">Dashboard Error</h2>
        <p className="mt-2 text-sm text-red-600">{error}</p>

        <button
          onClick={fetchDashboard}
          className="mt-5 rounded-lg bg-orange-500 px-5 py-2 text-white hover:bg-orange-600"
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4 sm:p-6 lg:p-8">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 sm:text-3xl">
            Admin Dashboard
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Welcome to your APNA-TIFFIN administration panel.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <NotificationBell />

          <button
            onClick={fetchDashboard}
            className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-100"
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon;

          return (
            <div
              key={card.title}
              className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">{card.title}</p>
                  <h2 className="mt-2 text-2xl font-bold text-gray-800">
                    {card.value.toLocaleString("en-IN")}
                  </h2>
                </div>

                <div className={`rounded-xl p-3 ${card.color}`}>
                  <Icon size={25} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Revenue */}
      <div className="mt-6 rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-green-100 p-3 text-green-600">
            <IndianRupee size={25} />
          </div>

          <div>
            <p className="text-sm text-gray-500">Total Paid Order Revenue</p>
            <h2 className="text-2xl font-bold text-gray-800">
              {formatCurrency(stats?.totalRevenue)}
            </h2>
          </div>
        </div>
      </div>

      {/* Recent Orders */}
      <div className="mt-8 overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm">
        <div className="border-b border-gray-100 p-5">
          <h2 className="text-lg font-bold text-gray-800">Recent Orders</h2>
          <p className="mt-1 text-sm text-gray-500">
            Latest orders received on APNA-TIFFIN.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-175 text-left text-sm">
            <thead className="bg-gray-50 text-gray-500">
              <tr>
                <th className="px-5 py-4 font-medium">Order Number</th>
                <th className="px-5 py-4 font-medium">Customer</th>
                <th className="px-5 py-4 font-medium">Provider</th>
                <th className="px-5 py-4 font-medium">Amount</th>
                <th className="px-5 py-4 font-medium">Status</th>
                <th className="px-5 py-4 font-medium">Date</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {dashboard?.recentOrders?.length > 0 ? (
                dashboard.recentOrders.map((order) => (
                  <tr key={order._id} className="hover:bg-gray-50">
                    <td className="px-5 py-4 font-semibold text-gray-800">
                      {order.orderNumber || "—"}
                    </td>

                    <td className="px-5 py-4">
                      {order.customer?.name || "Unknown"}
                    </td>

                    <td className="px-5 py-4">
                      {order.provider?.businessName ||
                        order.provider?.name ||
                        "Unknown"}
                    </td>

                    <td className="px-5 py-4 font-medium">
                      {formatCurrency(order.pricing?.total)}
                    </td>

                    <td className="px-5 py-4">
                      <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-medium capitalize text-blue-700">
                        {order.orderStatus?.replaceAll("_", " ") || "Unknown"}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-gray-500">
                      {formatDate(order.createdAt)}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan="6"
                    className="px-5 py-10 text-center text-gray-500"
                  >
                    No orders available yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboardPage;