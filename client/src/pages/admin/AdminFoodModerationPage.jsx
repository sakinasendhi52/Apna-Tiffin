import { useEffect, useState } from "react";
import {
  CheckCircle,
  XCircle,
  Search,
  Utensils,
  Clock,
  IndianRupee,
  User,
  Tag,
  LoaderCircle,
  RefreshCw,
  Eye,
  X,
  AlertCircle,
  Leaf,
} from "lucide-react";
import api from "../../services/api";

const AdminFoodModerationPage = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState(null);
  const [search, setSearch] = useState("");
  const [selectedItem, setSelectedItem] = useState(null);
  const [rejectItem, setRejectItem] = useState(null);
  const [rejectReason, setRejectReason] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchPendingItems = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/admin/food-items/pending", {
        params: { page: 1, limit: 50 },
      });

      setItems(response.data.data || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load pending food items."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPendingItems();
  }, []);

  const filteredItems = items.filter((item) => {
    const term = search.toLowerCase();

    return (
      item.name?.toLowerCase().includes(term) ||
      item.category?.name?.toLowerCase().includes(term) ||
      item.provider?.businessName?.toLowerCase().includes(term) ||
      item.provider?.user?.name?.toLowerCase().includes(term)
    );
  });

  const handleApprove = async (item) => {
    const confirmed = window.confirm(
      `Approve "${item.name}"? This will make it eligible to appear in the customer food listings.`
    );

    if (!confirmed) return;

    try {
      setProcessingId(item._id);
      setError("");
      setSuccess("");

      const response = await api.patch(
        `/admin/food-items/${item._id}/approve`
      );

      setSuccess(
        response.data.message || "Food item approved successfully."
      );

      setSelectedItem(null);
      await fetchPendingItems();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to approve food item."
      );
    } finally {
      setProcessingId(null);
    }
  };

  const handleReject = async (event) => {
    event.preventDefault();

    if (rejectReason.trim().length < 5) {
      setError("Please provide a rejection reason of at least 5 characters.");
      return;
    }

    try {
      setProcessingId(rejectItem._id);
      setError("");
      setSuccess("");

      const response = await api.patch(
        `/admin/food-items/${rejectItem._id}/reject`,
        { reason: rejectReason.trim() }
      );

      setSuccess(
        response.data.message || "Food item rejected successfully."
      );

      setRejectItem(null);
      setRejectReason("");
      setSelectedItem(null);
      await fetchPendingItems();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to reject food item."
      );
    } finally {
      setProcessingId(null);
    }
  };

  const formatDate = (date) => {
    if (!date) return "Recently submitted";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const foodTypeLabel = (type) => {
    const labels = {
      veg: "Vegetarian",
      non_veg: "Non-Vegetarian",
      vegan: "Vegan",
      jain: "Jain",
    };

    return labels[type] || type;
  };

  return (
    <div className="min-h-screen px-4 py-6 sm:px-6 lg:px-9">
      {/* Header */}
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="mb-2 text-sm font-semibold text-tiffin-primary">
            ADMINISTRATION / CONTENT MODERATION
          </p>

          <h1 className="text-2xl font-bold text-tiffin-secondary sm:text-3xl">
            Food Moderation
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Review and approve food items submitted by home cooks.
          </p>
        </div>

        <button
          onClick={fetchPendingItems}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-5 py-3 text-sm font-semibold text-tiffin-secondary shadow-sm transition hover:bg-gray-50 disabled:opacity-50"
        >
          <RefreshCw size={17} className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      {/* Alerts */}
      {success && (
        <div className="mb-5 flex items-center justify-between rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
          <span>{success}</span>
          <button onClick={() => setSuccess("")}>
            <X size={17} />
          </button>
        </div>
      )}

      {error && (
        <div className="mb-5 flex items-center justify-between rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <span>{error}</span>
          <button onClick={() => setError("")}>
            <X size={17} />
          </button>
        </div>
      )}

      {/* Statistics */}
      <div className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-orange-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Pending Review</p>
              <h2 className="mt-2 text-3xl font-bold text-orange-500">
                {items.length}
              </h2>
            </div>
            <div className="rounded-xl bg-orange-50 p-3 text-orange-500">
              <Clock size={25} />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-green-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Ready for Review</p>
              <h2 className="mt-2 text-3xl font-bold text-green-600">
                {filteredItems.length}
              </h2>
            </div>
            <div className="rounded-xl bg-green-50 p-3 text-green-600">
              <CheckCircle size={25} />
            </div>
          </div>
        </div>
      </div>

      {/* Search */}
      <div className="mb-6 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
        <div className="relative">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          />

          <input
            type="text"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search food, category or provider..."
            className="w-full rounded-xl border border-gray-200 py-3 pl-10 pr-4 text-sm outline-none focus:border-tiffin-primary focus:ring-2 focus:ring-pink-100"
          />
        </div>
      </div>

      {/* Food Items */}
      {loading ? (
        <div className="flex min-h-64 items-center justify-center">
          <LoaderCircle
            size={32}
            className="animate-spin text-tiffin-primary"
          />
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="flex min-h-72 flex-col items-center justify-center rounded-2xl border border-gray-100 bg-white px-5 text-center shadow-sm">
          <div className="mb-4 rounded-full bg-green-50 p-5 text-green-600">
            <CheckCircle size={32} />
          </div>

          <h3 className="text-lg font-bold text-tiffin-secondary">
            {search ? "No matching food items" : "All caught up!"}
          </h3>

          <p className="mt-2 max-w-md text-sm text-gray-500">
            {search
              ? "Try searching with a different food name or provider."
              : "There are currently no food items waiting for moderation."}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
          {filteredItems.map((item) => (
            <div
              key={item._id}
              className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
            >
              <div className="flex flex-col sm:flex-row">
                {/* Image */}
                <div className="relative h-52 shrink-0 bg-pink-50 sm:h-auto sm:w-44">
                  {item.image ? (
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full min-h-44 items-center justify-center text-tiffin-primary">
                      <Utensils size={42} />
                    </div>
                  )}

                  <span className="absolute left-3 top-3 rounded-full bg-orange-100 px-3 py-1 text-xs font-semibold text-orange-700">
                    Pending
                  </span>
                </div>

                {/* Details */}
                <div className="flex min-w-0 flex-1 flex-col p-5">
                  <div className="mb-3 flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-lg font-bold text-tiffin-secondary">
                        {item.name}
                      </h3>

                      <p className="mt-1 text-sm text-gray-500">
                        {item.category?.name || "Uncategorized"}
                      </p>
                    </div>

                    <span className="shrink-0 rounded-lg bg-pink-50 px-3 py-1.5 text-sm font-bold text-tiffin-primary">
                      ₹{item.price}
                    </span>
                  </div>

                  <p className="mb-4 line-clamp-2 text-sm leading-relaxed text-gray-500">
                    {item.description || "No description provided."}
                  </p>

                  <div className="mb-4 grid grid-cols-2 gap-3">
                    <div className="flex items-center gap-2 text-xs text-gray-600">
                      <Leaf size={15} className="text-green-600" />
                      {foodTypeLabel(item.foodType)}
                    </div>

                    <div className="flex items-center gap-2 text-xs text-gray-600">
                      <Clock size={15} className="text-orange-500" />
                      {item.preparationTime} min
                    </div>

                    <div className="flex items-center gap-2 text-xs text-gray-600">
                      <Tag size={15} className="text-tiffin-primary" />
                      {item.mealType}
                    </div>

                    <div className="flex items-center gap-2 text-xs text-gray-600">
                      <IndianRupee size={15} className="text-green-600" />
                      {item.servingSize || 1} serving(s)
                    </div>
                  </div>

                  <div className="mb-4 rounded-xl bg-gray-50 p-3">
                    <div className="flex items-center gap-2 text-xs font-semibold text-tiffin-secondary">
                      <User size={14} />
                      Provider
                    </div>

                    <p className="mt-1 text-sm font-medium text-gray-700">
                      {item.provider?.businessName ||
                        item.provider?.user?.name ||
                        "Unknown provider"}
                    </p>

                    <p className="mt-1 text-xs text-gray-500">
                      Submitted: {formatDate(item.createdAt)}
                    </p>
                  </div>

                  <div className="mt-auto flex flex-wrap gap-2">
                    <button
                      onClick={() => setSelectedItem(item)}
                      className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg border border-gray-200 px-3 py-2.5 text-xs font-semibold text-gray-600 transition hover:bg-gray-50"
                    >
                      <Eye size={15} />
                      Details
                    </button>

                    <button
                      onClick={() => handleApprove(item)}
                      disabled={processingId === item._id}
                      className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-green-600 px-3 py-2.5 text-xs font-semibold text-white transition hover:bg-green-700 disabled:opacity-50"
                    >
                      {processingId === item._id ? (
                        <LoaderCircle size={15} className="animate-spin" />
                      ) : (
                        <CheckCircle size={15} />
                      )}
                      Approve
                    </button>

                    <button
                      onClick={() => {
                        setRejectItem(item);
                        setRejectReason("");
                        setError("");
                      }}
                      disabled={processingId === item._id}
                      className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-red-50 px-3 py-2.5 text-xs font-semibold text-red-600 transition hover:bg-red-100 disabled:opacity-50"
                    >
                      <XCircle size={15} />
                      Reject
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Food Details Modal */}
      {selectedItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4">
          <div className="my-auto max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
            <div className="sticky top-0 flex items-center justify-between border-b border-gray-100 bg-white px-6 py-4">
              <h2 className="text-lg font-bold text-tiffin-secondary">
                Food Item Details
              </h2>

              <button
                onClick={() => setSelectedItem(null)}
                className="rounded-lg p-2 text-gray-400 hover:bg-gray-100"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-5 p-6">
              {selectedItem.image && (
                <img
                  src={selectedItem.image}
                  alt={selectedItem.name}
                  className="h-56 w-full rounded-xl object-cover"
                />
              )}

              <div>
                <h3 className="text-xl font-bold text-tiffin-secondary">
                  {selectedItem.name}
                </h3>

                <p className="mt-2 text-sm leading-relaxed text-gray-500">
                  {selectedItem.description || "No description provided."}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4 rounded-xl bg-gray-50 p-4 sm:grid-cols-3">
                <div>
                  <p className="text-xs text-gray-500">Price</p>
                  <p className="mt-1 font-bold text-tiffin-primary">
                    ₹{selectedItem.price}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-gray-500">Food Type</p>
                  <p className="mt-1 text-sm font-semibold text-gray-700">
                    {foodTypeLabel(selectedItem.foodType)}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-gray-500">Meal Type</p>
                  <p className="mt-1 text-sm font-semibold capitalize text-gray-700">
                    {selectedItem.mealType}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-gray-500">Preparation</p>
                  <p className="mt-1 text-sm font-semibold text-gray-700">
                    {selectedItem.preparationTime} minutes
                  </p>
                </div>

                <div>
                  <p className="text-xs text-gray-500">Serving Size</p>
                  <p className="mt-1 text-sm font-semibold text-gray-700">
                    {selectedItem.servingSize || 1}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-gray-500">Daily Capacity</p>
                  <p className="mt-1 text-sm font-semibold text-gray-700">
                    {selectedItem.dailyCapacity}
                  </p>
                </div>
              </div>

              <div>
                <h4 className="mb-2 font-semibold text-tiffin-secondary">
                  Ingredients
                </h4>

                <div className="flex flex-wrap gap-2">
                  {selectedItem.ingredients?.length ? (
                    selectedItem.ingredients.map((ingredient, index) => (
                      <span
                        key={index}
                        className="rounded-full bg-green-50 px-3 py-1.5 text-xs text-green-700"
                      >
                        {ingredient}
                      </span>
                    ))
                  ) : (
                    <p className="text-sm text-gray-500">
                      No ingredients listed.
                    </p>
                  )}
                </div>
              </div>

              <div>
                <h4 className="mb-2 font-semibold text-tiffin-secondary">
                  Allergens
                </h4>

                <div className="flex flex-wrap gap-2">
                  {selectedItem.allergens?.length ? (
                    selectedItem.allergens.map((allergen, index) => (
                      <span
                        key={index}
                        className="rounded-full bg-orange-50 px-3 py-1.5 text-xs text-orange-700"
                      >
                        {allergen}
                      </span>
                    ))
                  ) : (
                    <p className="text-sm text-gray-500">
                      No allergens listed.
                    </p>
                  )}
                </div>
              </div>

              <div className="rounded-xl border border-gray-100 p-4">
                <h4 className="font-semibold text-tiffin-secondary">
                  Provider Information
                </h4>

                <p className="mt-2 text-sm text-gray-600">
                  Business: {selectedItem.provider?.businessName || "—"}
                </p>

                <p className="mt-1 text-sm text-gray-600">
                  Name: {selectedItem.provider?.user?.name || "—"}
                </p>

                <p className="mt-1 text-sm text-gray-600">
                  Email: {selectedItem.provider?.user?.email || "—"}
                </p>

                <p className="mt-1 text-sm text-gray-600">
                  Phone: {selectedItem.provider?.user?.phone || "—"}
                </p>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row">
                <button
                  onClick={() => handleApprove(selectedItem)}
                  disabled={processingId === selectedItem._id}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-green-600 px-4 py-3 text-sm font-semibold text-white hover:bg-green-700 disabled:opacity-50"
                >
                  <CheckCircle size={17} />
                  Approve Food
                </button>

                <button
                  onClick={() => {
                    setRejectItem(selectedItem);
                    setRejectReason("");
                    setSelectedItem(null);
                    setError("");
                  }}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-600 hover:bg-red-100"
                >
                  <XCircle size={17} />
                  Reject Food
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Rejection Modal */}
      {rejectItem && (
        <div className="fixed inset-0 z-60 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-gray-100 px-6 py-5">
              <div>
                <h2 className="text-lg font-bold text-tiffin-secondary">
                  Reject Food Item
                </h2>

                <p className="mt-1 text-xs text-gray-500">
                  {rejectItem.name}
                </p>
              </div>

              <button
                onClick={() => {
                  setRejectItem(null);
                  setRejectReason("");
                }}
                disabled={processingId === rejectItem._id}
                className="rounded-lg p-2 text-gray-400 hover:bg-gray-100"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleReject} className="space-y-5 p-6">
              <div className="rounded-xl bg-orange-50 p-3 text-sm text-orange-700">
                <div className="mb-1 flex items-center gap-2 font-semibold">
                  <AlertCircle size={17} />
                  Rejection reason required
                </div>

                The provider should understand what needs to be corrected.
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Reason *
                </label>

                <textarea
                  value={rejectReason}
                  onChange={(event) => setRejectReason(event.target.value)}
                  placeholder="Explain why this food item cannot be approved..."
                  rows={4}
                  maxLength={500}
                  minLength={5}
                  required
                  className="w-full resize-none rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-tiffin-primary focus:ring-2 focus:ring-pink-100"
                />

                <p className="mt-1 text-right text-xs text-gray-400">
                  {rejectReason.length}/500
                </p>
              </div>

              <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() => {
                    setRejectItem(null);
                    setRejectReason("");
                  }}
                  disabled={processingId === rejectItem._id}
                  className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-600 hover:bg-gray-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={
                    processingId === rejectItem._id ||
                    rejectReason.trim().length < 5
                  }
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 px-5 py-3 text-sm font-semibold text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {processingId === rejectItem._id && (
                    <LoaderCircle size={17} className="animate-spin" />
                  )}
                  Confirm Rejection
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminFoodModerationPage;