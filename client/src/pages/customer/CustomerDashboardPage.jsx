import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import NotificationBell from "../../components/common/NotificationBell";

import {
  ShoppingBag,
  CalendarDays,
  Heart,
  MapPin,
  UtensilsCrossed,
  User,
  ArrowRight,
  LoaderCircle,
  Bell,
  CheckCircle,
  Clock,
  Truck,
  Package,
  CalendarCheck,
} from "lucide-react";

import api from "../../services/api";
import DashboardStatCard from "../../components/customer/DashboardStatCard";

function CustomerDashboardPage() {
  const [user, setUser] = useState(null);
  const [addressCount, setAddressCount] = useState(0);
  const [orders, setOrders] = useState([]);
  const [subscriptions, setSubscriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        setError("");

        const results = await Promise.allSettled([
          api.get("/users/profile"),
          api.get("/users/addresses"),
          api.get("/orders/my-orders"),
          api.get("/subscriptions/my"),
        ]);

        if (results[0].status === "fulfilled") {
          setUser(results[0].value.data.data);
        }

        if (results[1].status === "fulfilled") {
          setAddressCount(
            results[1].value.data.data?.length || 0
          );
        }

        if (results[2].status === "fulfilled") {
          const response = results[2].value.data;

          setOrders(
            response.orders ||
              response.data?.orders ||
              response.data ||
              []
          );
        }

        if (results[3].status === "fulfilled") {
          const response = results[3].value.data;

          setSubscriptions(
            response.subscriptions ||
              response.data?.subscriptions ||
              response.data ||
              []
          );
        }

        if (results[0].status === "rejected") {
          throw results[0].reason;
        }
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Unable to load your dashboard."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const formatDate = (date) => {
    if (!date) return "Not available";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const getDaysRemaining = (endDate) => {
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

  const getStatusColor = (status) => {
    const colors = {
      delivered: "bg-green-100 text-green-700",
      picked_up: "bg-green-100 text-green-700",
      active: "bg-green-100 text-green-700",
      accepted: "bg-blue-100 text-blue-700",
      preparing: "bg-yellow-100 text-yellow-700",
      out_for_delivery: "bg-purple-100 text-purple-700",
      placed: "bg-orange-100 text-orange-700",
      pending: "bg-orange-100 text-orange-700",
      completed: "bg-green-100 text-green-700",
      paused: "bg-gray-100 text-gray-700",
      cancelled: "bg-red-100 text-red-700",
      rejected: "bg-red-100 text-red-700",
      missed: "bg-red-100 text-red-700",
      skipped: "bg-gray-100 text-gray-700",
    };

    return colors[status] || "bg-gray-100 text-gray-700";
  };

  const formatStatus = (status) => {
    if (!status) return "Unknown";

    return status.replaceAll("_", " ");
  };

  const activeOrders = orders.filter((order) =>
    [
      "placed",
      "accepted",
      "preparing",
      "ready",
      "out_for_delivery",
      "ready_for_pickup",
    ].includes(order.orderStatus)
  );

  const activeSubscriptions = subscriptions.filter(
    (subscription) => subscription.status === "active"
  );

  const completedOrders = orders.filter((order) =>
    ["delivered", "picked_up"].includes(order.orderStatus)
  );

  const allDeliveries = subscriptions.flatMap((subscription) =>
    (subscription.deliveryRecords || []).map((delivery) => ({
      ...delivery,
      subscription,
    }))
  );

  const completedDeliveries = allDeliveries.filter((delivery) =>
    ["delivered", "picked_up"].includes(delivery.status)
  );

  const upcomingDeliveries = allDeliveries
    .filter((delivery) =>
      ["pending", "preparing", "out_for_delivery"].includes(
        delivery.status
      )
    )
    .filter(
      (delivery) =>
        new Date(delivery.deliveryDate).setHours(0, 0, 0, 0) >=
        new Date().setHours(0, 0, 0, 0)
    )
    .sort(
      (a, b) =>
        new Date(a.deliveryDate) - new Date(b.deliveryDate)
    );

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <LoaderCircle
          size={36}
          className="animate-spin text-tiffin-primary"
        />
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto my-16 max-w-xl rounded-2xl bg-red-50 p-6 text-center text-red-700">
        {error}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-tiffin-background px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">

        {/* Notification Bell */}
        <div className="mb-4 flex justify-end">
          <NotificationBell />
        </div>

        {/* Welcome Section */}
        <section className="relative overflow-hidden rounded-3xl bg-tiffin-primary p-8 text-white md:p-12">
          <div className="relative z-10 max-w-2xl">
            <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-rose-200">
              Customer Dashboard
            </p>

            <h1 className="text-3xl font-extrabold leading-tight md:text-4xl">
              Welcome back, {user?.name || "Customer"}!
            </h1>

            <p className="mt-4 max-w-xl leading-7 text-rose-100">
              Manage your food orders, track your tiffin subscriptions
              and stay updated with your upcoming deliveries.
            </p>

            <Link
              to="/browse-food"
              className="mt-7 inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 font-bold text-tiffin-primary transition hover:bg-rose-100"
            >
              Explore Food
              <ArrowRight size={18} />
            </Link>
          </div>

          <div className="pointer-events-none absolute -right-10 -top-10 h-64 w-64 rounded-full border-35 border-white/10" />

          <UtensilsCrossed
            size={130}
            className="absolute bottom-8 right-12 hidden text-white/15 md:block"
          />
        </section>

        {/* Dashboard Statistics */}
        <section className="mt-10">
          <h2 className="mb-5 text-xl font-bold text-tiffin-secondary">
            Your Overview
          </h2>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <DashboardStatCard
              title="Active Orders"
              value={activeOrders.length}
              description="Your ongoing food orders"
              icon={ShoppingBag}
            />

            <DashboardStatCard
              title="Subscriptions"
              value={activeSubscriptions.length}
              description="Your active tiffin plans"
              icon={CalendarDays}
            />

            <DashboardStatCard
              title="Completed Orders"
              value={completedOrders.length}
              description="Successfully completed orders"
              icon={CheckCircle}
            />

            <DashboardStatCard
              title="Saved Addresses"
              value={addressCount}
              description="Your delivery locations"
              icon={MapPin}
              link="/profile/addresses"
            />
          </div>
        </section>

        {/* Food Orders */}
        <section className="mt-10">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold text-tiffin-secondary">
                Your Food Orders
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Track your recent food orders.
              </p>
            </div>

            <span className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-tiffin-primary shadow-sm">
              {orders.length} Total Orders
            </span>
          </div>

          {orders.length === 0 ? (
            <div className="rounded-2xl bg-white p-8 text-center shadow-sm">
              <ShoppingBag
                size={38}
                className="mx-auto text-gray-300"
              />
              <h3 className="mt-3 font-bold text-tiffin-secondary">
                No food orders yet
              </h3>
              <p className="mt-2 text-sm text-gray-500">
                Your food orders will appear here once you place an order.
              </p>
              <Link
                to="/browse-food"
                className="mt-5 inline-flex items-center gap-2 font-semibold text-tiffin-primary"
              >
                Browse Food <ArrowRight size={17} />
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.slice(0, 5).map((order) => (
                <div
                  key={order._id}
                  className="rounded-2xl bg-white p-5 shadow-sm"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <p className="font-bold text-tiffin-secondary">
                        Order #{order.orderNumber || order._id?.slice(-6)}
                      </p>

                      <p className="mt-1 text-sm text-gray-500">
                        {formatDate(order.createdAt)}
                      </p>
                    </div>

                    <span
                      className={`rounded-full px-3 py-1 text-xs font-bold capitalize ${getStatusColor(
                        order.orderStatus
                      )}`}
                    >
                      {formatStatus(order.orderStatus)}
                    </span>
                  </div>

                  <div className="mt-4 space-y-2">
                    {(order.items || []).map((item, index) => (
                      <div
                        key={item._id || index}
                        className="flex justify-between gap-3 text-sm"
                      >
                        <span className="text-gray-600">
                          {item.foodItem?.name ||
                            item.name ||
                            "Food item"}{" "}
                          × {item.quantity || 1}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-gray-100 pt-4">
                    <span className="text-sm text-gray-500">
                      Order Amount
                    </span>

                    <span className="font-bold text-tiffin-primary">
                      ₹{order.pricing?.total ?? order.totalAmount ?? 0}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Subscriptions */}
        <section className="mt-10">
          <div className="mb-5">
            <h2 className="text-xl font-bold text-tiffin-secondary">
              My Tiffin Subscriptions
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Check your plan duration, delivery progress and remaining days.
            </p>
          </div>

          {subscriptions.length === 0 ? (
            <div className="rounded-2xl bg-white p-8 text-center shadow-sm">
              <CalendarDays
                size={38}
                className="mx-auto text-gray-300"
              />
              <h3 className="mt-3 font-bold text-tiffin-secondary">
                No subscriptions yet
              </h3>
              <p className="mt-2 text-sm text-gray-500">
                Your tiffin plans will appear here after you subscribe.
              </p>
              <Link
                to="/browse-food"
                className="mt-5 inline-flex items-center gap-2 font-semibold text-tiffin-primary"
              >
                Explore Providers <ArrowRight size={17} />
              </Link>
            </div>
          ) : (
            <div className="grid gap-5 lg:grid-cols-2">
              {subscriptions.map((subscription) => {
                const deliveries = subscription.deliveryRecords || [];

                const completed = deliveries.filter((delivery) =>
                  ["delivered", "picked_up"].includes(delivery.status)
                ).length;

                const remaining = Math.max(
                  0,
                  deliveries.length - completed
                );

                const daysRemaining = getDaysRemaining(
                  subscription.endDate
                );

                const progress =
                  deliveries.length > 0
                    ? Math.round(
                        (completed / deliveries.length) * 100
                      )
                    : 0;

                return (
                  <div
                    key={subscription._id}
                    className="rounded-2xl bg-white p-6 shadow-sm"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <h3 className="text-lg font-bold text-tiffin-secondary">
                          {subscription.planSnapshot?.name ||
                            "Tiffin Subscription"}
                        </h3>

                        <p className="mt-1 text-sm capitalize text-gray-500">
                          {subscription.planSnapshot?.mealType ||
                            "Meal Plan"}
                        </p>
                      </div>

                      <span
                        className={`rounded-full px-3 py-1 text-xs font-bold capitalize ${getStatusColor(
                          subscription.status
                        )}`}
                      >
                        {formatStatus(subscription.status)}
                      </span>
                    </div>

                    <div className="mt-5 grid grid-cols-2 gap-4">
                      <div className="rounded-xl bg-gray-50 p-3">
                        <p className="text-xs text-gray-500">
                          Start Date
                        </p>
                        <p className="mt-1 text-sm font-bold text-tiffin-secondary">
                          {formatDate(subscription.startDate)}
                        </p>
                      </div>

                      <div className="rounded-xl bg-gray-50 p-3">
                        <p className="text-xs text-gray-500">
                          End Date
                        </p>
                        <p className="mt-1 text-sm font-bold text-tiffin-secondary">
                          {formatDate(subscription.endDate)}
                        </p>
                      </div>

                      <div className="rounded-xl bg-gray-50 p-3">
                        <p className="text-xs text-gray-500">
                          Remaining Days
                        </p>
                        <p className="mt-1 text-lg font-bold text-tiffin-primary">
                          {daysRemaining}
                        </p>
                      </div>

                      <div className="rounded-xl bg-gray-50 p-3">
                        <p className="text-xs text-gray-500">
                          Remaining Deliveries
                        </p>
                        <p className="mt-1 text-lg font-bold text-tiffin-primary">
                          {remaining}
                        </p>
                      </div>
                    </div>

                    <div className="mt-5">
                      <div className="mb-2 flex justify-between text-sm">
                        <span className="font-semibold text-gray-600">
                          Delivery Progress
                        </span>
                        <span className="font-bold text-tiffin-primary">
                          {completed}/{deliveries.length}
                        </span>
                      </div>

                      <div className="h-3 overflow-hidden rounded-full bg-gray-100">
                        <div
                          className="h-full rounded-full bg-tiffin-primary transition-all"
                          style={{ width: `${progress}%` }}
                        />
                      </div>

                      <p className="mt-2 text-xs text-gray-500">
                        {progress}% deliveries completed
                      </p>
                    </div>

                    <div className="mt-5 flex flex-wrap gap-4 text-sm">
                      <span className="flex items-center gap-2 text-green-700">
                        <CheckCircle size={16} />
                        {completed} Completed
                      </span>

                      <span className="flex items-center gap-2 text-orange-600">
                        <Clock size={16} />
                        {remaining} Remaining
                      </span>
                    </div>

                    <div className="mt-5 border-t border-gray-100 pt-4">
                      <p className="mb-3 flex items-center gap-2 font-bold text-tiffin-secondary">
                        <CalendarCheck
                          size={18}
                          className="text-tiffin-primary"
                        />
                        Upcoming Deliveries
                      </p>

                      {deliveries
                        .filter((delivery) =>
                          ["pending", "preparing", "out_for_delivery"].includes(
                            delivery.status
                          )
                        )
                        .filter(
                          (delivery) =>
                            new Date(delivery.deliveryDate).setHours(
                              0,
                              0,
                              0,
                              0
                            ) >=
                            new Date().setHours(0, 0, 0, 0)
                        )
                        .sort(
                          (a, b) =>
                            new Date(a.deliveryDate) -
                            new Date(b.deliveryDate)
                        )
                        .slice(0, 5)
                        .map((delivery) => (
                          <div
                            key={delivery._id}
                            className="flex items-center justify-between gap-3 border-b border-gray-50 py-3 last:border-0"
                          >
                            <div>
                              <p className="text-sm font-semibold text-tiffin-secondary">
                                {formatDate(delivery.deliveryDate)}
                              </p>

                              <p className="text-xs capitalize text-gray-500">
                                {delivery.mealType?.replaceAll(
                                  "_",
                                  " "
                                ) || "Meal"}
                              </p>
                            </div>

                            <span
                              className={`rounded-full px-3 py-1 text-xs font-bold capitalize ${getStatusColor(
                                delivery.status
                              )}`}
                            >
                              {formatStatus(delivery.status)}
                            </span>
                          </div>
                        ))}

                      {deliveries.filter((delivery) =>
                        ["pending", "preparing", "out_for_delivery"].includes(
                          delivery.status
                        )
                      ).length === 0 && (
                        <p className="text-sm text-gray-500">
                          No upcoming deliveries found.
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Upcoming Deliveries Summary */}
        <section className="mt-10 rounded-2xl bg-white p-6 shadow-sm">
          <div className="flex items-center gap-3">
            <Truck className="text-tiffin-primary" size={24} />
            <div>
              <h2 className="text-lg font-bold text-tiffin-secondary">
                Your Delivery Schedule
              </h2>
              <p className="text-sm text-gray-500">
                Your upcoming subscription meals.
              </p>
            </div>
          </div>

          {upcomingDeliveries.length === 0 ? (
            <p className="mt-5 text-sm text-gray-500">
              No upcoming subscription deliveries are scheduled.
            </p>
          ) : (
            <div className="mt-5 space-y-3">
              {upcomingDeliveries.slice(0, 10).map((delivery) => (
                <div
                  key={delivery._id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-gray-50 p-4"
                >
                  <div>
                    <p className="font-semibold text-tiffin-secondary">
                      {formatDate(delivery.deliveryDate)}
                    </p>
                    <p className="mt-1 text-sm text-gray-500">
                      {delivery.subscription.planSnapshot?.name ||
                        "Tiffin Subscription"}{" "}
                      ·{" "}
                      {delivery.mealType?.replaceAll("_", " ") || "Meal"}
                    </p>
                  </div>

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-bold capitalize ${getStatusColor(
                      delivery.status
                    )}`}
                  >
                    {formatStatus(delivery.status)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Quick Actions */}
        <section className="mt-10">
          <h2 className="mb-5 text-xl font-bold text-tiffin-secondary">
            Quick Actions
          </h2>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Link
              to="/browse-food"
              className="flex items-center gap-4 rounded-2xl bg-white p-5 shadow-sm transition hover:shadow-md"
            >
              <ShoppingBag
                size={24}
                className="text-tiffin-primary"
              />
              <div>
                <h3 className="font-bold text-tiffin-secondary">
                  Browse Food
                </h3>
                <p className="text-sm text-gray-500">
                  Find homemade meals
                </p>
              </div>
            </Link>

            <Link
              to="/profile"
              className="flex items-center gap-4 rounded-2xl bg-white p-5 shadow-sm transition hover:shadow-md"
            >
              <User size={24} className="text-tiffin-primary" />
              <div>
                <h3 className="font-bold text-tiffin-secondary">
                  My Profile
                </h3>
                <p className="text-sm text-gray-500">
                  Personal information
                </p>
              </div>
            </Link>

            <Link
              to="/profile/addresses"
              className="flex items-center gap-4 rounded-2xl bg-white p-5 shadow-sm transition hover:shadow-md"
            >
              <MapPin size={24} className="text-tiffin-primary" />
              <div>
                <h3 className="font-bold text-tiffin-secondary">
                  My Addresses
                </h3>
                <p className="text-sm text-gray-500">
                  Manage delivery locations
                </p>
              </div>
            </Link>

            <Link
              to="/browse-food"
              className="flex items-center gap-4 rounded-2xl bg-white p-5 shadow-sm transition hover:shadow-md"
            >
              <Heart size={24} className="text-tiffin-primary" />
              <div>
                <h3 className="font-bold text-tiffin-secondary">
                  Discover Providers
                </h3>
                <p className="text-sm text-gray-500">
                  Find your favourites
                </p>
              </div>
            </Link>
          </div>
        </section>

        {/* Account Information */}
        <section className="mt-10 grid gap-6 lg:grid-cols-2">
          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <div className="flex items-center gap-3">
              <User className="text-tiffin-primary" size={23} />
              <h2 className="text-lg font-bold text-tiffin-secondary">
                Account Information
              </h2>
            </div>

            <div className="mt-6 space-y-4 text-sm">
              <div className="flex justify-between gap-4 border-b border-gray-100 pb-3">
                <span className="text-gray-500">Full Name</span>
                <span className="font-semibold text-tiffin-secondary">
                  {user?.name}
                </span>
              </div>

              <div className="flex justify-between gap-4 border-b border-gray-100 pb-3">
                <span className="text-gray-500">Email</span>
                <span className="break-all font-semibold text-tiffin-secondary">
                  {user?.email || "Not provided"}
                </span>
              </div>

              <div className="flex justify-between gap-4 border-b border-gray-100 pb-3">
                <span className="text-gray-500">Phone</span>
                <span className="font-semibold text-tiffin-secondary">
                  {user?.phone || "Not provided"}
                </span>
              </div>

              <div className="flex justify-between gap-4">
                <span className="text-gray-500">Account Type</span>
                <span className="font-semibold capitalize text-tiffin-primary">
                  {user?.role}
                </span>
              </div>
            </div>

            <Link
              to="/profile"
              className="mt-6 inline-flex items-center gap-2 font-semibold text-tiffin-primary hover:text-tiffin-orange"
            >
              Edit Profile
              <ArrowRight size={17} />
            </Link>
          </div>

          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <div className="flex items-center gap-3">
              <Bell className="text-tiffin-primary" size={23} />
              <h2 className="text-lg font-bold text-tiffin-secondary">
                Stay Updated
              </h2>
            </div>

            <p className="mt-4 leading-7 text-gray-600">
              Track your food orders, subscription deliveries and
              upcoming meals directly from your dashboard.
            </p>

            <div className="mt-6 rounded-xl bg-rose-50 p-4">
              <p className="font-semibold text-tiffin-primary">
                Your Apna Tiffin journey!
              </p>

              <p className="mt-2 text-sm leading-6 text-gray-600">
                Keep track of your daily meals and enjoy fresh
                homemade food from your favourite providers.
              </p>
            </div>

            <Link
              to="/browse-food"
              className="mt-6 inline-flex items-center gap-2 font-semibold text-tiffin-primary hover:text-tiffin-orange"
            >
              Find Your Next Meal
              <ArrowRight size={17} />
            </Link>
          </div>
        </section>

      </div>
    </div>
  );
}

export default CustomerDashboardPage;