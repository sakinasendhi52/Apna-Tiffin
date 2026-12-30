import { useEffect, useMemo, useState } from "react";

import {
  Package,
  CalendarDays,
  IndianRupee,
  Users,
  CheckCircle,
  RefreshCw,
  LoaderCircle,
  Truck,
  User,
  MapPin,
  Utensils,
  Lock,
  Search,
  Clock,
  ChefHat,
  ClipboardList,
} from "lucide-react";

import api from "../../services/api";

// ==========================================
// DATE HELPERS
// ==========================================

const getDateKey = (date) => {
  const d = new Date(date);

  if (Number.isNaN(d.getTime())) return "";

  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(
    2,
    "0"
  )}-${String(d.getDate()).padStart(2, "0")}`;
};

const getTodayKey = () => getDateKey(new Date());

const getTomorrowKey = () => {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);

  return getDateKey(tomorrow);
};

const formatDate = (date) => {
  if (!date) return "Not available";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const formatDateTime = (date) => {
  if (!date) return "Not available";

  return new Date(date).toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  });
};

const formatLabel = (value) => {
  if (!value) return "Not specified";

  return value.replaceAll("_", " ");
};

const money = (amount) =>
  `₹${Number(amount || 0).toLocaleString("en-IN")}`;

const getRemainingDays = (endDate) => {
  if (!endDate) return 0;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const end = new Date(endDate);
  end.setHours(0, 0, 0, 0);

  return Math.max(
    0,
    Math.ceil((end - today) / (1000 * 60 * 60 * 24))
  );
};

// ==========================================
// MEAL UPDATE PERMISSION
// ==========================================

const canUpdateMeal = (delivery) => {
  if (!delivery?.deliveryDate) return false;

  const mealDate = getDateKey(delivery.deliveryDate);

  return (
    mealDate === getTodayKey() ||
    mealDate === getTomorrowKey()
  );
};

const getMealDateCategory = (delivery) => {
  const mealDate = getDateKey(delivery.deliveryDate);

  if (mealDate === getTodayKey()) return "today";

  if (mealDate === getTomorrowKey()) return "tomorrow";

  if (mealDate > getTomorrowKey()) return "upcoming";

  return "history";
};

// ==========================================
// STATUS STYLES
// ==========================================

const orderStatusStyles = {
  placed: "bg-yellow-100 text-yellow-800",
  accepted: "bg-blue-100 text-blue-800",
  preparing: "bg-orange-100 text-orange-800",
  ready: "bg-purple-100 text-purple-800",
  out_for_delivery: "bg-indigo-100 text-indigo-800",
  delivered: "bg-green-100 text-green-800",
  ready_for_pickup: "bg-purple-100 text-purple-800",
  picked_up: "bg-green-100 text-green-800",
  rejected: "bg-red-100 text-red-800",
  cancelled: "bg-gray-100 text-gray-700",
};

const subscriptionStatusStyles = {
  pending: "bg-yellow-100 text-yellow-800",
  active: "bg-green-100 text-green-800",
  paused: "bg-orange-100 text-orange-800",
  completed: "bg-blue-100 text-blue-800",
  rejected: "bg-red-100 text-red-800",
  cancelled: "bg-gray-100 text-gray-700",
};

const deliveryStatusStyles = {
  pending: "bg-yellow-100 text-yellow-800",
  preparing: "bg-orange-100 text-orange-800",
  out_for_delivery: "bg-indigo-100 text-indigo-800",
  delivered: "bg-green-100 text-green-800",
  ready_for_pickup: "bg-purple-100 text-purple-800",
  picked_up: "bg-green-100 text-green-800",
  skipped: "bg-gray-100 text-gray-700",
  missed: "bg-red-100 text-red-800",
};

// ==========================================
// STATUS TRANSITIONS
// ==========================================

const getNextOrderStatus = (order) => {
  if (order.fulfillmentType === "delivery") {
    const transitions = {
      accepted: "preparing",
      preparing: "ready",
      ready: "out_for_delivery",
      out_for_delivery: "delivered",
    };

    return transitions[order.orderStatus];
  }

  const transitions = {
    accepted: "preparing",
    preparing: "ready_for_pickup",
    ready_for_pickup: "picked_up",
  };

  return transitions[order.orderStatus];
};

const getNextDeliveryStatus = (subscription, delivery) => {
  if (subscription.fulfillmentMethod === "pickup") {
    const transitions = {
      pending: "preparing",
      preparing: "ready_for_pickup",
      ready_for_pickup: "picked_up",
    };

    return transitions[delivery.status] || null;
  }

  const transitions = {
    pending: "preparing",
    preparing: "out_for_delivery",
    out_for_delivery: "delivered",
  };

  return transitions[delivery.status] || null;
};

// ==========================================
// MAIN COMPONENT
// ==========================================

export default function ProviderOrdersPage() {
  const [activeTab, setActiveTab] = useState("orders");

  const [orders, setOrders] = useState([]);
  const [subscriptions, setSubscriptions] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [orderFilter, setOrderFilter] = useState("all");
  const [subscriptionFilter, setSubscriptionFilter] = useState("all");

  const [mealFilter, setMealFilter] = useState("today");
  const [mealStatusFilter, setMealStatusFilter] = useState("all");

  const [searchTerm, setSearchTerm] = useState("");

  const [processingId, setProcessingId] = useState("");
  const [deliveryProcessingId, setDeliveryProcessingId] = useState("");

  const [expandedSubscription, setExpandedSubscription] = useState("");

  // ==========================================
  // FETCH DATA
  // ==========================================

  const fetchData = async () => {
    try {
      setLoading(true);
      setError("");

      const [orderResponse, subscriptionResponse] =
        await Promise.all([
          api.get("/orders/orders?limit=100"),
          api.get("/subscriptions/provider/my"),
        ]);

      setOrders(orderResponse.data.data || []);

      setSubscriptions(
        subscriptionResponse.data.subscriptions || []
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load orders and subscriptions."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // ==========================================
  // ALL SUBSCRIPTION MEALS
  // ==========================================

  const allMeals = useMemo(() => {
    return subscriptions.flatMap((subscription) =>
      (subscription.deliveryRecords || []).map((delivery) => ({
        subscription,
        delivery,
      }))
    );
  }, [subscriptions]);

  // ==========================================
  // MEAL SUMMARY
  // ==========================================

  const todayMeals = allMeals.filter(
    ({ delivery }) =>
      getMealDateCategory(delivery) === "today"
  );

  const tomorrowMeals = allMeals.filter(
    ({ delivery }) =>
      getMealDateCategory(delivery) === "tomorrow"
  );

  const pendingMeals = allMeals.filter(
    ({ delivery }) => delivery.status === "pending"
  );

  const preparingMeals = allMeals.filter(
    ({ delivery }) => delivery.status === "preparing"
  );

  const readyMeals = allMeals.filter(
    ({ delivery }) =>
      ["ready_for_pickup", "out_for_delivery"].includes(
        delivery.status
      )
  );

  const completedMeals = allMeals.filter(
    ({ delivery }) =>
      ["delivered", "picked_up"].includes(delivery.status)
  );

  // ==========================================
  // FOOD ORDER SUMMARY
  // ==========================================

  const todayOrders = orders.filter(
    (order) =>
      getDateKey(order.createdAt) === getTodayKey()
  );

  const newOrders = orders.filter(
    (order) => order.orderStatus === "placed"
  ).length;

  const activeSubscriptions = subscriptions.filter(
    (subscription) => subscription.status === "active"
  ).length;

  const completedOrders = orders.filter((order) =>
    ["delivered", "picked_up"].includes(order.orderStatus)
  ).length;

  const revenue = orders.reduce((total, order) => {
    if (
      ["delivered", "picked_up"].includes(order.orderStatus)
    ) {
      return total + Number(order.pricing?.total || 0);
    }

    return total;
  }, 0);

  // ==========================================
  // ORDER FILTERING
  // ==========================================

  const filteredOrders = useMemo(() => {
    if (orderFilter === "all") return orders;

    if (orderFilter === "ongoing") {
      return orders.filter((order) =>
        [
          "accepted",
          "preparing",
          "ready",
          "out_for_delivery",
          "ready_for_pickup",
        ].includes(order.orderStatus)
      );
    }

    if (orderFilter === "completed") {
      return orders.filter((order) =>
        ["delivered", "picked_up"].includes(order.orderStatus)
      );
    }

    return orders.filter(
      (order) => order.orderStatus === orderFilter
    );
  }, [orders, orderFilter]);

  const filteredSubscriptions = useMemo(() => {
    if (subscriptionFilter === "all") return subscriptions;

    return subscriptions.filter(
      (subscription) =>
        subscription.status === subscriptionFilter
    );
  }, [subscriptions, subscriptionFilter]);

  // ==========================================
  // MEAL FILTERING
  // ==========================================

  const filteredMeals = useMemo(() => {
    return allMeals.filter(({ subscription, delivery }) => {
      const category = getMealDateCategory(delivery);

      if (mealFilter !== "all" && category !== mealFilter) {
        return false;
      }

      if (
        mealStatusFilter !== "all" &&
        delivery.status !== mealStatusFilter
      ) {
        return false;
      }

      const customerName =
        subscription.customer?.name ||
        subscription.customer?.fullName ||
        "";

      const planName =
        subscription.planSnapshot?.name || "";

      const search = searchTerm.toLowerCase();

      if (
        search &&
        !customerName.toLowerCase().includes(search) &&
        !planName.toLowerCase().includes(search)
      ) {
        return false;
      }

      return true;
    });
  }, [
    allMeals,
    mealFilter,
    mealStatusFilter,
    searchTerm,
  ]);

  // ==========================================
  // ACCEPT / REJECT FOOD ORDER
  // ==========================================

  const handleOrderDecision = async (order, decision) => {
    let rejectionReason = "";

    if (decision === "rejected") {
      rejectionReason = window.prompt(
        "Please enter the reason for rejecting this order:"
      );

      if (!rejectionReason?.trim()) return;
    }

    if (
      !window.confirm(
        `Are you sure you want to ${decision} this order?`
      )
    ) {
      return;
    }

    try {
      setProcessingId(order._id);

      await api.patch(`/orders/${order._id}/decision`, {
        decision,
        rejectionReason,
      });

      alert(`Order ${decision} successfully.`);

      await fetchData();
    } catch (err) {
      alert(
        err.response?.data?.message ||
          "Unable to update order."
      );
    } finally {
      setProcessingId("");
    }
  };

  // ==========================================
  // UPDATE FOOD ORDER
  // ==========================================

  const handleOrderStatus = async (order) => {
    const nextStatus = getNextOrderStatus(order);

    if (!nextStatus) return;

    let estimatedDeliveryAt;

    if (nextStatus === "out_for_delivery") {
      const eta = window.prompt(
        "Enter estimated delivery time (example: 2026-12-27T15:30):"
      );

      if (!eta) return;

      const parsedDate = new Date(eta);

      if (
        Number.isNaN(parsedDate.getTime()) ||
        parsedDate <= new Date()
      ) {
        alert("Please enter a valid future delivery time.");
        return;
      }

      estimatedDeliveryAt = parsedDate.toISOString();
    }

    if (
      !window.confirm(
        `Change order status to ${formatLabel(nextStatus)}?`
      )
    ) {
      return;
    }

    try {
      setProcessingId(order._id);

      await api.patch(`/orders/${order._id}/status`, {
        status: nextStatus,
        estimatedDeliveryAt,
      });

      alert("Order status updated successfully.");

      await fetchData();
    } catch (err) {
      alert(
        err.response?.data?.message ||
          "Unable to update order status."
      );
    } finally {
      setProcessingId("");
    }
  };

  // ==========================================
  // UPDATE SUBSCRIPTION MEAL
  // ==========================================

  const handleDeliveryStatus = async (
    subscription,
    delivery,
    status
  ) => {
    // FRONTEND DATE PROTECTION
    if (!canUpdateMeal(delivery)) {
      alert(
        "This meal is locked. You can update meals only for today and tomorrow."
      );
      return;
    }

    if (subscription.status !== "active") {
      alert("Only active subscriptions can be updated.");
      return;
    }

    if (
      !window.confirm(
        `Update ${formatDate(delivery.deliveryDate)} meal to ${formatLabel(status)}?`
      )
    ) {
      return;
    }

    try {
      setDeliveryProcessingId(delivery._id);

      await api.patch(
        `/subscriptions/${subscription._id}/deliveries/${delivery._id}/status`,
        { status }
      );

      alert("Subscription meal updated successfully.");

      await fetchData();
    } catch (err) {
      alert(
        err.response?.data?.message ||
          "Unable to update subscription meal."
      );
    } finally {
      setDeliveryProcessingId("");
    }
  };

  // ==========================================
  // RENDER
  // ==========================================

  return (
    <div className="min-h-screen bg-tiffin-background px-4 py-8 sm:px-6 lg:px-10">

      <div className="mx-auto max-w-7xl">

        {/* HEADER */}

        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

          <div>
            <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-tiffin-primary">
              Provider Dashboard
            </p>

            <h1 className="text-3xl font-bold text-tiffin-secondary">
              Orders & Meal Management
            </h1>

            <p className="mt-2 text-gray-600">
              Manage food orders and daily subscription meals.
            </p>
          </div>

          <button
            onClick={fetchData}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-tiffin-primary px-5 py-3 font-semibold text-tiffin-primary hover:bg-rose-50 disabled:opacity-50"
          >
            <RefreshCw
              size={18}
              className={loading ? "animate-spin" : ""}
            />

            Refresh
          </button>

        </div>

        {/* SUMMARY CARDS */}

        <div className="mb-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">

          <SummaryCard
            title="New Food Orders"
            value={newOrders}
            icon={<Package />}
            color="text-yellow-600"
          />

          <SummaryCard
            title="Active Subscriptions"
            value={activeSubscriptions}
            icon={<Users />}
            color="text-green-600"
          />

          <SummaryCard
            title="Today's Meals"
            value={todayMeals.length}
            icon={<CalendarDays />}
            color="text-indigo-600"
          />

          <SummaryCard
            title="Completed Meals"
            value={completedMeals.length}
            icon={<CheckCircle />}
            color="text-green-600"
          />

          <SummaryCard
            title="Order Revenue"
            value={money(revenue)}
            icon={<IndianRupee />}
            color="text-tiffin-primary"
          />

        </div>

        {/* MAIN TABS */}

        <div className="mb-6 flex flex-wrap gap-3 border-b border-gray-200 pb-4">

          <button
            onClick={() => setActiveTab("orders")}
            className={`inline-flex items-center gap-2 rounded-xl px-5 py-3 font-semibold ${
              activeTab === "orders"
                ? "bg-tiffin-primary text-white"
                : "bg-white text-gray-600 hover:bg-rose-50"
            }`}
          >
            <Package size={18} />
            Food Orders ({orders.length})
          </button>

          <button
            onClick={() => setActiveTab("subscriptions")}
            className={`inline-flex items-center gap-2 rounded-xl px-5 py-3 font-semibold ${
              activeTab === "subscriptions"
                ? "bg-tiffin-primary text-white"
                : "bg-white text-gray-600 hover:bg-rose-50"
            }`}
          >
            <CalendarDays size={18} />
            Subscription Management
          </button>

        </div>

        {/* LOADING */}

        {loading && (
          <div className="flex justify-center py-20">
            <LoaderCircle
              size={40}
              className="animate-spin text-tiffin-primary"
            />
          </div>
        )}

        {/* ERROR */}

        {!loading && error && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-red-700">
            {error}

            <button
              onClick={fetchData}
              className="ml-2 font-semibold underline"
            >
              Try Again
            </button>
          </div>
        )}

        {/* ====================================== */}
        {/* FOOD ORDERS */}
        {/* ====================================== */}

        {!loading && !error && activeTab === "orders" && (

          <>

            <div className="mb-6 flex flex-wrap gap-2">

              {[
                "all",
                "placed",
                "ongoing",
                "delivered",
                "picked_up",
                "cancelled",
                "rejected",
                "completed",
              ].map((filter) => (

                <button
                  key={filter}
                  onClick={() => setOrderFilter(filter)}
                  className={`rounded-full px-4 py-2 text-sm font-semibold capitalize ${
                    orderFilter === filter
                      ? "bg-tiffin-primary text-white"
                      : "border border-gray-200 bg-white text-gray-600 hover:bg-rose-50"
                  }`}
                >
                  {formatLabel(filter)}
                </button>

              ))}

            </div>

            {filteredOrders.length === 0 && (

              <EmptyState
                icon={<Package size={48} />}
                title="No Food Orders Found"
                description="Customer food orders will appear here."
              />

            )}

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">

              {filteredOrders.map((order) => {

                const nextStatus = getNextOrderStatus(order);

                const customer = order.customer;
                const address = order.deliveryAddress;

                return (

                  <div
                    key={order._id}
                    className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm"
                  >

                    <div className="mb-5 flex items-start justify-between gap-3">

                      <div>
                        <h2 className="text-xl font-bold text-tiffin-secondary">
                          {order.orderNumber || "Food Order"}
                        </h2>

                        <p className="mt-1 text-xs text-gray-400">
                          {formatDateTime(order.createdAt)}
                        </p>
                      </div>

                      <StatusBadge
                        status={order.orderStatus}
                        styles={orderStatusStyles}
                      />

                    </div>

                    <div className="mb-5 flex items-center gap-3">

                      <User className="text-tiffin-primary" />

                      <div>
                        <p className="text-xs text-gray-500">
                          Customer
                        </p>

                        <p className="font-semibold text-gray-800">
                          {customer?.name || "Customer"}
                        </p>

                        <p className="text-sm text-gray-500">
                          {customer?.phone || customer?.email || ""}
                        </p>
                      </div>

                    </div>

                    <div className="mb-5 rounded-xl bg-gray-50 p-4">

                      <div className="mb-3 flex items-center gap-2 font-semibold text-gray-700">
                        <Utensils
                          size={18}
                          className="text-tiffin-primary"
                        />
                        Ordered Items
                      </div>

                      <div className="space-y-3">

                        {order.items?.map((item, index) => (

                          <div
                            key={item._id || index}
                            className="flex items-center justify-between gap-3 text-sm"
                          >
                            <span className="text-gray-700">
                              {item.foodName ||
                                item.foodItem?.name ||
                                "Food Item"}{" "}
                              × {item.quantity}
                            </span>

                            <span className="font-semibold">
                              {money(item.itemTotal)}
                            </span>
                          </div>

                        ))}

                      </div>

                      <div className="mt-4 flex justify-between border-t pt-3">

                        <span className="font-semibold">
                          Total Amount
                        </span>

                        <span className="text-lg font-bold text-tiffin-primary">
                          {money(order.pricing?.total)}
                        </span>

                      </div>

                    </div>

                    <div className="mb-5 grid grid-cols-2 gap-4 text-sm">

                      <InfoItem
                        label="Fulfillment"
                        value={formatLabel(order.fulfillmentType)}
                      />

                      <InfoItem
                        label="Payment"
                        value={formatLabel(order.paymentMethod)}
                      />

                      <InfoItem
                        label="Payment Status"
                        value={formatLabel(order.paymentStatus)}
                      />

                      {order.estimatedDeliveryAt && (

                        <InfoItem
                          label="Estimated Delivery"
                          value={formatDateTime(order.estimatedDeliveryAt)}
                        />

                      )}

                    </div>

                    {order.fulfillmentType === "delivery" && address && (

                      <div className="mb-5 rounded-xl bg-rose-50 p-4">

                        <div className="mb-2 flex items-center gap-2 font-semibold text-tiffin-secondary">
                          <MapPin size={18} />
                          Delivery Address
                        </div>

                        <p className="text-sm leading-6 text-gray-600">
                          {address.fullName}, {address.houseNumber},{" "}
                          {address.street}, {address.locality},{" "}
                          {address.city}, {address.state} - {address.pincode}
                        </p>

                        <p className="mt-1 text-sm text-gray-600">
                          Phone: {address.phone}
                        </p>

                      </div>

                    )}

                    {order.customerNote && (

                      <div className="mb-5 text-sm">

                        <p className="font-semibold text-gray-700">
                          Customer Note
                        </p>

                        <p className="mt-1 text-gray-500">
                          {order.customerNote}
                        </p>

                      </div>

                    )}

                    {order.orderStatus === "placed" && (

                      <div className="grid grid-cols-2 gap-3 border-t pt-5">

                        <button
                          onClick={() =>
                            handleOrderDecision(order, "accepted")
                          }
                          disabled={processingId === order._id}
                          className="flex items-center justify-center gap-2 rounded-lg bg-green-600 px-3 py-3 text-sm font-semibold text-white hover:bg-green-700 disabled:opacity-50"
                        >
                          <CheckCircle size={17} />
                          Accept
                        </button>

                        <button
                          onClick={() =>
                            handleOrderDecision(order, "rejected")
                          }
                          disabled={processingId === order._id}
                          className="rounded-lg bg-red-50 px-3 py-3 text-sm font-semibold text-red-600 hover:bg-red-100 disabled:opacity-50"
                        >
                          Reject
                        </button>

                      </div>

                    )}

                    {nextStatus && (

                      <div className="mt-5 border-t pt-5">

                        <p className="mb-3 text-sm font-semibold text-gray-600">
                          Update Order Progress
                        </p>

                        <button
                          onClick={() => handleOrderStatus(order)}
                          disabled={processingId === order._id}
                          className="flex w-full items-center justify-center gap-2 rounded-xl bg-tiffin-primary px-4 py-3 font-semibold text-white hover:opacity-90 disabled:opacity-50"
                        >
                          {processingId === order._id ? (
                            <LoaderCircle
                              size={18}
                              className="animate-spin"
                            />
                          ) : (
                            <Truck size={18} />
                          )}

                          Mark as {formatLabel(nextStatus)}
                        </button>

                      </div>

                    )}

                    {["delivered", "picked_up"].includes(
                      order.orderStatus
                    ) && (

                      <div className="mt-5 rounded-xl bg-green-50 p-4 text-center text-sm font-semibold text-green-700">

                        <CheckCircle
                          size={20}
                          className="mx-auto mb-2"
                        />

                        Order Completed

                        {order.deliveredAt && (
                          <p className="mt-1 font-normal">
                            {formatDateTime(order.deliveredAt)}
                          </p>
                        )}

                      </div>

                    )}

                  </div>

                );

              })}

            </div>

          </>

        )}

        {/* ====================================== */}
        {/* SUBSCRIPTION MANAGEMENT */}
        {/* ====================================== */}

        {!loading && !error && activeTab === "subscriptions" && (

          <>

            {/* SUBSCRIPTION SUMMARY */}

            <div className="mb-7 grid grid-cols-2 gap-4 md:grid-cols-4">

              <SmallSummary
                title="Today's Meals"
                value={todayMeals.length}
                icon={<CalendarDays />}
              />

              <SmallSummary
                title="Tomorrow's Meals"
                value={tomorrowMeals.length}
                icon={<Clock />}
              />

              <SmallSummary
                title="Preparing"
                value={preparingMeals.length}
                icon={<ChefHat />}
              />

              <SmallSummary
                title="Ready"
                value={readyMeals.length}
                icon={<CheckCircle />}
              />

            </div>

            {/* DATE FILTERS */}

            <div className="mb-5 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">

              <h2 className="mb-4 flex items-center gap-2 text-lg font-bold text-tiffin-secondary">
                <ClipboardList
                  size={20}
                  className="text-tiffin-primary"
                />
                Daily Meal Management
              </h2>

              <div className="mb-5 grid grid-cols-2 gap-2 sm:grid-cols-5">

                {[
                  {
                    id: "today",
                    label: "Today",
                    count: todayMeals.length,
                  },
                  {
                    id: "tomorrow",
                    label: "Tomorrow",
                    count: tomorrowMeals.length,
                  },
                  {
                    id: "upcoming",
                    label: "Upcoming",
                    count: allMeals.filter(
                      ({ delivery }) =>
                        getMealDateCategory(delivery) === "upcoming"
                    ).length,
                  },
                  {
                    id: "history",
                    label: "History",
                    count: allMeals.filter(
                      ({ delivery }) =>
                        getMealDateCategory(delivery) === "history"
                    ).length,
                  },
                  {
                    id: "all",
                    label: "All Meals",
                    count: allMeals.length,
                  },
                ].map((filter) => (

                  <button
                    key={filter.id}
                    onClick={() => setMealFilter(filter.id)}
                    className={`rounded-xl border p-3 text-center transition ${
                      mealFilter === filter.id
                        ? "border-tiffin-primary bg-rose-50 text-tiffin-primary"
                        : "border-gray-100 text-gray-600 hover:bg-gray-50"
                    }`}
                  >

                    <p className="text-sm font-semibold">
                      {filter.label}
                    </p>

                    <p className="mt-1 text-xl font-bold">
                      {filter.count}
                    </p>

                  </button>

                ))}

              </div>

              {/* SEARCH */}

              <div className="mb-4 flex flex-col gap-3 sm:flex-row">

                <div className="relative flex-1">

                  <Search
                    size={18}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                  />

                  <input
                    type="text"
                    placeholder="Search customer or subscription..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full rounded-xl border border-gray-200 py-3 pl-10 pr-4 outline-none focus:border-tiffin-primary"
                  />

                </div>

                <select
                  value={mealStatusFilter}
                  onChange={(e) =>
                    setMealStatusFilter(e.target.value)
                  }
                  className="rounded-xl border border-gray-200 bg-white px-4 py-3 outline-none focus:border-tiffin-primary"
                >

                  <option value="all">All Statuses</option>
                  <option value="pending">Pending</option>
                  <option value="preparing">Preparing</option>
                  <option value="out_for_delivery">Out for Delivery</option>
                  <option value="ready_for_pickup">Ready for Pickup</option>
                  <option value="delivered">Delivered</option>
                  <option value="picked_up">Picked Up</option>
                  <option value="skipped">Skipped</option>
                  <option value="missed">Missed</option>

                </select>

              </div>

              {/* RULE NOTICE */}

              <div className="flex items-start gap-3 rounded-xl border border-blue-100 bg-blue-50 p-4 text-sm text-blue-800">

                <Lock size={19} className="mt-0.5 shrink-0" />

                <div>
                  <p className="font-bold">
                    Meal Update Policy
                  </p>

                  <p className="mt-1">
                    You can update today's and tomorrow's meals.
                    Meals scheduled after tomorrow remain locked.
                  </p>
                </div>

              </div>

            </div>

            {/* MEAL CARDS */}

            {filteredMeals.length === 0 && (

              <EmptyState
                icon={<CalendarDays size={48} />}
                title="No Meals Found"
                description="There are no subscription meals matching your selected filters."
              />

            )}

            <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">

              {filteredMeals
                .slice()
                .sort(
                  (a, b) =>
                    new Date(a.delivery.deliveryDate) -
                    new Date(b.delivery.deliveryDate)
                )
                .map(({ subscription, delivery }) => {

                  const customer = subscription.customer;
                  const plan = subscription.planSnapshot || {};

                  const nextStatus = getNextDeliveryStatus(
                    subscription,
                    delivery
                  );

                  const isAllowed = canUpdateMeal(delivery);

                  const isProcessing =
                    deliveryProcessingId === delivery._id;

                  const isCompleted = [
                    "delivered",
                    "picked_up",
                  ].includes(delivery.status);

                  const isClosed = [
                    "delivered",
                    "picked_up",
                    "skipped",
                    "missed",
                  ].includes(delivery.status);

                  const isActive =
                    subscription.status === "active";

                  const isExpanded =
                    expandedSubscription === subscription._id;

                  return (

                    <div
                      key={delivery._id}
                      className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm"
                    >

                      {/* MEAL HEADER */}

                      <div className="flex items-start justify-between gap-3 border-b border-gray-100 p-5">

                        <div>

                          <div className="mb-2 flex flex-wrap items-center gap-2">

                            <span className="rounded-lg bg-rose-50 px-3 py-1 text-xs font-bold capitalize text-tiffin-primary">
                              {formatLabel(delivery.mealType)}
                            </span>

                            {getMealDateCategory(delivery) === "today" && (
                              <span className="rounded-lg bg-green-100 px-3 py-1 text-xs font-bold text-green-700">
                                TODAY
                              </span>
                            )}

                            {getMealDateCategory(delivery) === "tomorrow" && (
                              <span className="rounded-lg bg-blue-100 px-3 py-1 text-xs font-bold text-blue-700">
                                TOMORROW
                              </span>
                            )}

                            {!isAllowed && !isClosed && (
                              <span className="flex items-center gap-1 rounded-lg bg-gray-100 px-3 py-1 text-xs font-bold text-gray-600">
                                <Lock size={12} />
                                LOCKED
                              </span>
                            )}

                          </div>

                          <h3 className="text-xl font-bold text-tiffin-secondary">
                            {formatDate(delivery.deliveryDate)}
                          </h3>

                          <p className="mt-1 text-sm text-gray-500">
                            {plan.name || "Subscription Meal"}
                          </p>

                        </div>

                        <StatusBadge
                          status={delivery.status}
                          styles={deliveryStatusStyles}
                        />

                      </div>

                      {/* CUSTOMER INFORMATION */}

                      <div className="space-y-3 p-5">

                        <div className="flex items-center gap-3">

                          <div className="rounded-full bg-rose-50 p-3 text-tiffin-primary">
                            <User size={20} />
                          </div>

                          <div>

                            <p className="text-xs text-gray-500">
                              Customer
                            </p>

                            <p className="font-bold text-gray-800">
                              {customer?.name ||
                                customer?.fullName ||
                                "Customer"}
                            </p>

                            <p className="text-sm text-gray-500">
                              {customer?.phone ||
                                customer?.email ||
                                ""}
                            </p>

                          </div>

                        </div>

                        <div className="grid grid-cols-2 gap-3 rounded-xl bg-gray-50 p-4">

                          <InfoItem
                            label="Fulfillment"
                            value={
                              subscription.fulfillmentMethod === "pickup"
                                ? "Customer Pickup"
                                : "Home Delivery"
                            }
                          />

                          <InfoItem
                            label="Food Type"
                            value={formatLabel(plan.foodType)}
                          />

                          <InfoItem
                            label="Subscription"
                            value={formatLabel(subscription.status)}
                          />

                          <InfoItem
                            label="Plan Price"
                            value={money(subscription.totalPrice ?? plan.price)}
                          />

                        </div>

                        {subscription.specialInstructions && (

                          <div className="rounded-xl bg-yellow-50 p-3">

                            <p className="text-xs font-bold text-yellow-800">
                              Customer Instructions
                            </p>

                            <p className="mt-1 text-sm text-yellow-900">
                              {subscription.specialInstructions}
                            </p>

                          </div>

                        )}

                      </div>

                      {/* PROGRESS */}

                      <div className="border-t border-gray-100 px-5 py-4">

                        <p className="mb-3 text-xs font-bold uppercase tracking-wide text-gray-500">
                          Meal Progress
                        </p>

                        <MealProgress
                          fulfillmentMethod={
                            subscription.fulfillmentMethod
                          }
                          status={delivery.status}
                        />

                      </div>

                      {/* ACTION AREA */}

                      <div className="border-t border-gray-100 p-5">

                        {!isActive && (

                          <div className="rounded-xl bg-orange-50 p-4 text-center text-sm font-semibold text-orange-700">
                            This subscription is {subscription.status}.
                            Meal updates are unavailable.
                          </div>

                        )}

                        {isActive && isCompleted && (

                          <div className="rounded-xl bg-green-50 p-4 text-center text-green-700">

                            <CheckCircle
                              size={25}
                              className="mx-auto mb-2"
                            />

                            <p className="font-bold">
                              Meal Completed
                            </p>

                            <p className="mt-1 text-xs">
                              {delivery.status === "picked_up"
                                ? "Customer picked up the meal."
                                : "Meal successfully delivered."}
                            </p>

                            {delivery.deliveredAt && (
                              <p className="mt-1 text-xs">
                                {formatDateTime(delivery.deliveredAt)}
                              </p>
                            )}

                          </div>

                        )}

                        {isActive &&
                          !isClosed &&
                          !isAllowed && (

                            <div className="rounded-xl border border-gray-200 bg-gray-50 p-4">

                              <div className="flex items-center gap-2 font-bold text-gray-600">
                                <Lock size={18} />
                                Future Meal Locked
                              </div>

                              <p className="mt-2 text-sm text-gray-500">
                                You cannot update this meal yet.
                                Updates become available one day before
                                the scheduled meal.
                              </p>

                            </div>

                          )}

                        {isActive &&
                          !isClosed &&
                          isAllowed &&
                          nextStatus && (

                            <button
                              onClick={() =>
                                handleDeliveryStatus(
                                  subscription,
                                  delivery,
                                  nextStatus
                                )
                              }
                              disabled={isProcessing}
                              className="flex w-full items-center justify-center gap-2 rounded-xl bg-tiffin-primary px-4 py-3 font-bold text-white shadow-sm transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                            >

                              {isProcessing ? (

                                <LoaderCircle
                                  size={19}
                                  className="animate-spin"
                                />

                              ) : (

                                <Truck size={19} />

                              )}

                              {isProcessing
                                ? "Updating..."
                                : `Mark as ${formatLabel(nextStatus)}`}

                            </button>

                          )}

                        {isActive &&
                          ["skipped", "missed"].includes(
                            delivery.status
                          ) && (

                            <div className="rounded-xl bg-gray-100 p-4 text-center text-sm font-semibold text-gray-600">
                              This meal is {formatLabel(delivery.status)}.
                            </div>

                          )}

                      </div>

                      {/* HISTORY TOGGLE */}

                      <div className="border-t border-gray-100 px-5 pb-5">

                        <button
                          onClick={() =>
                            setExpandedSubscription(
                              isExpanded ? "" : subscription._id
                            )
                          }
                          className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm font-semibold text-gray-600 hover:bg-gray-50"
                        >
                          {isExpanded
                            ? "Hide Subscription Details"
                            : "View Subscription Details & History"}
                        </button>

                        {isExpanded && (

                          <div className="mt-4 space-y-4">

                            <div className="rounded-xl bg-gray-50 p-4">

                              <h4 className="mb-3 font-bold text-gray-700">
                                Subscription Information
                              </h4>

                              <InfoItem
                                label="Subscription ID"
                                value={subscription._id}
                              />

                              <div className="mt-3 grid grid-cols-2 gap-3">

                                <InfoItem
                                  label="Start Date"
                                  value={formatDate(subscription.startDate)}
                                />

                                <InfoItem
                                  label="End Date"
                                  value={formatDate(subscription.endDate)}
                                />

                              </div>

                            </div>

                            <div className="rounded-xl bg-gray-50 p-4">

                              <h4 className="mb-3 font-bold text-gray-700">
                                Meal Status History
                              </h4>

                              {delivery.statusHistory?.length ? (

                                <div className="space-y-3">

                                  {delivery.statusHistory.map(
                                    (history, index) => (

                                      <div
                                        key={history._id || index}
                                        className="flex items-start justify-between gap-3 border-b border-gray-200 pb-3 last:border-0"
                                      >

                                        <div>

                                          <p className="text-sm font-semibold capitalize text-gray-700">
                                            {formatLabel(history.status)}
                                          </p>

                                          {history.note && (
                                            <p className="mt-1 text-xs text-gray-500">
                                              {history.note}
                                            </p>
                                          )}

                                        </div>

                                        <p className="whitespace-nowrap text-xs text-gray-400">
                                          {formatDateTime(history.updatedAt)}
                                        </p>

                                      </div>

                                    )
                                  )}

                                </div>

                              ) : (

                                <p className="text-sm text-gray-500">
                                  No status history available.
                                </p>

                              )}

                            </div>

                          </div>

                        )}

                      </div>

                    </div>

                  );

                })}

            </div>

            {/* SUBSCRIPTION LIST */}

            <div className="mt-10 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">

              <h2 className="mb-5 text-xl font-bold text-tiffin-secondary">
                All Customer Subscriptions
              </h2>

              <div className="mb-4 flex flex-wrap gap-2">

                {[
                  "all",
                  "pending",
                  "active",
                  "paused",
                  "completed",
                  "rejected",
                  "cancelled",
                ].map((filter) => (

                  <button
                    key={filter}
                    onClick={() => setSubscriptionFilter(filter)}
                    className={`rounded-full px-4 py-2 text-sm font-semibold capitalize ${
                      subscriptionFilter === filter
                        ? "bg-tiffin-primary text-white"
                        : "border border-gray-200 bg-white text-gray-600 hover:bg-rose-50"
                    }`}
                  >
                    {filter}
                  </button>

                ))}

              </div>

              {filteredSubscriptions.length === 0 ? (

                <p className="py-8 text-center text-sm text-gray-500">
                  No subscriptions found.
                </p>

              ) : (

                <div className="space-y-3">

                  {filteredSubscriptions.map((subscription) => {

                    const plan = subscription.planSnapshot || {};
                    const customer = subscription.customer;
                    const deliveries = subscription.deliveryRecords || [];

                    const completed = deliveries.filter(
                      (delivery) =>
                        ["delivered", "picked_up"].includes(
                          delivery.status
                        )
                    ).length;

                    return (

                      <div
                        key={subscription._id}
                        className="flex flex-col justify-between gap-3 rounded-xl border border-gray-100 p-4 sm:flex-row sm:items-center"
                      >

                        <div>

                          <p className="font-bold text-gray-800">
                            {customer?.name ||
                              customer?.fullName ||
                              "Customer"}
                          </p>

                          <p className="text-sm text-gray-500">
                            {plan.name || "Subscription Plan"}
                          </p>

                          <p className="mt-1 text-xs text-gray-400">
                            {completed} of {deliveries.length} meals completed
                          </p>

                        </div>

                        <div className="flex items-center gap-3">

                          <StatusBadge
                            status={subscription.status}
                            styles={subscriptionStatusStyles}
                          />

                          <button
                            onClick={() => {
                              setSearchTerm(
                                customer?.name ||
                                  customer?.fullName ||
                                  ""
                              );

                              setMealFilter("all");

                              setMealStatusFilter("all");

                              window.scrollTo({
                                top: 0,
                                behavior: "smooth",
                              });
                            }}
                            className="rounded-lg border border-tiffin-primary px-3 py-2 text-xs font-semibold text-tiffin-primary hover:bg-rose-50"
                          >
                            Find Meals
                          </button>

                        </div>

                      </div>

                    );

                  })}

                </div>

              )}

            </div>

          </>

        )}

      </div>

    </div>
  );
}

// ==========================================
// REUSABLE COMPONENTS
// ==========================================

function SummaryCard({ title, value, icon, color }) {
  return (

    <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">

      <div className={`mb-3 ${color}`}>
        {icon}
      </div>

      <p className="text-sm text-gray-500">
        {title}
      </p>

      <h2 className={`mt-2 text-2xl font-bold ${color}`}>
        {value}
      </h2>

    </div>

  );
}

function SmallSummary({ title, value, icon }) {
  return (

    <div className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">

      <div className="mb-2 text-tiffin-primary">
        {icon}
      </div>

      <p className="text-xs text-gray-500">
        {title}
      </p>

      <p className="mt-1 text-2xl font-bold text-tiffin-secondary">
        {value}
      </p>

    </div>

  );
}

function StatusBadge({ status, styles }) {
  return (

    <span
      className={`whitespace-nowrap rounded-full px-3 py-1 text-xs font-bold capitalize ${
        styles[status] || "bg-gray-100 text-gray-700"
      }`}
    >
      {formatLabel(status)}
    </span>

  );
}

function InfoItem({ label, value }) {
  return (

    <div className="min-w-0">

      <p className="text-xs text-gray-500">
        {label}
      </p>

      <p className="mt-1 wrap-break-words text-sm font-semibold text-gray-800">
        {value}
      </p>

    </div>

  );
}

function MealProgress({ fulfillmentMethod, status }) {
  const steps =
    fulfillmentMethod === "pickup"
      ? ["pending", "preparing", "ready_for_pickup", "picked_up"]
      : ["pending", "preparing", "out_for_delivery", "delivered"];

  const currentIndex = steps.indexOf(status);

  return (

    <div className="flex items-center justify-between gap-1">

      {steps.map((step, index) => {

        const completed =
          currentIndex >= index && currentIndex !== -1;

        const isCurrent = currentIndex === index;

        return (

          <div
            key={step}
            className="flex flex-1 flex-col items-center"
          >

            <div
              className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ${
                completed
                  ? "bg-green-500 text-white"
                  : "bg-gray-200 text-gray-500"
              }`}
            >

              {completed ? (
                <CheckCircle size={16} />
              ) : (
                index + 1
              )}

            </div>

            <p
              className={`mt-2 text-center text-[10px] capitalize ${
                isCurrent
                  ? "font-bold text-tiffin-primary"
                  : "text-gray-400"
              }`}
            >
              {formatLabel(step)}
            </p>

          </div>

        );

      })}

    </div>

  );
}

function EmptyState({ icon, title, description }) {
  return (

    <div className="rounded-2xl border border-gray-100 bg-white px-6 py-16 text-center shadow-sm">

      <div className="text-tiffin-primary">

        <div className="mx-auto flex justify-center">
          {icon}
        </div>

      </div>

      <h2 className="mt-5 text-xl font-bold text-tiffin-secondary">
        {title}
      </h2>

      <p className="mt-2 text-gray-500">
        {description}
      </p>

    </div>

  );
}