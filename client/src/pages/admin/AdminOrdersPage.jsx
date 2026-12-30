import { useEffect, useState } from "react";
import api from "../../services/api";
import {
  ShoppingBag,
  Search,
  RefreshCw,
  Eye,
  X,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
  IndianRupee,
  Package,
  UserRound,
  Store,
  MapPin,
} from "lucide-react";

const AdminOrdersPage = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [orderStatus, setOrderStatus] = useState("");
  const [paymentStatus, setPaymentStatus] = useState("");

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalOrders, setTotalOrders] = useState(0);

  const [selectedOrder, setSelectedOrder] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/admin/orders", {
        params: {
          search,
          orderStatus,
          paymentStatus,
          page,
          limit: 20,
        },
      });

      const data = response.data.data;

      setOrders(data.orders || []);
      setTotalOrders(data.totalOrders || 0);
      setTotalPages(data.totalPages || 1);
    } catch (err) {
      console.error("Orders loading error:", err);

      setError(
        err.response?.data?.message || "Failed to load orders."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(fetchOrders, 400);
    return () => clearTimeout(timer);
  }, [search, orderStatus, paymentStatus, page]);

  const viewOrder = async (orderId) => {
    try {
      setDetailsLoading(true);
      setSelectedOrder(null);

      const response = await api.get(`/admin/orders/${orderId}`);

      setSelectedOrder(response.data.data);
    } catch (err) {
      alert(
        err.response?.data?.message || "Unable to load order details."
      );
    } finally {
      setDetailsLoading(false);
    }
  };

  const formatCurrency = (amount) =>
    `₹${Number(amount || 0).toLocaleString("en-IN")}`;

  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const statusClass = (status) => {
    const styles = {
      placed: "bg-blue-100 text-blue-700",
      accepted: "bg-indigo-100 text-indigo-700",
      rejected: "bg-red-100 text-red-700",
      preparing: "bg-yellow-100 text-yellow-700",
      ready: "bg-green-100 text-green-700",
      out_for_delivery: "bg-purple-100 text-purple-700",
      delivered: "bg-green-100 text-green-700",
      ready_for_pickup: "bg-teal-100 text-teal-700",
      picked_up: "bg-green-100 text-green-700",
      cancelled: "bg-red-100 text-red-700",
      paid: "bg-green-100 text-green-700",
      pending: "bg-yellow-100 text-yellow-700",
      failed: "bg-red-100 text-red-700",
      refunded: "bg-purple-100 text-purple-700",
    };

    return styles[status] || "bg-gray-100 text-gray-700";
  };

  const readable = (value) =>
    value ? value.replaceAll("_", " ") : "—";

  return (
    <div className="min-h-screen bg-gray-50 p-4 sm:p-6 lg:p-8">

      {/* Header */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 sm:text-3xl">
            Order Management
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Monitor and manage customer orders.
          </p>
        </div>

        <button
          onClick={fetchOrders}
          className="flex items-center gap-2 rounded-lg border bg-white px-4 py-2.5 text-sm font-medium hover:bg-gray-100"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {/* Total Orders */}
      <div className="mb-6 rounded-xl border bg-white p-5 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="rounded-xl bg-orange-100 p-3 text-orange-600">
            <ShoppingBag size={25} />
          </div>

          <div>
            <p className="text-sm text-gray-500">
              Total Matching Orders
            </p>

            <h2 className="text-2xl font-bold text-gray-800">
              {totalOrders}
            </h2>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="mb-6 grid grid-cols-1 gap-4 rounded-xl border bg-white p-4 shadow-sm md:grid-cols-3">

        <div className="flex items-center gap-2 rounded-lg border px-3">
          <Search size={18} className="text-gray-400" />

          <input
            type="text"
            placeholder="Search order or customer..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="w-full py-3 text-sm outline-none"
          />
        </div>

        <select
          value={orderStatus}
          onChange={(e) => {
            setOrderStatus(e.target.value);
            setPage(1);
          }}
          className="rounded-lg border px-3 py-3 text-sm outline-none"
        >
          <option value="">All Order Statuses</option>
          {[
            "placed",
            "accepted",
            "rejected",
            "preparing",
            "ready",
            "out_for_delivery",
            "delivered",
            "ready_for_pickup",
            "picked_up",
            "cancelled",
          ].map((status) => (
            <option key={status} value={status}>
              {readable(status)}
            </option>
          ))}
        </select>

        <select
          value={paymentStatus}
          onChange={(e) => {
            setPaymentStatus(e.target.value);
            setPage(1);
          }}
          className="rounded-lg border px-3 py-3 text-sm outline-none"
        >
          <option value="">All Payment Statuses</option>
          {["pending", "paid", "failed", "refunded"].map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>
      </div>

      {/* Error */}
      {error && (
        <div className="mb-5 flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={19} />
          {error}
        </div>
      )}

      {/* Orders Table */}
      <div className="overflow-hidden rounded-xl border bg-white shadow-sm">

        <div className="border-b p-5">
          <h2 className="font-bold text-gray-800">
            All Orders
          </h2>
        </div>

        {loading ? (
          <div className="flex justify-center py-16">
            <RefreshCw
              className="animate-spin text-orange-500"
              size={30}
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-225 text-left text-sm">

              <thead className="bg-gray-50 text-gray-500">
                <tr>
                  <th className="px-5 py-4">Order</th>
                  <th className="px-5 py-4">Customer</th>
                  <th className="px-5 py-4">Provider</th>
                  <th className="px-5 py-4">Amount</th>
                  <th className="px-5 py-4">Order Status</th>
                  <th className="px-5 py-4">Payment</th>
                  <th className="px-5 py-4">Date</th>
                  <th className="px-5 py-4">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y">
                {orders.length > 0 ? (
                  orders.map((order) => (
                    <tr key={order._id} className="hover:bg-gray-50">

                      <td className="px-5 py-4 font-semibold text-gray-800">
                        {order.orderNumber || "—"}
                      </td>

                      <td className="px-5 py-4">
                        {order.customer?.name || "Unknown"}
                      </td>

                      <td className="px-5 py-4">
                        {order.providerProfile?.businessName ||
                          order.provider?.businessName ||
                          order.provider?.name ||
                          "Unknown"}
                      </td>

                      <td className="px-5 py-4 font-semibold">
                        {formatCurrency(order.pricing?.total)}
                      </td>

                      <td className="px-5 py-4">
                        <span className={`rounded-full px-3 py-1 text-xs font-medium capitalize ${statusClass(order.orderStatus)}`}>
                          {readable(order.orderStatus)}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <span className={`rounded-full px-3 py-1 text-xs font-medium capitalize ${statusClass(order.paymentStatus)}`}>
                          {order.paymentStatus}
                        </span>
                      </td>

                      <td className="px-5 py-4 text-gray-500">
                        {formatDate(order.createdAt)}
                      </td>

                      <td className="px-5 py-4">
                        <button
                          onClick={() => viewOrder(order._id)}
                          className="rounded-lg bg-blue-50 p-2 text-blue-600 hover:bg-blue-100"
                          title="View order"
                        >
                          <Eye size={17} />
                        </button>
                      </td>

                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan="8"
                      className="py-12 text-center text-gray-500"
                    >
                      No orders found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t p-4">
          <p className="text-sm text-gray-500">
            Page {page} of {totalPages}
          </p>

          <div className="flex gap-2">
            <button
              disabled={page <= 1 || loading}
              onClick={() => setPage((prev) => prev - 1)}
              className="rounded-lg border p-2 disabled:opacity-40"
            >
              <ChevronLeft size={18} />
            </button>

            <button
              disabled={page >= totalPages || loading}
              onClick={() => setPage((prev) => prev + 1)}
              className="rounded-lg border p-2 disabled:opacity-40"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      </div>

      {/* Order Details Modal */}
      {(selectedOrder || detailsLoading) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-xl bg-white shadow-xl">

            <div className="sticky top-0 flex items-center justify-between border-b bg-white p-5">
              <h2 className="text-lg font-bold text-gray-800">
                Order Details
              </h2>

              <button
                onClick={() => setSelectedOrder(null)}
                className="rounded-lg p-2 hover:bg-gray-100"
              >
                <X size={20} />
              </button>
            </div>

            {detailsLoading ? (
              <div className="flex justify-center py-16">
                <RefreshCw className="animate-spin text-orange-500" size={30} />
              </div>
            ) : selectedOrder && (
              <div className="space-y-6 p-5">

                {/* Order Information */}
                <div className="rounded-xl bg-gray-50 p-4">
                  <h3 className="mb-3 font-semibold text-gray-800">
                    Order Information
                  </h3>

                  <p className="text-sm text-gray-600">
                    Order Number: <strong>{selectedOrder.orderNumber}</strong>
                  </p>

                  <p className="mt-2 text-sm text-gray-600">
                    Date: {formatDate(selectedOrder.createdAt)}
                  </p>

                  <p className="mt-2 text-sm text-gray-600">
                    Fulfillment: {readable(selectedOrder.fulfillmentType)}
                  </p>

                  <div className="mt-3 flex flex-wrap gap-2">
                    <span className={`rounded-full px-3 py-1 text-xs font-medium capitalize ${statusClass(selectedOrder.orderStatus)}`}>
                      {readable(selectedOrder.orderStatus)}
                    </span>

                    <span className={`rounded-full px-3 py-1 text-xs font-medium capitalize ${statusClass(selectedOrder.paymentStatus)}`}>
                      Payment: {selectedOrder.paymentStatus}
                    </span>
                  </div>
                </div>

                {/* Customer and Provider */}
                <div className="grid gap-4 sm:grid-cols-2">

                  <div className="rounded-xl border p-4">
                    <div className="mb-3 flex items-center gap-2 font-semibold">
                      <UserRound size={18} />
                      Customer
                    </div>

                    <p className="text-sm text-gray-700">
                      {selectedOrder.customer?.name || "Unknown"}
                    </p>

                    <p className="mt-1 text-sm text-gray-500">
                      {selectedOrder.customer?.email || "No email"}
                    </p>

                    <p className="mt-1 text-sm text-gray-500">
                      {selectedOrder.customer?.phone || "No phone"}
                    </p>
                  </div>

                  <div className="rounded-xl border p-4">
                    <div className="mb-3 flex items-center gap-2 font-semibold">
                      <Store size={18} />
                      Provider
                    </div>

                    <p className="text-sm text-gray-700">
                      {selectedOrder.providerProfile?.businessName ||
                        selectedOrder.provider?.businessName ||
                        selectedOrder.provider?.name ||
                        "Unknown"}
                    </p>

                    <p className="mt-1 text-sm text-gray-500">
                      {selectedOrder.provider?.email || "No email"}
                    </p>

                    <p className="mt-1 text-sm text-gray-500">
                      {selectedOrder.provider?.phone || "No phone"}
                    </p>
                  </div>
                </div>

                {/* Items */}
                <div>
                  <h3 className="mb-3 flex items-center gap-2 font-semibold text-gray-800">
                    <Package size={19} />
                    Ordered Items
                  </h3>

                  <div className="overflow-x-auto rounded-xl border">
                    <table className="w-full text-sm">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="p-3 text-left">Item</th>
                          <th className="p-3 text-center">Quantity</th>
                          <th className="p-3 text-right">Price</th>
                        </tr>
                      </thead>

                      <tbody className="divide-y">
                        {selectedOrder.items?.map((item, index) => (
                          <tr key={item._id || index}>
                            <td className="p-3">
                              {item.foodName || item.foodItem?.name || "Food item"}
                            </td>

                            <td className="p-3 text-center">
                              {item.quantity}
                            </td>

                            <td className="p-3 text-right">
                              {formatCurrency(item.itemTotal)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Pricing */}
                <div className="rounded-xl border p-4">
                  <h3 className="mb-3 flex items-center gap-2 font-semibold">
                    <IndianRupee size={18} />
                    Payment Summary
                  </h3>

                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span>Subtotal</span>
                      <span>{formatCurrency(selectedOrder.pricing?.subtotal)}</span>
                    </div>

                    <div className="flex justify-between">
                      <span>Delivery Fee</span>
                      <span>{formatCurrency(selectedOrder.pricing?.deliveryFee)}</span>
                    </div>

                    <div className="flex justify-between">
                      <span>Discount</span>
                      <span>{formatCurrency(selectedOrder.pricing?.discount)}</span>
                    </div>

                    <div className="flex justify-between border-t pt-3 text-base font-bold">
                      <span>Total</span>
                      <span>
                        {formatCurrency(selectedOrder.pricing?.total)}
                      </span>
                    </div>

                    <p className="pt-2 text-gray-500">
                      Payment Method: {selectedOrder.paymentMethod || "—"}
                    </p>
                  </div>
                </div>

                {/* Delivery Address */}
                {selectedOrder.fulfillmentType === "delivery" && (
                  <div className="rounded-xl border p-4">
                    <h3 className="mb-3 flex items-center gap-2 font-semibold">
                      <MapPin size={18} />
                      Delivery Address
                    </h3>

                    <div className="text-sm leading-6 text-gray-600">
                      {[
                        selectedOrder.deliveryAddress?.fullName,
                        selectedOrder.deliveryAddress?.phone,
                        selectedOrder.deliveryAddress?.houseNumber,
                        selectedOrder.deliveryAddress?.street,
                        selectedOrder.deliveryAddress?.locality,
                        selectedOrder.deliveryAddress?.landmark,
                        selectedOrder.deliveryAddress?.city,
                        selectedOrder.deliveryAddress?.state,
                        selectedOrder.deliveryAddress?.pincode,
                      ]
                        .filter(Boolean)
                        .join(", ") || "Address unavailable"}
                    </div>
                  </div>
                )}

                {selectedOrder.customerNote && (
                  <div className="rounded-xl border p-4">
                    <h3 className="mb-2 font-semibold">Customer Note</h3>
                    <p className="text-sm text-gray-600">
                      {selectedOrder.customerNote}
                    </p>
                  </div>
                )}

                {selectedOrder.cancellationReason && (
                  <div className="rounded-xl border border-red-200 bg-red-50 p-4">
                    <h3 className="mb-2 font-semibold text-red-700">
                      Cancellation Reason
                    </h3>
                    <p className="text-sm text-red-600">
                      {selectedOrder.cancellationReason}
                    </p>
                  </div>
                )}

              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminOrdersPage;