import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Save } from "lucide-react";
import api from "../../services/api";

const weekdays = [
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
  "sunday",
];

const initialForm = {
  name: "",
  description: "",
  planType: "weekly",
  mealType: "lunch",
  foodType: "veg",
  mealsPerWeek: 7,
  durationDays: 30,
  price: "",
  foodItems: [],
  availableDays: [],
  deliveryAvailable: true,
  pickupAvailable: true,
  maxSubscribers: 20,
};

function EditSubscriptionPlanPage() {
  const { planId } = useParams();
  const navigate = useNavigate();

  const [form, setForm] = useState(initialForm);
  const [foodItems, setFoodItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError("");

        const [plansResponse, foodsResponse] = await Promise.all([
          api.get("/providers/subscription-plans"),
          api.get("/providers/food-items"),
        ]);

        const plans =
          plansResponse.data?.plans ||
          plansResponse.data?.data?.plans ||
          plansResponse.data?.data ||
          [];

        const items =
          foodsResponse.data?.foodItems ||
          foodsResponse.data?.data?.foodItems ||
          foodsResponse.data?.data ||
          [];

        const plan = plans.find((item) => item._id === planId);

        if (!plan) {
          setError("Subscription plan not found.");
          return;
        }

        setFoodItems(Array.isArray(items) ? items : []);

        setForm({
          name: plan.name || "",
          description: plan.description || "",
          planType: plan.planType || "weekly",
          mealType: plan.mealType || "lunch",
          foodType: plan.foodType || "veg",
          mealsPerWeek: plan.mealsPerWeek ?? 7,
          durationDays: plan.durationDays ?? 30,
          price: plan.price ?? "",
          foodItems: (plan.foodItems || []).map((item) =>
            typeof item === "string" ? item : item._id
          ),
          availableDays: (plan.availableDays || []).map((day) =>
            String(day).toLowerCase()
          ),
          deliveryAvailable: plan.deliveryAvailable ?? true,
          pickupAvailable: plan.pickupAvailable ?? true,
          maxSubscribers: plan.maxSubscribers ?? 20,
        });
      } catch (err) {
        console.error("Failed to load subscription plan:", err);
        setError(
          err.response?.data?.message ||
            "Unable to load subscription plan."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [planId]);

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleDayChange = (day) => {
    setForm((previous) => ({
      ...previous,
      availableDays: previous.availableDays.includes(day)
        ? previous.availableDays.filter((item) => item !== day)
        : [...previous.availableDays, day],
    }));
  };

  const handleFoodChange = (foodId) => {
    setForm((previous) => ({
      ...previous,
      foodItems: previous.foodItems.includes(foodId)
        ? previous.foodItems.filter((id) => id !== foodId)
        : [...previous.foodItems, foodId],
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (!form.name.trim() || !form.price || !form.durationDays) {
      setError("Please fill in all required fields.");
      return;
    }

    if (Number(form.price) <= 0 || Number(form.durationDays) <= 0) {
      setError("Price and duration must be greater than zero.");
      return;
    }

    if (form.availableDays.length === 0) {
      setError("Please select at least one available day.");
      return;
    }

    if (form.foodItems.length === 0) {
      setError("Please select at least one food item.");
      return;
    }

    if (!form.deliveryAvailable && !form.pickupAvailable) {
      setError("Enable at least one fulfilment option.");
      return;
    }

    const payload = {
      ...form,
      price: Number(form.price),
      durationDays: Number(form.durationDays),
      mealsPerWeek: Number(form.mealsPerWeek),
      maxSubscribers: Number(form.maxSubscribers),
    };

    try {
      setSaving(true);

      // Backend update route uses PUT, not PATCH.
      await api.put(
        `/providers/subscription-plans/${planId}`,
        payload
      );

      alert("Subscription plan updated successfully!");
      navigate("/provider/subscription-plans");
    } catch (err) {
      console.error("Update subscription plan error:", err);
      setError(
        err.response?.data?.message ||
          "Unable to update subscription plan."
      );
    } finally {
      setSaving(false);
    }
  };

  const inputClass =
    "w-full rounded-xl border border-gray-300 bg-white px-4 py-3 outline-none focus:border-tiffin-primary focus:ring-2 focus:ring-tiffin-pink";

  const labelClass =
    "mb-2 block text-sm font-semibold text-tiffin-secondary";

  if (loading) {
    return (
      <div className="min-h-screen bg-tiffin-background p-10 text-center">
        Loading subscription plan...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-tiffin-background px-4 py-10">
      <div className="mx-auto max-w-4xl">
        <Link
          to="/provider/subscription-plans"
          className="mb-6 inline-flex items-center gap-2 font-medium text-tiffin-primary hover:underline"
        >
          <ArrowLeft size={18} />
          Back to Subscription Plans
        </Link>

        <div className="mb-8">
          <h1 className="text-3xl font-bold text-tiffin-secondary">
            Edit Subscription Plan
          </h1>
          <p className="mt-2 text-gray-600">
            Update your meal plan details and availability.
          </p>
        </div>

        {error && (
          <div className="mb-6 rounded-xl bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {!form.name ? (
          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <p className="text-gray-600">
              The subscription plan could not be loaded.
            </p>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="space-y-8 rounded-2xl bg-white p-6 shadow-sm md:p-8"
          >
            <section>
              <h2 className="mb-5 text-xl font-bold text-tiffin-secondary">
                Basic Information
              </h2>

              <div className="grid gap-5 md:grid-cols-2">
                <div className="md:col-span-2">
                  <label className={labelClass}>Plan Name *</label>
                  <input
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    className={inputClass}
                    required
                  />
                </div>

                <div className="md:col-span-2">
                  <label className={labelClass}>Description</label>
                  <textarea
                    name="description"
                    value={form.description}
                    onChange={handleChange}
                    className={inputClass}
                    rows="4"
                  />
                </div>

                <div>
                  <label className={labelClass}>Plan Type</label>
                  <select
                    name="planType"
                    value={form.planType}
                    onChange={handleChange}
                    className={inputClass}
                  >
                    <option value="daily">Daily</option>
                    <option value="weekly">Weekly</option>
                    <option value="monthly">Monthly</option>
                    <option value="custom">Custom</option>
                  </select>
                </div>

                <div>
                  <label className={labelClass}>Meal Type</label>
                  <select
                    name="mealType"
                    value={form.mealType}
                    onChange={handleChange}
                    className={inputClass}
                  >
                    <option value="breakfast">Breakfast</option>
                    <option value="lunch">Lunch</option>
                    <option value="dinner">Dinner</option>
                    <option value="snacks">Snacks</option>
                    <option value="all_meals">All Meals</option>
                  </select>
                </div>

                <div>
                  <label className={labelClass}>Food Preference</label>
                  <select
                    name="foodType"
                    value={form.foodType}
                    onChange={handleChange}
                    className={inputClass}
                  >
                    <option value="veg">Vegetarian</option>
                    <option value="non_veg">Non-Vegetarian</option>
                    <option value="vegan">Vegan</option>
                    <option value="jain">Jain</option>
                  </select>
                </div>

                <div>
                  <label className={labelClass}>Duration (Days) *</label>
                  <input
                    type="number"
                    name="durationDays"
                    min="1"
                    value={form.durationDays}
                    onChange={handleChange}
                    className={inputClass}
                    required
                  />
                </div>

                <div>
                  <label className={labelClass}>Meals Per Week</label>
                  <input
                    type="number"
                    name="mealsPerWeek"
                    min="1"
                    max="21"
                    value={form.mealsPerWeek}
                    onChange={handleChange}
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>Plan Price (₹) *</label>
                  <input
                    type="number"
                    name="price"
                    min="1"
                    value={form.price}
                    onChange={handleChange}
                    className={inputClass}
                    required
                  />
                </div>

                <div>
                  <label className={labelClass}>Maximum Subscribers</label>
                  <input
                    type="number"
                    name="maxSubscribers"
                    min="1"
                    value={form.maxSubscribers}
                    onChange={handleChange}
                    className={inputClass}
                  />
                </div>
              </div>
            </section>

            <section>
              <h2 className="mb-4 text-xl font-bold text-tiffin-secondary">
                Available Days
              </h2>

              <div className="flex flex-wrap gap-3">
                {weekdays.map((day) => (
                  <label
                    key={day}
                    className="flex cursor-pointer items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-sm"
                  >
                    <input
                      type="checkbox"
                      checked={form.availableDays.includes(day)}
                      onChange={() => handleDayChange(day)}
                      className="accent-tiffin-primary"
                    />
                    {day.charAt(0).toUpperCase() + day.slice(1)}
                  </label>
                ))}
              </div>
            </section>

            <section>
              <h2 className="mb-4 text-xl font-bold text-tiffin-secondary">
                Included Food Items
              </h2>

              {foodItems.length === 0 ? (
                <p className="rounded-xl bg-yellow-50 p-4 text-sm text-yellow-800">
                  No food items are currently available.
                </p>
              ) : (
                <div className="grid gap-3 sm:grid-cols-2">
                  {foodItems.map((food) => (
                    <label
                      key={food._id}
                      className="flex cursor-pointer items-center gap-3 rounded-xl border border-gray-200 p-3 hover:border-tiffin-primary"
                    >
                      <input
                        type="checkbox"
                        checked={form.foodItems.includes(food._id)}
                        onChange={() => handleFoodChange(food._id)}
                        className="accent-tiffin-primary"
                      />
                      <span className="font-medium text-tiffin-secondary">
                        {food.name}
                      </span>
                    </label>
                  ))}
                </div>
              )}
            </section>

            <section>
              <h2 className="mb-4 text-xl font-bold text-tiffin-secondary">
                Fulfilment Options
              </h2>

              <div className="flex flex-wrap gap-6">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    name="deliveryAvailable"
                    checked={form.deliveryAvailable}
                    onChange={handleChange}
                    className="accent-tiffin-primary"
                  />
                  Delivery Available
                </label>

                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    name="pickupAvailable"
                    checked={form.pickupAvailable}
                    onChange={handleChange}
                    className="accent-tiffin-primary"
                  />
                  Pickup Available
                </label>
              </div>
            </section>

            <div className="flex flex-col gap-3 border-t pt-6 sm:flex-row">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-tiffin-primary px-6 py-3 font-semibold text-white hover:opacity-90 disabled:opacity-50"
              >
                <Save size={18} />
                {saving ? "Saving Changes..." : "Save Changes"}
              </button>

              <Link
                to="/provider/subscription-plans"
                className="rounded-xl border border-gray-300 px-6 py-3 text-center font-semibold text-tiffin-secondary hover:bg-gray-50"
              >
                Cancel
              </Link>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

export default EditSubscriptionPlanPage;