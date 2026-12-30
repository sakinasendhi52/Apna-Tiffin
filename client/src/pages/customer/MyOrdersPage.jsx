import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Package,
  Clock,
  CheckCircle,
  XCircle,
  Truck,
  ShoppingBag,
  ArrowRight,
  RefreshCw,
} from "lucide-react";

import api from "../../services/api";

function MyOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const fetchOrders = async () => {
    try {
      setLoading(true);
      setError("");

      const params = {
        page: 1,
        limit: 20,
      };

      if (statusFilter !== "all") {
        params.status = statusFilter;
      }

      const response = await api.get("/orders/my-orders", { params });

      if (response.data.success) {
        setOrders(response.data.data || []);
      } else {
        setError("Unable to load your orders.");
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Something went wrong while loading orders."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [statusFilter]);

  const getStatusStyle = (status) => {
    const styles = {
      placed: "bg-blue-100 text-blue-700",
      accepted: "bg-indigo-100 text-indigo-700",
      preparing: "bg-orange-100 text-orange-700",
      ready: "bg-purple-100 text-purple-700",
      ready_for_pickup: "bg-purple-100 text-purple-700",
      out_for_delivery: "bg-cyan-100 text-cyan-700",
      delivered: "bg-green-100 text-green-700",
      picked_up: "bg-green-100 text-green-700",
      rejected: "bg-red-100 text-red-700",
      cancelled: "bg-gray-100 text-gray-700",
    };

    return styles[status] || "bg-gray-100 text-gray-700";
  };

  const getStatusIcon = (status) => {
    if (["delivered", "picked_up"].includes(status)) {
      return <CheckCircle size={16} />;
    }

    if (["rejected", "cancelled"].includes(status)) {
      return <XCircle size={16} />;
    }

    if (status === "out_for_delivery") {
      return <Truck size={16} />;
    }

    return <Clock size={16} />;
  };

  const formatStatus = (status) => {
    return status.replaceAll("_", " ");
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="min-h-screen bg-tiffin-background py-10 px-4">
      <div className="max-w-6xl mx-auto">

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-tiffin-secondary">
              My Orders
            </h1>

            <p className="text-gray-500 mt-2">
              Track and manage your homemade food orders.
            </p>
          </div>

          <button
            onClick={fetchOrders}
            disabled={loading}
            className="flex items-center justify-center gap-2 px-5 py-3 bg-white border border-gray-200 rounded-xl text-tiffin-primary font-semibold hover:bg-tiffin-pink/10"
          >
            <RefreshCw
              size={18}
              className={loading ? "animate-spin" : ""}
            />
            Refresh Orders
          </button>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-2xl p-4 shadow-sm mb-7">
          <div className="flex flex-wrap gap-2">
            {[
              { label: "All Orders", value: "all" },
              { label: "Placed", value: "placed" },
              { label: "Accepted", value: "accepted" },
              { label: "Preparing", value: "preparing" },
              { label: "Out for Delivery", value: "out_for_delivery" },
              { label: "Delivered", value: "delivered" },
              { label: "Cancelled", value: "cancelled" },
            ].map((filter) => (
              <button
                key={filter.value}
                onClick={() => setStatusFilter(filter.value)}
                className={`px-4 py-2 rounded-lg text-sm font-semibold transition ${
                  statusFilter === filter.value
                    ? "bg-tiffin-primary text-white"
                    : "bg-gray-100 text-gray-600 hover:bg-tiffin-pink/20"
                }`}
              >
                {filter.label}
              </button>
            ))}
          </div>
        </div>

        {/* Loading */}
        {loading && (
          <div className="text-center py-16">
            <RefreshCw
              size={35}
              className="animate-spin text-tiffin-primary mx-auto mb-4"
            />

            <p className="text-gray-500">
              Loading your orders...
            </p>
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-5 text-center">
            {error}
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && orders.length === 0 && (
          <div className="bg-white rounded-2xl p-12 text-center shadow-sm">
            <ShoppingBag
              size={55}
              className="text-tiffin-pink mx-auto mb-5"
            />

            <h2 className="text-xl font-bold text-tiffin-secondary mb-2">
              No Orders Found
            </h2>

            <p className="text-gray-500 mb-6">
              You haven't placed any orders in this category yet.
            </p>

            <Link
              to="/browse-food"
              className="inline-flex items-center gap-2 bg-tiffin-primary text-white px-6 py-3 rounded-xl font-semibold hover:bg-tiffin-secondary"
            >
              Explore Homemade Food
              <ArrowRight size={18} />
            </Link>
          </div>
        )}

        {/* Order Cards */}
        {!loading && !error && orders.length > 0 && (
          <div className="space-y-5">
            {orders.map((order) => (
              <div
                key={order._id}
                className="bg-white rounded-2xl shadow-sm p-5 md:p-6"
              >
                {/* Order Header */}
                <div className="flex flex-col sm:flex-row sm:justify-between gap-4 border-b border-gray-100 pb-5 mb-5">
                  <div>
                    <p className="text-xs text-gray-400 uppercase tracking-wider">
                      Order Number
                    </p>

                    <h3 className="font-bold text-tiffin-secondary mt-1">
                      {order.orderNumber}
                    </h3>

                    <p className="text-sm text-gray-500 mt-2">
                      {formatDate(order.createdAt)}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2 sm:items-start">
                    <span
                      className={`inline-flex items-center gap-2 px-3 py-2 rounded-full text-xs font-bold capitalize ${getStatusStyle(
                        order.orderStatus
                      )}`}
                    >
                      {getStatusIcon(order.orderStatus)}
                      {formatStatus(order.orderStatus)}
                    </span>

                    <span className="bg-gray-100 text-gray-600 px-3 py-2 rounded-full text-xs font-semibold capitalize">
                      {order.fulfillmentType}
                    </span>
                  </div>
                </div>

                {/* Order Items */}
                <div className="space-y-4">
                  {order.items?.map((item, index) => (
                    <div
                      key={index}
                      className="flex items-center gap-4"
                    >
                      <img
                        src={
                          item.foodImage ||
                          "https://placehold.co/100"
                        }
                        alt={item.foodName}
                        className="w-20 h-20 rounded-xl object-cover"
                      />

                      <div className="flex-1">
                        <h4 className="font-bold text-tiffin-secondary">
                          {item.foodName}
                        </h4>

                        <p className="text-sm text-gray-500 mt-1">
                          Quantity: {item.quantity}
                        </p>

                        <p className="text-sm text-tiffin-primary font-semibold mt-1">
                          ₹{item.itemTotal}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Footer */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-t border-gray-100 pt-5 mt-5">
                  <div>
                    <p className="text-sm text-gray-500">
                      Payment:{" "}
                      <span className="font-semibold text-tiffin-secondary capitalize">
                        {order.paymentMethod}
                      </span>
                    </p>

                    <p className="text-sm text-gray-500 mt-1">
                      Payment Status:{" "}
                      <span className="font-semibold capitalize">
                        {order.paymentStatus}
                      </span>
                    </p>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-5">
                    <div>
                      <p className="text-xs text-gray-400">
                        Total Amount
                      </p>

                      <p className="text-xl font-bold text-tiffin-primary">
                        ₹{order.pricing?.total}
                      </p>
                    </div>

                    <Link
                      to={`/orders/${order._id}`}
                      className="inline-flex items-center gap-2 bg-tiffin-primary text-white px-4 py-3 rounded-xl text-sm font-semibold hover:bg-tiffin-secondary"
                    >
                      View Details
                      <ArrowRight size={16} />
                    </Link>
                  </div>
                </div>

              </div>
            ))}
          </div>
        )}

      </div>
    </div>
  );
}

export default MyOrdersPage;