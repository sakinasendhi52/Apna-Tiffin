import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  CalendarDays,
  Truck,
  Store,
  IndianRupee,
  CheckCircle,
} from "lucide-react";
import api from "../../services/api";

function SubscriptionCheckoutPage() {
  const { planId } = useParams();
  const navigate = useNavigate();

  const [plan, setPlan] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const getTomorrow = () => {
    const date = new Date();
    date.setDate(date.getDate() + 1);

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  };

  const [formData, setFormData] = useState({
    startDate: getTomorrow(),
    fulfillmentMethod: "pickup",
    selectedDays: [],
    fullName: "",
    phone: "",
    addressLine: "",
    landmark: "",
    city: "",
    state: "",
    pincode: "",
    specialInstructions: "",
  });

  useEffect(() => {
    const fetchPlan = async () => {
      try {
        setLoading(true);
        setError("");

        if (!localStorage.getItem("token")) {
          navigate("/login", {
            state: {
              from: `/subscription-checkout/${planId}`,
            },
          });
          return;
        }

        const response = await api.get(
          `/subscription-plans/${planId}`
        );

        const result =
          response.data?.data ||
          response.data?.plan ||
          response.data;

        if (!result) {
          throw new Error("Subscription plan not found.");
        }

        setPlan(result);

        setFormData((prev) => ({
          ...prev,
          selectedDays: result.availableDays || [],
          fulfillmentMethod: result.pickupAvailable
            ? "pickup"
            : "delivery",
        }));
      } catch (err) {
        setError(
          err.response?.data?.message ||
            err.message ||
            "Unable to load subscription plan."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchPlan();
  }, [planId, navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleDayToggle = (day) => {
    setFormData((prev) => ({
      ...prev,
      selectedDays: prev.selectedDays.includes(day)
        ? prev.selectedDays.filter((item) => item !== day)
        : [...prev.selectedDays, day],
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!localStorage.getItem("token")) {
      navigate("/login");
      return;
    }

    if (!formData.startDate) {
      setError("Please select a subscription start date.");
      return;
    }

    if (formData.selectedDays.length === 0) {
      setError("Please select at least one subscription day.");
      return;
    }

    if (
      formData.fulfillmentMethod === "delivery" &&
      !plan.deliveryAvailable
    ) {
      setError("Home delivery is not available for this plan.");
      return;
    }

    if (
      formData.fulfillmentMethod === "pickup" &&
      !plan.pickupAvailable
    ) {
      setError("Self pickup is not available for this plan.");
      return;
    }

    const deliveryAddress = {
      fullName: formData.fullName.trim(),
      phone: formData.phone.trim(),
      addressLine: formData.addressLine.trim(),
      landmark: formData.landmark.trim(),
      city: formData.city.trim(),
      state: formData.state.trim(),
      pincode: formData.pincode.trim(),
    };

    if (formData.fulfillmentMethod === "delivery") {
      const requiredFields = [
        "fullName",
        "phone",
        "addressLine",
        "city",
        "state",
        "pincode",
      ];

      const missingField = requiredFields.some(
        (field) => !deliveryAddress[field]
      );

      if (missingField) {
        setError("Please complete all required delivery address fields.");
        return;
      }

      if (!/^\d{10}$/.test(deliveryAddress.phone)) {
        setError("Please enter a valid 10-digit phone number.");
        return;
      }

      if (!/^\d{6}$/.test(deliveryAddress.pincode)) {
        setError("Please enter a valid 6-digit PIN code.");
        return;
      }
    }

    try {
      setSubmitting(true);

      const payload = {
        subscriptionPlanId: planId,
        startDate: formData.startDate,
        fulfillmentMethod: formData.fulfillmentMethod,
        selectedDays: formData.selectedDays,
        ...(formData.fulfillmentMethod === "delivery"
          ? { deliveryAddress }
          : {}),
        specialInstructions: formData.specialInstructions.trim(),
      };

      const response = await api.post("/subscriptions", payload);

      const subscription =
        response.data?.subscription ||
        response.data?.data?.subscription ||
        response.data?.data;

      if (!subscription?._id) {
        throw new Error(
          "Subscription was submitted, but its confirmation details could not be retrieved."
        );
      }

      navigate(
        `/subscription-confirmation/${subscription._id}`,
        {
          state: {
            subscription,
            message:
              response.data?.message ||
              "Your subscription request has been submitted successfully.",
          },
        }
      );
    } catch (err) {
      if (err.response?.status === 401) {
        setError("Your session has expired. Please log in again.");
      } else {
        setError(
          err.response?.data?.message ||
            err.message ||
            "Unable to submit subscription request. Please try again."
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-tiffin-background">
        <p className="font-medium text-tiffin-secondary">
          Loading checkout...
        </p>
      </div>
    );
  }

  if (error && !plan) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-tiffin-background px-4 text-center">
        <h2 className="text-2xl font-bold text-tiffin-secondary">
          Unable to Load Checkout
        </h2>

        <p className="mt-3 text-gray-600">{error}</p>

        <Link
          to={`/subscription-plans/${planId}`}
          className="mt-6 rounded-lg bg-tiffin-primary px-6 py-3 font-semibold text-white"
        >
          Back to Plan
        </Link>
      </div>
    );
  }

  if (!plan) return null;

  const availableDays = Array.isArray(plan.availableDays)
    ? plan.availableDays
    : [];

  return (
    <div className="min-h-screen bg-tiffin-background px-4 py-10">
      <div className="mx-auto max-w-5xl">

        <Link
          to={`/subscription-plans/${planId}`}
          className="mb-6 inline-flex items-center gap-2 font-semibold text-tiffin-primary hover:underline"
        >
          <ArrowLeft size={18} />
          Back to Plan Details
        </Link>

        <h1 className="mb-2 text-3xl font-bold text-tiffin-secondary">
          Subscription Checkout
        </h1>

        <p className="mb-8 text-gray-600">
          Review your plan and provide your subscription details.
        </p>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">

          {/* Checkout Form */}
          <div className="lg:col-span-2">
            <form
              onSubmit={handleSubmit}
              className="space-y-6 rounded-2xl bg-white p-6 shadow-sm sm:p-8"
            >

              {/* Start Date */}
              <div>
                <h2 className="mb-4 text-xl font-bold text-tiffin-secondary">
                  1. Subscription Start Date
                </h2>

                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Select Start Date *
                </label>

                <input
                  type="date"
                  name="startDate"
                  min={getTomorrow()}
                  value={formData.startDate}
                  onChange={handleChange}
                  required
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-tiffin-primary sm:max-w-md"
                />
              </div>

              <div className="border-t border-gray-100" />

              {/* Subscription Days */}
              <div>
                <h2 className="mb-4 text-xl font-bold text-tiffin-secondary">
                  2. Select Subscription Days
                </h2>

                <div className="flex flex-wrap gap-3">
                  {availableDays.map((day) => (
                    <button
                      key={day}
                      type="button"
                      onClick={() => handleDayToggle(day)}
                      className={`rounded-lg border px-4 py-2 text-sm font-semibold capitalize ${
                        formData.selectedDays.includes(day)
                          ? "border-tiffin-primary bg-tiffin-primary text-white"
                          : "border-gray-300 text-gray-600 hover:border-tiffin-primary"
                      }`}
                    >
                      {day}
                    </button>
                  ))}
                </div>

                {availableDays.length === 0 && (
                  <p className="text-sm text-red-600">
                    No subscription days are configured for this plan.
                  </p>
                )}
              </div>

              <div className="border-t border-gray-100" />

              {/* Fulfilment */}
              <div>
                <h2 className="mb-4 text-xl font-bold text-tiffin-secondary">
                  3. Fulfilment Method
                </h2>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                  {plan.deliveryAvailable && (
                    <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-gray-200 p-4 hover:border-tiffin-primary">
                      <input
                        type="radio"
                        name="fulfillmentMethod"
                        value="delivery"
                        checked={
                          formData.fulfillmentMethod === "delivery"
                        }
                        onChange={handleChange}
                        className="accent-tiffin-primary"
                      />

                      <Truck className="text-tiffin-primary" />

                      <span className="font-semibold">
                        Home Delivery
                      </span>
                    </label>
                  )}

                  {plan.pickupAvailable && (
                    <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-gray-200 p-4 hover:border-tiffin-primary">
                      <input
                        type="radio"
                        name="fulfillmentMethod"
                        value="pickup"
                        checked={
                          formData.fulfillmentMethod === "pickup"
                        }
                        onChange={handleChange}
                        className="accent-tiffin-primary"
                      />

                      <Store className="text-tiffin-primary" />

                      <span className="font-semibold">
                        Self Pickup
                      </span>
                    </label>
                  )}

                </div>
              </div>

              {/* Delivery Address */}
              {formData.fulfillmentMethod === "delivery" && (
                <>
                  <div className="border-t border-gray-100" />

                  <div>
                    <h2 className="mb-4 text-xl font-bold text-tiffin-secondary">
                      4. Delivery Address
                    </h2>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                      {[
                        ["fullName", "Full Name", "text"],
                        ["phone", "Phone Number", "tel"],
                        ["addressLine", "Address", "text"],
                        ["landmark", "Landmark (Optional)", "text"],
                        ["city", "City", "text"],
                        ["state", "State", "text"],
                        ["pincode", "PIN Code", "text"],
                      ].map(([name, label, type]) => (
                        <div key={name}>
                          <label className="mb-2 block text-sm font-semibold text-gray-700">
                            {label}
                            {name !== "landmark" && " *"}
                          </label>

                          <input
                            type={type}
                            name={name}
                            value={formData[name]}
                            onChange={handleChange}
                            required={name !== "landmark"}
                            className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-tiffin-primary"
                          />
                        </div>
                      ))}

                    </div>
                  </div>
                </>
              )}

              <div className="border-t border-gray-100" />

              {/* Instructions */}
              <div>
                <h2 className="mb-4 text-xl font-bold text-tiffin-secondary">
                  5. Special Instructions
                </h2>

                <textarea
                  name="specialInstructions"
                  value={formData.specialInstructions}
                  onChange={handleChange}
                  rows="4"
                  maxLength={500}
                  placeholder="Enter any food preferences or special instructions..."
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-tiffin-primary"
                />

                <p className="mt-1 text-right text-xs text-gray-400">
                  {formData.specialInstructions.length}/500
                </p>
              </div>

              {error && (
                <div className="rounded-lg bg-red-50 p-4 text-sm text-red-700">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting || availableDays.length === 0}
                className="w-full rounded-xl bg-tiffin-primary py-4 font-bold text-white hover:bg-tiffin-secondary disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting
                  ? "Submitting Subscription..."
                  : "Confirm Subscription"}
              </button>

            </form>
          </div>

          {/* Plan Summary */}
          <div>
            <div className="sticky top-24 rounded-2xl bg-white p-6 shadow-sm">

              <h2 className="mb-5 text-xl font-bold text-tiffin-secondary">
                Subscription Summary
              </h2>

              {plan.image && (
                <img
                  src={plan.image}
                  alt={plan.name}
                  className="mb-4 h-40 w-full rounded-xl object-cover"
                />
              )}

              <h3 className="text-lg font-bold text-tiffin-secondary">
                {plan.name}
              </h3>

              <p className="mt-2 text-sm text-gray-500">
                {plan.durationDays} Days Subscription
              </p>

              <div className="my-5 border-t border-gray-100" />

              <div className="flex items-center justify-between">
                <span className="text-gray-600">
                  Plan Price
                </span>

                <span className="flex items-center font-bold text-tiffin-primary">
                  <IndianRupee size={17} />
                  {Number(plan.price).toLocaleString("en-IN")}
                </span>
              </div>

              <div className="my-5 border-t border-gray-100" />

              <div className="flex items-center justify-between">
                <span className="font-bold text-tiffin-secondary">
                  Total
                </span>

                <span className="flex items-center text-xl font-bold text-tiffin-primary">
                  <IndianRupee size={19} />
                  {Number(plan.price).toLocaleString("en-IN")}
                </span>
              </div>

              <div className="mt-5 rounded-lg bg-pink-50 p-4">
                <p className="flex items-center gap-2 text-sm font-semibold text-tiffin-secondary">
                  <CheckCircle
                    size={18}
                    className="text-green-600"
                  />
                  Subscription Request
                </p>

                <p className="mt-2 text-xs leading-5 text-gray-600">
                  Your request will be sent to the provider for approval.
                  Online payment is not processed at this stage.
                </p>
              </div>

            </div>
          </div>

        </div>
      </div>
    </div>
  );
}

export default SubscriptionCheckoutPage;