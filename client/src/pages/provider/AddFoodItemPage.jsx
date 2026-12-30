import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  UploadCloud,
  ImagePlus,
  X,
  Utensils,
  Clock,
  IndianRupee,
  Leaf,
  LoaderCircle,
  CheckCircle2,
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
};

const AddFoodItemPage = () => {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [form, setForm] = useState(initialForm);
  const [categories, setCategories] = useState([]);
  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState("");

  const [loadingCategories, setLoadingCategories] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // LOAD FOOD CATEGORIES
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await api.get("/food/categories");

        setCategories(response.data.data || []);
      } catch (err) {
        console.error("Category loading error:", err);

        setError(
          err.response?.data?.message ||
            "Unable to load food categories."
        );
      } finally {
        setLoadingCategories(false);
      }
    };

    fetchCategories();
  }, []);

  // HANDLE FORM INPUTS
  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // HANDLE IMAGE SELECTION
  const handleImageChange = (e) => {
    const selectedFile = e.target.files?.[0];

    if (!selectedFile) return;

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!allowedTypes.includes(selectedFile.type)) {
      setError("Only JPG, PNG and WEBP images are allowed.");
      e.target.value = "";
      return;
    }

    if (selectedFile.size > 5 * 1024 * 1024) {
      setError("Image size must be 5 MB or less.");
      e.target.value = "";
      return;
    }

    setError("");

    setImage(selectedFile);

    if (imagePreview) {
      URL.revokeObjectURL(imagePreview);
    }

    setImagePreview(URL.createObjectURL(selectedFile));
  };

  // REMOVE SELECTED IMAGE
  const removeImage = () => {
    if (imagePreview) {
      URL.revokeObjectURL(imagePreview);
    }

    setImage(null);
    setImagePreview("");

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // CLEANUP IMAGE PREVIEW
  useEffect(() => {
    return () => {
      if (imagePreview) {
        URL.revokeObjectURL(imagePreview);
      }
    };
  }, [imagePreview]);

  // CONVERT COMMA-SEPARATED TEXT INTO ARRAY
  const convertToArray = (value) => {
    return value
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
  };

  // SUBMIT FOOD ITEM
  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    // VALIDATION
    if (!form.category) {
      setError("Please select a food category.");
      return;
    }

    if (!image) {
      setError("Please select a food image to upload.");
      return;
    }

    if (!form.name.trim()) {
      setError("Please enter the food name.");
      return;
    }

    if (!form.description.trim()) {
      setError("Please enter the food description.");
      return;
    }

    if (!form.price || Number(form.price) <= 0) {
      setError("Please enter a valid food price.");
      return;
    }

    if (
      !form.preparationTime ||
      Number(form.preparationTime) < 1
    ) {
      setError("Preparation time must be at least 1 minute.");
      return;
    }

    if (
      !form.dailyCapacity ||
      Number(form.dailyCapacity) < 1
    ) {
      setError("Daily capacity must be at least 1.");
      return;
    }

    if (!form.servingSize.trim()) {
      setError("Please enter the serving size.");
      return;
    }

    const payload = {
      category: form.category,
      name: form.name.trim(),
      description: form.description.trim(),
      price: Number(form.price),
      foodType: form.foodType,
      mealType: form.mealType,
      ingredients: convertToArray(form.ingredients),
      allergens: convertToArray(form.allergens),
      preparationTime: Number(form.preparationTime),
      servingSize: form.servingSize.trim(),
      dailyCapacity: Number(form.dailyCapacity),
    };

    setSubmitting(true);

    let foodItemId = null;

    try {
      // STEP 1: CREATE FOOD ITEM
      const response = await api.post(
        "/providers/food-items",
        payload
      );

      console.log("CREATE FOOD ITEM STATUS:", response.status);
      console.log("CREATE FOOD ITEM RESPONSE:", response.data);

      const foodItem = response.data.foodItem || response.data.data;

      if (!foodItem?._id) {
        throw new Error(
          "Food item was created, but its ID was not returned."
        );
      }

      foodItemId = foodItem._id;

      console.log("Food item created:", foodItem);

    } catch (err) {
      console.error(
        "Food item creation error:",
        err.response?.data || err
      );

      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to create food item."
      );

      setSubmitting(false);
      return;
    }

    // STEP 2: UPLOAD FOOD IMAGE
    const imageData = new FormData();

    imageData.append("image", image);

    try {
      const uploadResponse = await api.patch(
        `/providers/food-items/${foodItemId}/image`,
        imageData,
        {
          headers: {
            "Content-Type": undefined,
          },
        }
      );

      console.log(
        "Food image uploaded successfully:",
        uploadResponse.data
      );

      // STEP 3: SUCCESS
      setSuccess(
        "Food item and image uploaded successfully! Waiting for admin approval."
      );

      setTimeout(() => {
        navigate("/provider/food-items");
      }, 1800);

    } catch (uploadError) {
      console.error("IMAGE UPLOAD ERROR:", {
        status: uploadError.response?.status,
        data: uploadError.response?.data,
        message: uploadError.message,
      });

      setError(
        `Food item was created, but image upload failed: ${
          uploadError.response?.data?.message ||
          uploadError.message
        }. Food item ID: ${foodItemId}`
      );

    } finally {
      setSubmitting(false);
    }
  };

  // COMMON STYLES
  const inputClass =
    "mt-2 w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-tiffin-secondary outline-none transition focus:border-tiffin-primary focus:ring-2 focus:ring-tiffin-primary/10";

  const labelClass =
    "text-sm font-semibold text-tiffin-secondary";

  return (
    <div className="min-h-screen bg-tiffin-background px-4 py-8 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-5xl">

        {/* BACK BUTTON */}
        <Link
          to="/provider/food-items"
          className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-gray-500 hover:text-tiffin-primary"
        >
          <ArrowLeft size={17} />
          Back to Food Items
        </Link>

        {/* PAGE HEADER */}
        <div className="mb-8">
          <span className="rounded-full bg-tiffin-pink/30 px-4 py-2 text-xs font-bold uppercase tracking-wider text-tiffin-primary">
            Provider Kitchen
          </span>

          <h1 className="mt-4 text-3xl font-extrabold text-tiffin-secondary sm:text-4xl">
            Add a New Food Item
          </h1>

          <p className="mt-2 text-gray-500">
            Share your homemade speciality with customers on Apna Tiffin.
          </p>
        </div>

        {/* ERROR MESSAGE */}
        {error && (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* SUCCESS MESSAGE */}
        {success && (
          <div className="mb-6 flex items-center gap-2 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
            <CheckCircle2 size={18} />
            {success}
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          className="space-y-7"
        >

          {/* BASIC INFORMATION */}
          <section className="rounded-3xl border border-gray-100 bg-white p-5 shadow-sm sm:p-8">

            <div className="mb-6 flex items-center gap-3">
              <div className="rounded-xl bg-tiffin-pink/30 p-3 text-tiffin-primary">
                <Utensils size={22} />
              </div>

              <div>
                <h2 className="text-lg font-bold text-tiffin-secondary">
                  Basic Information
                </h2>

                <p className="text-sm text-gray-500">
                  Tell customers about your dish.
                </p>
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">

              <div>
                <label className={labelClass}>
                  Food Name *
                </label>

                <input
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="e.g. Homemade Punjabi Thali"
                  maxLength={100}
                  required
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>
                  Food Category *
                </label>

                <select
                  name="category"
                  value={form.category}
                  onChange={handleChange}
                  required
                  disabled={loadingCategories}
                  className={inputClass}
                >
                  <option value="">
                    {loadingCategories
                      ? "Loading categories..."
                      : "Select category"}
                  </option>

                  {categories.map((category) => (
                    <option
                      key={category._id}
                      value={category._id}
                    >
                      {category.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className={labelClass}>
                  Description *
                </label>

                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  placeholder="Describe your homemade food, taste and speciality..."
                  rows={4}
                  maxLength={1000}
                  required
                  className={inputClass}
                />

                <p className="mt-1 text-right text-xs text-gray-400">
                  {form.description.length}/1000
                </p>
              </div>

            </div>
          </section>

          {/* PRICING AND FOOD DETAILS */}
          <section className="rounded-3xl border border-gray-100 bg-white p-5 shadow-sm sm:p-8">

            <div className="mb-6 flex items-center gap-3">
              <div className="rounded-xl bg-orange-50 p-3 text-tiffin-orange">
                <IndianRupee size={22} />
              </div>

              <div>
                <h2 className="text-lg font-bold text-tiffin-secondary">
                  Pricing & Food Details
                </h2>

                <p className="text-sm text-gray-500">
                  Set the price and food preferences.
                </p>
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">

              <div>
                <label className={labelClass}>
                  Price (₹) *
                </label>

                <input
                  type="number"
                  name="price"
                  value={form.price}
                  onChange={handleChange}
                  placeholder="Enter price"
                  min="1"
                  step="0.01"
                  required
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>
                  Food Type *
                </label>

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
                <label className={labelClass}>
                  Meal Type *
                </label>

                <select
                  name="mealType"
                  value={form.mealType}
                  onChange={handleChange}
                  className={inputClass}
                >
                  <option value="breakfast">Breakfast</option>
                  <option value="lunch">Lunch</option>
                  <option value="snacks">Snacks</option>
                  <option value="dinner">Dinner</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div>
                <label className={labelClass}>
                  Serving Size *
                </label>

                <input
                  name="servingSize"
                  value={form.servingSize}
                  onChange={handleChange}
                  placeholder="e.g. 1 person"
                  required
                  className={inputClass}
                />
              </div>

            </div>
          </section>

          {/* INGREDIENTS AND ALLERGENS */}
          <section className="rounded-3xl border border-gray-100 bg-white p-5 shadow-sm sm:p-8">

            <div className="mb-6 flex items-center gap-3">
              <div className="rounded-xl bg-green-50 p-3 text-green-600">
                <Leaf size={22} />
              </div>

              <div>
                <h2 className="text-lg font-bold text-tiffin-secondary">
                  Ingredients & Allergens
                </h2>

                <p className="text-sm text-gray-500">
                  Help customers understand what goes into your food.
                </p>
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">

              <div>
                <label className={labelClass}>
                  Ingredients
                </label>

                <textarea
                  name="ingredients"
                  value={form.ingredients}
                  onChange={handleChange}
                  placeholder="Rice, wheat flour, tomato, spices..."
                  rows={3}
                  className={inputClass}
                />

                <p className="mt-1 text-xs text-gray-400">
                  Separate ingredients with commas.
                </p>
              </div>

              <div>
                <label className={labelClass}>
                  Allergens
                </label>

                <textarea
                  name="allergens"
                  value={form.allergens}
                  onChange={handleChange}
                  placeholder="Milk, peanuts, gluten..."
                  rows={3}
                  className={inputClass}
                />

                <p className="mt-1 text-xs text-gray-400">
                  Separate allergens with commas.
                </p>
              </div>

            </div>
          </section>

          {/* PREPARATION AND AVAILABILITY */}
          <section className="rounded-3xl border border-gray-100 bg-white p-5 shadow-sm sm:p-8">

            <div className="mb-6 flex items-center gap-3">
              <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                <Clock size={22} />
              </div>

              <div>
                <h2 className="text-lg font-bold text-tiffin-secondary">
                  Preparation & Availability
                </h2>

                <p className="text-sm text-gray-500">
                  Manage your kitchen's daily capacity.
                </p>
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">

              <div>
                <label className={labelClass}>
                  Preparation Time (minutes) *
                </label>

                <input
                  type="number"
                  name="preparationTime"
                  value={form.preparationTime}
                  onChange={handleChange}
                  placeholder="e.g. 30"
                  min="1"
                  required
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>
                  Daily Capacity *
                </label>

                <input
                  type="number"
                  name="dailyCapacity"
                  value={form.dailyCapacity}
                  onChange={handleChange}
                  min="1"
                  required
                  className={inputClass}
                />

                <p className="mt-1 text-xs text-gray-400">
                  Maximum servings you can prepare daily.
                </p>
              </div>

            </div>
          </section>

          {/* IMAGE UPLOAD */}
          <section className="rounded-3xl border border-gray-100 bg-white p-5 shadow-sm sm:p-8">

            <div className="mb-6 flex items-center gap-3">
              <div className="rounded-xl bg-purple-50 p-3 text-purple-600">
                <ImagePlus size={22} />
              </div>

              <div>
                <h2 className="text-lg font-bold text-tiffin-secondary">
                  Food Image
                </h2>

                <p className="text-sm text-gray-500">
                  Upload a clear photo of your homemade dish.
                </p>
              </div>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleImageChange}
              className="hidden"
            />

            {imagePreview ? (
              <div className="relative max-w-md overflow-hidden rounded-2xl border border-gray-200">

                <img
                  src={imagePreview}
                  alt="Food preview"
                  className="h-64 w-full object-cover"
                />

                <button
                  type="button"
                  onClick={removeImage}
                  className="absolute right-3 top-3 rounded-full bg-white p-2 text-red-500 shadow hover:bg-red-50"
                >
                  <X size={18} />
                </button>

                <div className="p-3 text-sm text-gray-500">
                  {image.name}
                </div>

              </div>
            ) : (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex w-full flex-col items-center justify-center rounded-2xl border-2 border-dashed border-gray-200 bg-gray-50 px-5 py-12 text-center transition hover:border-tiffin-primary hover:bg-tiffin-pink/10"
              >
                <UploadCloud
                  size={35}
                  className="mb-3 text-tiffin-primary"
                />

                <span className="font-bold text-tiffin-secondary">
                  Click to upload food image
                </span>

                <span className="mt-2 text-xs text-gray-400">
                  JPG, PNG or WEBP · Maximum 5 MB
                </span>
              </button>
            )}

          </section>

          {/* SUBMISSION BUTTONS */}
          <div className="flex flex-col-reverse gap-3 pb-8 sm:flex-row sm:justify-end">

            <Link
              to="/provider/food-items"
              className="rounded-xl border border-gray-200 bg-white px-7 py-3 text-center text-sm font-bold text-gray-600 hover:bg-gray-50"
            >
              Cancel
            </Link>

            <button
              type="submit"
              disabled={submitting || loadingCategories}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-tiffin-primary px-8 py-3 text-sm font-bold text-white shadow-lg shadow-tiffin-primary/20 transition hover:bg-tiffin-secondary disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <LoaderCircle
                    size={18}
                    className="animate-spin"
                  />
                  Submitting...
                </>
              ) : (
                "Submit Food Item"
              )}
            </button>

          </div>

        </form>
      </div>
    </div>
  );
};

export default AddFoodItemPage;