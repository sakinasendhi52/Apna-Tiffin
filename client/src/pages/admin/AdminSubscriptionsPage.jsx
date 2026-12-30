import { useEffect, useState } from "react";
import {
  Search,
  Eye,
  RefreshCw,
  X,
  CalendarDays,
  User,
  Store,
  IndianRupee,
} from "lucide-react";
import api from "../../services/api";

const statusColors = {
  pending: "bg-yellow-100 text-yellow-700",
  active: "bg-green-100 text-green-700",
  paused: "bg-orange-100 text-orange-700",
  cancelled: "bg-red-100 text-red-700",
  completed: "bg-blue-100 text-blue-700",
  rejected: "bg-red-100 text-red-700",
};

const paymentColors = {
  pending: "bg-yellow-100 text-yellow-700",
  paid: "bg-green-100 text-green-700",
  partially_paid: "bg-orange-100 text-orange-700",
  failed: "bg-red-100 text-red-700",
  refunded: "bg-purple-100 text-purple-700",
};

const formatDate = (date) => {
  if (!date) return "—";
  return new Date(date).toLocaleDateString("en-IN");
};

const formatMoney = (amount) =>
  `₹${Number(amount || 0).toLocaleString("en-IN")}`;

const AdminSubscriptionsPage = () => {
  const [subscriptions, setSubscriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [paymentStatus, setPaymentStatus] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalSubscriptions, setTotalSubscriptions] = useState(0);

  const [selectedSubscription, setSelectedSubscription] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);

  const fetchSubscriptions = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/admin/subscriptions", {
        params: {
          search,
          status,
          paymentStatus,
          page,
          limit: 20,
        },
      });

      const data = response.data.data;

      setSubscriptions(data.subscriptions || []);
      setTotalPages(data.totalPages || 1);
      setTotalSubscriptions(data.totalSubscriptions || 0);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load subscriptions."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSubscriptions();
  }, [search, status, paymentStatus, page]);

  const openDetails = async (subscriptionId) => {
    try {
      setDetailsLoading(true);
      setSelectedSubscription(null);

      const response = await api.get(
        `/admin/subscriptions/${subscriptionId}`
      );

      setSelectedSubscription(response.data.data);
    } catch (err) {
      alert(
        err.response?.data?.message ||
          "Unable to load subscription details."
      );
    } finally {
      setDetailsLoading(false);
    }
  };

  const clearFilters = () => {
    setSearch("");
    setStatus("");
    setPaymentStatus("");
    setPage(1);
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      {/* Header */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">
            Subscription Management
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Monitor customer subscriptions and payments.
          </p>
        </div>

        <button
          onClick={fetchSubscriptions}
          className="flex items-center gap-2 rounded-lg border bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {/* Summary */}
      <div className="mb-6 rounded-xl border bg-white p-5">
        <p className="text-sm text-gray-500">
          Total subscriptions
        </p>
        <p className="mt-1 text-3xl font-bold text-gray-800">
          {totalSubscriptions}
        </p>
      </div>

      {/* Filters */}
      <div className="mb-6 grid grid-cols-1 gap-3 rounded-xl border bg-white p-4 md:grid-cols-4">
        <div className="relative">
          <Search
            size={18}
            className="absolute left-3 top-3 text-gray-400"
          />
          <input
            type="text"
            placeholder="Search customer, provider, plan..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="w-full rounded-lg border py-2.5 pl-10 pr-3 text-sm outline-none focus:border-orange-400"
          />
        </div>

        <select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
          className="rounded-lg border px-3 py-2.5 text-sm outline-none focus:border-orange-400"
        >
          <option value="">All subscription statuses</option>
          <option value="pending">Pending</option>
          <option value="active">Active</option>
          <option value="paused">Paused</option>
          <option value="cancelled">Cancelled</option>
          <option value="completed">Completed</option>
          <option value="rejected">Rejected</option>
        </select>

        <select
          value={paymentStatus}
          onChange={(e) => {
            setPaymentStatus(e.target.value);
            setPage(1);
          }}
          className="rounded-lg border px-3 py-2.5 text-sm outline-none focus:border-orange-400"
        >
          <option value="">All payment statuses</option>
          <option value="pending">Pending</option>
          <option value="paid">Paid</option>
          <option value="partially_paid">Partially paid</option>
          <option value="failed">Failed</option>
          <option value="refunded">Refunded</option>
        </select>

        <button
          onClick={clearFilters}
          className="rounded-lg border px-3 py-2.5 text-sm font-medium text-gray-600 hover:bg-gray-50"
        >
          Clear filters
        </button>
      </div>

      {/* Error */}
      {error && (
        <div className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">
          {error}
        </div>
      )}

      {/* Table */}
      <div className="overflow-hidden rounded-xl border bg-white">
        {loading ? (
          <div className="p-10 text-center text-gray-500">
            Loading subscriptions...
          </div>
        ) : subscriptions.length === 0 ? (
          <div className="p-10 text-center text-gray-500">
            No subscriptions found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-212.5 text-left text-sm">
              <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                <tr>
                  <th className="px-5 py-4">Customer</th>
                  <th className="px-5 py-4">Provider</th>
                  <th className="px-5 py-4">Plan</th>
                  <th className="px-5 py-4">Amount</th>
                  <th className="px-5 py-4">Subscription</th>
                  <th className="px-5 py-4">Payment</th>
                  <th className="px-5 py-4">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y">
                {subscriptions.map((subscription) => (
                  <tr
                    key={subscription._id}
                    className="hover:bg-gray-50"
                  >
                    <td className="px-5 py-4">
                      <p className="font-semibold text-gray-800">
                        {subscription.customer?.name || "Unknown"}
                      </p>
                      <p className="text-xs text-gray-500">
                        {subscription.customer?.email || ""}
                      </p>
                    </td>

                    <td className="px-5 py-4">
                      {subscription.providerProfile?.businessName ||
                        "Unknown provider"}
                    </td>

                    <td className="px-5 py-4">
                      {subscription.planSnapshot?.name || "—"}
                    </td>

                    <td className="px-5 py-4 font-semibold">
                      {formatMoney(subscription.totalPrice)}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          statusColors[subscription.status] ||
                          "bg-gray-100 text-gray-600"
                        }`}
                      >
                        {subscription.status}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          paymentColors[subscription.paymentStatus] ||
                          "bg-gray-100 text-gray-600"
                        }`}
                      >
                        {subscription.paymentStatus?.replaceAll(
                          "_",
                          " "
                        )}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <button
                        onClick={() => openDetails(subscription._id)}
                        className="flex items-center gap-1 rounded-lg bg-orange-50 px-3 py-2 text-xs font-semibold text-orange-600 hover:bg-orange-100"
                      >
                        <Eye size={15} />
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {!loading && subscriptions.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-3 border-t px-5 py-4">
            <p className="text-sm text-gray-500">
              Page {page} of {totalPages}
            </p>

            <div className="flex gap-2">
              <button
                disabled={page <= 1}
                onClick={() => setPage((prev) => prev - 1)}
                className="rounded-lg border px-4 py-2 text-sm disabled:opacity-40"
              >
                Previous
              </button>

              <button
                disabled={page >= totalPages}
                onClick={() => setPage((prev) => prev + 1)}
                className="rounded-lg border px-4 py-2 text-sm disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Details Modal */}
      {(selectedSubscription || detailsLoading) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3">
          <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-xl bg-white shadow-xl">
            {detailsLoading ? (
              <div className="p-12 text-center text-gray-500">
                Loading subscription details...
              </div>
            ) : selectedSubscription && (
              <>
                <div className="sticky top-0 flex items-center justify-between border-b bg-white px-5 py-4">
                  <div>
                    <h2 className="text-lg font-bold text-gray-800">
                      Subscription Details
                    </h2>
                    <p className="text-xs text-gray-500">
                      ID: {selectedSubscription._id}
                    </p>
                  </div>

                  <button
                    onClick={() => setSelectedSubscription(null)}
                    className="rounded-lg p-2 hover:bg-gray-100"
                  >
                    <X size={20} />
                  </button>
                </div>

                <div className="space-y-6 p-5">
                  {/* Customer and Provider */}
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="rounded-lg bg-gray-50 p-4">
                      <div className="mb-2 flex items-center gap-2 text-gray-500">
                        <User size={17} />
                        <span className="text-sm font-semibold">
                          Customer
                        </span>
                      </div>
                      <p className="font-semibold">
                        {selectedSubscription.customer?.name || "—"}
                      </p>
                      <p className="text-sm text-gray-500">
                        {selectedSubscription.customer?.email || "—"}
                      </p>
                      <p className="text-sm text-gray-500">
                        {selectedSubscription.customer?.phone || "—"}
                      </p>
                    </div>

                    <div className="rounded-lg bg-gray-50 p-4">
                      <div className="mb-2 flex items-center gap-2 text-gray-500">
                        <Store size={17} />
                        <span className="text-sm font-semibold">
                          Provider
                        </span>
                      </div>
                      <p className="font-semibold">
                        {selectedSubscription.providerProfile?.businessName ||
                          "—"}
                      </p>
                    </div>
                  </div>

                  {/* Plan */}
                  <div>
                    <h3 className="mb-3 font-bold text-gray-800">
                      Plan Information
                    </h3>

                    <div className="grid gap-3 rounded-lg border p-4 sm:grid-cols-2">
                      <Detail
                        label="Plan name"
                        value={selectedSubscription.planSnapshot?.name}
                      />
                      <Detail
                        label="Plan type"
                        value={selectedSubscription.planSnapshot?.planType}
                      />
                      <Detail
                        label="Meal type"
                        value={selectedSubscription.planSnapshot?.mealType}
                      />
                      <Detail
                        label="Food type"
                        value={selectedSubscription.planSnapshot?.foodType}
                      />
                      <Detail
                        label="Meals per week"
                        value={selectedSubscription.planSnapshot?.mealsPerWeek}
                      />
                      <Detail
                        label="Duration"
                        value={
                          selectedSubscription.planSnapshot?.durationDays
                            ? `${selectedSubscription.planSnapshot.durationDays} days`
                            : "—"
                        }
                      />
                    </div>
                  </div>

                  {/* Dates and pricing */}
                  <div>
                    <h3 className="mb-3 font-bold text-gray-800">
                      Subscription and Payment
                    </h3>

                    <div className="grid gap-3 rounded-lg border p-4 sm:grid-cols-2">
                      <Detail
                        label="Start date"
                        value={formatDate(selectedSubscription.startDate)}
                        icon={<CalendarDays size={15} />}
                      />
                      <Detail
                        label="End date"
                        value={formatDate(selectedSubscription.endDate)}
                        icon={<CalendarDays size={15} />}
                      />
                      <Detail
                        label="Total price"
                        value={formatMoney(selectedSubscription.totalPrice)}
                        icon={<IndianRupee size={15} />}
                      />
                      <Detail
                        label="Paid amount"
                        value={formatMoney(selectedSubscription.paidAmount)}
                      />
                      <Detail
                        label="Subscription status"
                        value={selectedSubscription.status}
                      />
                      <Detail
                        label="Payment status"
                        value={selectedSubscription.paymentStatus}
                      />
                      <Detail
                        label="Fulfillment method"
                        value={selectedSubscription.fulfillmentMethod}
                      />
                    </div>
                  </div>

                  {/* Selected Days */}
                  <div>
                    <h3 className="mb-2 font-bold text-gray-800">
                      Selected Days
                    </h3>
                    <p className="rounded-lg bg-gray-50 p-3 text-sm text-gray-600">
                      {selectedSubscription.selectedDays?.join(", ") || "—"}
                    </p>
                  </div>

                  {/* Delivery Address */}
                  {selectedSubscription.deliveryAddress && (
                    <div>
                      <h3 className="mb-2 font-bold text-gray-800">
                        Delivery Address
                      </h3>
                      <div className="rounded-lg bg-gray-50 p-3 text-sm text-gray-600">
                        {[
                          selectedSubscription.deliveryAddress.fullName,
                          selectedSubscription.deliveryAddress.houseNumber,
                          selectedSubscription.deliveryAddress.street,
                          selectedSubscription.deliveryAddress.locality,
                          selectedSubscription.deliveryAddress.city,
                          selectedSubscription.deliveryAddress.state,
                          selectedSubscription.deliveryAddress.pincode,
                        ]
                          .filter(Boolean)
                          .join(", ") || "—"}
                      </div>
                    </div>
                  )}

                  {/* Special Instructions */}
                  {selectedSubscription.specialInstructions && (
                    <div>
                      <h3 className="mb-2 font-bold text-gray-800">
                        Special Instructions
                      </h3>
                      <p className="rounded-lg bg-gray-50 p-3 text-sm text-gray-600">
                        {selectedSubscription.specialInstructions}
                      </p>
                    </div>
                  )}

                  {/* Delivery Records */}
                  <div>
                    <h3 className="mb-3 font-bold text-gray-800">
                      Delivery Records
                    </h3>

                    {!selectedSubscription.deliveryRecords?.length ? (
                      <p className="rounded-lg bg-gray-50 p-3 text-sm text-gray-500">
                        No delivery records available.
                      </p>
                    ) : (
                      <div className="space-y-2">
                        {selectedSubscription.deliveryRecords.map(
                          (record, index) => (
                            <div
                              key={record._id || index}
                              className="flex flex-wrap justify-between gap-2 rounded-lg border p-3 text-sm"
                            >
                              <div>
                                <p className="font-semibold">
                                  {formatDate(record.date)}
                                </p>
                                <p className="text-xs text-gray-500">
                                  {record.mealType || "Meal"}
                                </p>
                              </div>

                              <span className="h-fit rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold">
                                {record.status}
                              </span>
                            </div>
                          )
                        )}
                      </div>
                    )}
                  </div>

                  {/* Cancellation */}
                  {selectedSubscription.cancellationReason && (
                    <div>
                      <h3 className="mb-2 font-bold text-gray-800">
                        Cancellation Reason
                      </h3>
                      <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
                        {selectedSubscription.cancellationReason}
                      </p>
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

const Detail = ({ label, value, icon }) => (
  <div>
    <p className="mb-1 flex items-center gap-1 text-xs text-gray-500">
      {icon}
      {label}
    </p>
    <p className="text-sm font-semibold capitalize text-gray-800">
      {value ?? "—"}
    </p>
  </div>
);

export default AdminSubscriptionsPage;