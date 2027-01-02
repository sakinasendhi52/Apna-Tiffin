import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Save,
  ImagePlus,
  X,
  LoaderCircle,
  Utensils,
} from "lucide-react";
import api from "../../services/api";

const initialForm = {
  category: "",
  name: "",
  description: "",
  price: "",
  foodType: "veg",
  mealType: "lunch",
  ingredients: "",
  allergens: "",
  preparationTime: "",
  servingSize: "1 serving",
  dailyCapacity: "50",
  isAvailable: true,
};

const EditFoodItemPage = () => {
  const { foodItemId } = useParams();
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [form, setForm] = useState(initialForm);
  const [categories, setCategories] = useState([]);
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState("");
  const [existingImage, setExistingImage] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadFoodItem = async () => {
      try {
        setLoading(true);

        const [foodResponse, categoryResponse] = await Promise.all([
          api.get(`/providers/food-items`),
          api.get("/food/categories"),
        ]);

        const items =
          foodResponse.data?.foodItems ||
          foodResponse.data?.data?.foodItems ||
          (Array.isArray(foodResponse.data?.data)
            ? foodResponse.data.data
            : []);

        const foodItem = items.find(
          (item) => item._id === foodItemId
        );

        if (!foodItem) {
          throw new Error("Food item not found.");
        }

        setCategories(categoryResponse.data?.data || []);

        setForm({
          category: foodItem.category?._id || foodItem.category || "",
          name: foodItem.name || "",
          description: foodItem.description || "",
          price: foodItem.price ?? "",
          foodType: foodItem.foodType || "veg",
          mealType: foodItem.mealType || "lunch",
          ingredients: (foodItem.ingredients || []).join(", "),
          allergens: (foodItem.allergens || []).join(", "),
          preparationTime: foodItem.preparationTime ?? "",
          servingSize: foodItem.servingSize || "1 serving",
          dailyCapacity: foodItem.dailyCapacity ?? "50",
          isAvailable: foodItem.isAvailable ?? true,
        });

        setExistingImage(foodItem.image || "");
      } catch (err) {
        setError(
          err.response?.data?.message ||
          err.message ||
          "Unable to load food item."
        );
      } finally {
        setLoading(false);
      }
    };

    loadFoodItem();
  }, [foodItemId]);

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleImageChange = (event) => {
    const selectedFile = event.target.files?.[0];
    if (!selectedFile) return;

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!allowedTypes.includes(selectedFile.type)) {
      setError("Only JPG, PNG and WEBP images are allowed.");
      event.target.value = "";
      return;
    }

    if (selectedFile.size > 5 * 1024 * 1024) {
      setError("Image size must be 5 MB or less.");
      event.target.value = "";
      return;
    }

    setError("");
    setImage(selectedFile);
    setPreview(URL.createObjectURL(selectedFile));
  };

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (!form.category || !form.name.trim() || !form.price) {
      setError("Please complete all required fields.");
      return;
    }

    try {
      setSaving(true);

      const payload = {
        ...form,
        price: Number(form.price),
        preparationTime: Number(form.preparationTime),
        dailyCapacity: Number(form.dailyCapacity),
        ingredients: form.ingredients
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean),
        allergens: form.allergens
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean),
      };

      await api.put(
        `/providers/food-items/${foodItemId}`,
        payload
      );

      if (image) {
        const imageData = new FormData();
        imageData.append("image", image);

        await api.patch(
          `/providers/food-items/${foodItemId}/image`,
          imageData,
          {
            headers: {
              "Content-Type": undefined,
            },
          }
        );
      }

      navigate("/provider/food-items", {
        state: {
          message: "Food item updated successfully!",
        },
      });
    } catch (err) {
      console.error("Food item update error:", err.response?.data || err);

      setError(
        err.response?.data?.message ||
        "Unable to update food item. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <LoaderCircle className="h-9 w-9 animate-spin text-tiffin-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-tiffin-background px-4 py-8 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-4xl">

        <Link
          to="/provider/food-items"
          className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-gray-600 hover:text-tiffin-primary"
        >
          <ArrowLeft size={18} />
          Back to Food Items
        </Link>

        <div className="mb-7">
          <p className="text-sm font-bold uppercase tracking-widest text-tiffin-orange">
            Provider Dashboard
          </p>
          <h1 className="mt-2 text-3xl font-extrabold text-tiffin-secondary">
            Edit Food Item
          </h1>
          <p className="mt-2 text-gray-500">
            Update your homemade food listing and keep your menu fresh.
          </p>
        </div>

        {error && (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          className="space-y-7 rounded-3xl border border-gray-100 bg-white p-5 shadow-sm sm:p-8"
        >
          <section>
            <h2 className="mb-5 flex items-center gap-2 text-lg font-bold text-tiffin-secondary">
              <Utensils size={20} />
              Food Information
            </h2>

            <div className="grid gap-5 sm:grid-cols-2">

              <div className="sm:col-span-2">
                <label className="mb-2 block text-sm font-semibold">
                  Food Name *
                </label>
                <input
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  required
                  maxLength={100}
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-tiffin-primary"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Category *
                </label>
                <select
                  name="category"
                  value={form.category}
                  onChange={handleChange}
                  required
                  className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3"
                >
                  <option value="">Select category</option>
                  {categories.map((category) => (
                    <option key={category._id} value={category._id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Price (₹) *
                </label>
                <input
                  type="number"
                  name="price"
                  value={form.price}
                  onChange={handleChange}
                  min="1"
                  required
                  className="w-full rounded-xl border border-gray-200 px-4 py-3"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Food Type
                </label>
                <select
                  name="foodType"
                  value={form.foodType}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3"
                >
                  <option value="veg">Vegetarian</option>
                  <option value="non_veg">Non-Vegetarian</option>
                  <option value="vegan">Vegan</option>
                  <option value="jain">Jain</option>
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Meal Type
                </label>
                <select
                  name="mealType"
                  value={form.mealType}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3"
                >
                  <option value="breakfast">Breakfast</option>
                  <option value="lunch">Lunch</option>
                  <option value="snacks">Snacks</option>
                  <option value="dinner">Dinner</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="mb-2 block text-sm font-semibold">
                  Description
                </label>
                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  rows={4}
                  maxLength={1000}
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-tiffin-primary"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Preparation Time (minutes) *
                </label>
                <input
                  type="number"
                  name="preparationTime"
                  value={form.preparationTime}
                  onChange={handleChange}
                  min="1"
                  required
                  className="w-full rounded-xl border border-gray-200 px-4 py-3"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Serving Size
                </label>
                <input
                  name="servingSize"
                  value={form.servingSize}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-gray-200 px-4 py-3"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Daily Capacity
                </label>
                <input
                  type="number"
                  name="dailyCapacity"
                  value={form.dailyCapacity}
                  onChange={handleChange}
                  min="1"
                  className="w-full rounded-xl border border-gray-200 px-4 py-3"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Ingredients (comma separated)
                </label>
                <input
                  name="ingredients"
                  value={form.ingredients}
                  onChange={handleChange}
                  placeholder="Rice, onion, tomato..."
                  className="w-full rounded-xl border border-gray-200 px-4 py-3"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-2 block text-sm font-semibold">
                  Allergens (comma separated)
                </label>
                <input
                  name="allergens"
                  value={form.allergens}
                  onChange={handleChange}
                  placeholder="Milk, peanuts, wheat..."
                  className="w-full rounded-xl border border-gray-200 px-4 py-3"
                />
              </div>

            </div>
          </section>

          <section className="border-t border-gray-100 pt-7">
            <h2 className="mb-4 text-lg font-bold text-tiffin-secondary">
              Food Image
            </h2>

            <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
              <div className="flex h-40 w-full items-center justify-center overflow-hidden rounded-2xl bg-gray-50 sm:w-52">
                {(preview || existingImage) ? (
                  <img
                    src={preview || existingImage}
                    alt="Food preview"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <ImagePlus className="h-12 w-12 text-gray-300" />
                )}
              </div>

              <div>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-2 rounded-xl bg-tiffin-primary px-5 py-3 font-semibold text-white hover:opacity-90"
                >
                  <ImagePlus size={18} />
                  Change Image
                </button>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleImageChange}
                  className="hidden"
                />

                <p className="mt-3 text-xs text-gray-500">
                  JPG, PNG or WEBP. Maximum size 5 MB.
                </p>

                {image && (
                  <button
                    type="button"
                    onClick={() => {
                      setImage(null);
                      setPreview("");
                      if (fileInputRef.current) {
                        fileInputRef.current.value = "";
                      }
                    }}
                    className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-red-600"
                  >
                    <X size={15} />
                    Cancel image change
                  </button>
                )}
              </div>
            </div>
          </section>

          <section className="border-t border-gray-100 pt-6">
            <label className="flex cursor-pointer items-center gap-3">
              <input
                type="checkbox"
                name="isAvailable"
                checked={form.isAvailable}
                onChange={handleChange}
                className="h-5 w-5 accent-tiffin-primary"
              />
              <span className="text-sm font-semibold text-tiffin-secondary">
                This food item is currently available
              </span>
            </label>
          </section>

          <div className="flex flex-col-reverse gap-3 border-t border-gray-100 pt-6 sm:flex-row sm:justify-end">
            <Link
              to="/provider/food-items"
              className="rounded-xl border border-gray-200 px-6 py-3 text-center font-semibold text-gray-600 hover:bg-gray-50"
            >
              Cancel
            </Link>

            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-tiffin-primary px-7 py-3 font-bold text-white hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? (
                <LoaderCircle size={19} className="animate-spin" />
              ) : (
                <Save size={19} />
              )}
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditFoodItemPage;