import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Plus,
  Pencil,
  Trash2,
  RefreshCw,
  CalendarDays,
  IndianRupee,
  Utensils,
  LoaderCircle,
  PackageOpen,
  ClipboardList,
} from "lucide-react";

import api from "../../services/api";

const ProviderSubscriptionPlansPage = () => {
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionLoading, setActionLoading] = useState("");

  const fetchPlans = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/providers/subscription-plans");

      const fetchedPlans =
        response.data?.plans ||
        response.data?.data?.plans ||
        response.data?.data ||
        [];

      setPlans(Array.isArray(fetchedPlans) ? fetchedPlans : []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load subscription plans."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPlans();
  }, []);

  const handleToggleStatus = async (plan) => {
    const action = plan.isActive ? "deactivate" : "activate";

    const confirmed = window.confirm(
      `Are you sure you want to ${action} "${plan.name}"?`
    );

    if (!confirmed) return;

    try {
      setActionLoading(plan._id);

      await api.put(
        `/providers/subscription-plans/${plan._id}`,
        { isActive: !plan.isActive }
      );

      setPlans((previousPlans) =>
        previousPlans.map((item) =>
          item._id === plan._id
            ? { ...item, isActive: !item.isActive }
            : item
        )
      );
    } catch (err) {
      alert(
        err.response?.data?.message ||
          "Unable to update subscription plan."
      );
    } finally {
      setActionLoading("");
    }
  };

  const activePlans = plans.filter((plan) => plan.isActive).length;
  const inactivePlans = plans.length - activePlans;

  return (
    <div className="min-h-screen bg-tiffin-background px-4 py-8 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-7xl">

        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-tiffin-primary">
              Provider Dashboard
            </p>

            <h1 className="text-3xl font-bold text-tiffin-secondary">
              Subscription Plans
            </h1>

            <p className="mt-2 text-gray-600">
              Create and manage your homemade meal subscription plans.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              to="/provider/subscription-requests"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-tiffin-primary px-5 py-3 font-semibold text-tiffin-primary hover:bg-rose-50"
            >
              <ClipboardList size={20} />
              Subscription Requests
            </Link>

            <Link
              to="/provider/subscription-plans/new"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-tiffin-primary px-5 py-3 font-semibold text-white shadow-sm hover:bg-tiffin-secondary"
            >
              <Plus size={20} />
              Create New Plan
            </Link>
          </div>
        </div>

        <div className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-3">
          <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
            <p className="text-sm text-gray-500">Total Plans</p>
            <h2 className="mt-2 text-3xl font-bold text-tiffin-secondary">
              {plans.length}
            </h2>
          </div>

          <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
            <p className="text-sm text-gray-500">Active Plans</p>
            <h2 className="mt-2 text-3xl font-bold text-green-600">
              {activePlans}
            </h2>
          </div>

          <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
            <p className="text-sm text-gray-500">Inactive Plans</p>
            <h2 className="mt-2 text-3xl font-bold text-gray-500">
              {inactivePlans}
            </h2>
          </div>
        </div>

        {loading && (
          <div className="flex justify-center py-20">
            <LoaderCircle
              size={38}
              className="animate-spin text-tiffin-primary"
            />
          </div>
        )}

        {!loading && error && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-red-700">
            <p>{error}</p>

            <button
              onClick={fetchPlans}
              className="mt-3 font-semibold underline"
            >
              Try Again
            </button>
          </div>
        )}

        {!loading && !error && plans.length === 0 && (
          <div className="rounded-2xl border border-gray-100 bg-white px-6 py-16 text-center shadow-sm">
            <PackageOpen
              size={55}
              className="mx-auto text-tiffin-pink"
            />

            <h2 className="mt-5 text-xl font-bold text-tiffin-secondary">
              No Subscription Plans Yet
            </h2>

            <p className="mx-auto mt-2 max-w-md text-gray-500">
              Start offering daily, weekly or monthly homemade meal
              subscriptions to your customers.
            </p>

            <Link
              to="/provider/subscription-plans/new"
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-tiffin-primary px-5 py-3 font-semibold text-white hover:bg-tiffin-secondary"
            >
              <Plus size={19} />
              Create Your First Plan
            </Link>
          </div>
        )}

        {!loading && !error && plans.length > 0 && (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
            {plans.map((plan) => (
              <div
                key={plan._id}
                className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-md"
              >
                <div className="relative h-44 bg-rose-50">
                  {plan.image ? (
                    <img
                      src={plan.image}
                      alt={plan.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center">
                      <Utensils
                        size={55}
                        className="text-tiffin-pink"
                      />
                    </div>
                  )}

                  <span
                    className={`absolute right-3 top-3 rounded-full px-3 py-1 text-xs font-bold ${
                      plan.isActive
                        ? "bg-green-100 text-green-700"
                        : "bg-gray-200 text-gray-600"
                    }`}
                  >
                    {plan.isActive ? "Active" : "Inactive"}
                  </span>
                </div>

                <div className="p-5">
                  <h3 className="text-xl font-bold text-tiffin-secondary">
                    {plan.name}
                  </h3>

                  <p className="mt-2 line-clamp-2 min-h-10 text-sm text-gray-500">
                    {plan.description}
                  </p>

                  <div className="mt-5 flex items-center justify-between">
                    <div>
                      <p className="text-xs text-gray-500">Plan Price</p>

                      <p className="flex items-center text-2xl font-bold text-tiffin-primary">
                        <IndianRupee size={20} />
                        {Number(plan.price).toLocaleString("en-IN")}
                      </p>
                    </div>

                    <div className="text-right">
                      <p className="text-xs text-gray-500">Duration</p>

                      <p className="flex items-center justify-end gap-1 font-semibold text-tiffin-secondary">
                        <CalendarDays size={16} />
                        {plan.durationDays} days
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 flex flex-wrap gap-2">
                    <span className="rounded-lg bg-rose-50 px-3 py-1 text-xs font-semibold capitalize text-tiffin-primary">
                      {plan.planType}
                    </span>

                    <span className="rounded-lg bg-purple-50 px-3 py-1 text-xs font-semibold capitalize text-tiffin-secondary">
                      {plan.mealType?.replace("_", " ")}
                    </span>

                    <span className="rounded-lg bg-orange-50 px-3 py-1 text-xs font-semibold capitalize text-orange-700">
                      {plan.foodType?.replace("_", " ")}
                    </span>
                  </div>

                  <div className="mt-5 border-t border-gray-100 pt-4">
                    <p className="text-sm text-gray-500">
                      Maximum subscribers:{" "}
                      <span className="font-semibold text-tiffin-secondary">
                        {plan.maxSubscribers}
                      </span>
                    </p>

                    <p className="mt-1 text-sm text-gray-500">
                      Meals per week:{" "}
                      <span className="font-semibold text-tiffin-secondary">
                        {plan.mealsPerWeek}
                      </span>
                    </p>
                  </div>

                  <div className="mt-5 grid grid-cols-2 gap-3">
                    <Link
                      to={`/provider/subscription-plans/${plan._id}/edit`}
                      className="flex items-center justify-center gap-2 rounded-lg border border-tiffin-primary px-3 py-2.5 text-sm font-semibold text-tiffin-primary hover:bg-rose-50"
                    >
                      <Pencil size={16} />
                      Edit
                    </Link>

                    <button
                      onClick={() => handleToggleStatus(plan)}
                      disabled={actionLoading === plan._id}
                      className={`flex items-center justify-center gap-2 rounded-lg px-3 py-2.5 text-sm font-semibold disabled:opacity-50 ${
                        plan.isActive
                          ? "bg-red-50 text-red-600 hover:bg-red-100"
                          : "bg-green-50 text-green-700 hover:bg-green-100"
                      }`}
                    >
                      {actionLoading === plan._id ? (
                        <LoaderCircle
                          size={16}
                          className="animate-spin"
                        />
                      ) : plan.isActive ? (
                        <Trash2 size={16} />
                      ) : (
                        <RefreshCw size={16} />
                      )}

                      {plan.isActive ? "Deactivate" : "Activate"}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ProviderSubscriptionPlansPage;