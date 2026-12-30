import { useEffect, useState } from "react";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  Utensils,
  LoaderCircle,
  Tags,
  CheckCircle,
  XCircle,
  RefreshCw,
} from "lucide-react";
import api from "../../services/api";

const initialForm = {
  name: "",
  description: "",
  image: "",
};

const AdminCategoryManagementPage = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchCategories = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/admin/categories", {
        params: {
          search,
          page: 1,
          limit: 100,
        },
      });

      setCategories(response.data.data || []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load food categories."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(fetchCategories, 300);
    return () => clearTimeout(timer);
  }, [search]);

  const openAddModal = () => {
    setEditingCategory(null);
    setForm(initialForm);
    setError("");
    setModalOpen(true);
  };

  const openEditModal = (category) => {
    setEditingCategory(category);
    setForm({
      name: category.name || "",
      description: category.description || "",
      image: category.image || "",
    });
    setError("");
    setModalOpen(true);
  };

  const closeModal = () => {
    if (saving) return;
    setModalOpen(false);
    setEditingCategory(null);
    setForm(initialForm);
    setError("");
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (form.name.trim().length < 2) {
      setError("Category name must contain at least 2 characters.");
      return;
    }

    try {
      setSaving(true);
      setError("");

      const payload = {
        name: form.name.trim(),
        description: form.description.trim(),
        image: form.image.trim(),
      };

      if (editingCategory) {
        await api.patch(
          `/admin/categories/${editingCategory._id}`,
          payload
        );
        setSuccess("Category updated successfully.");
      } else {
        await api.post("/admin/categories", payload);
        setSuccess("New category created successfully.");
      }

      setModalOpen(false);
      setEditingCategory(null);
      setForm(initialForm);
      await fetchCategories();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to save category."
      );
    } finally {
      setSaving(false);
    }
  };

  const toggleCategoryStatus = async (category) => {
    try {
      setError("");
      setSuccess("");

      await api.patch(`/admin/categories/${category._id}`, {
        isActive: !category.isActive,
      });

      setSuccess(
        category.isActive
          ? "Category deactivated successfully."
          : "Category activated successfully."
      );

      await fetchCategories();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to update category status."
      );
    }
  };

  const deleteCategory = async (category) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${category.name}"?`
    );

    if (!confirmed) return;

    try {
      setError("");
      setSuccess("");

      await api.delete(`/admin/categories/${category._id}`);

      setSuccess("Category deleted successfully.");
      await fetchCategories();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to delete category."
      );
    }
  };

  const activeCount = categories.filter(
    (category) => category.isActive
  ).length;

  const inactiveCount = categories.length - activeCount;

  return (
    <div className="min-h-screen px-4 py-6 sm:px-6 lg:px-9">
      {/* Header */}
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="mb-2 text-sm font-semibold text-tiffin-primary">
            ADMINISTRATION / FOOD MANAGEMENT
          </p>

          <h1 className="text-2xl font-bold text-tiffin-secondary sm:text-3xl">
            Food Categories
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Organize the food categories available across Apna Tiffin.
          </p>
        </div>

        <button
          onClick={openAddModal}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-tiffin-primary px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-pink-100 transition hover:bg-tiffin-secondary"
        >
          <Plus size={18} />
          Add Category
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

      {error && !modalOpen && (
        <div className="mb-5 flex items-center justify-between rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <span>{error}</span>
          <button onClick={() => setError("")}>
            <X size={17} />
          </button>
        </div>
      )}

      {/* Statistics */}
      <div className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-pink-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Total Categories</p>
              <h2 className="mt-2 text-3xl font-bold text-tiffin-secondary">
                {categories.length}
              </h2>
            </div>
            <div className="rounded-xl bg-pink-50 p-3 text-tiffin-primary">
              <Tags size={24} />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-green-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Active Categories</p>
              <h2 className="mt-2 text-3xl font-bold text-green-600">
                {activeCount}
              </h2>
            </div>
            <div className="rounded-xl bg-green-50 p-3 text-green-600">
              <CheckCircle size={24} />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-orange-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Inactive Categories</p>
              <h2 className="mt-2 text-3xl font-bold text-orange-500">
                {inactiveCount}
              </h2>
            </div>
            <div className="rounded-xl bg-orange-50 p-3 text-orange-500">
              <XCircle size={24} />
            </div>
          </div>
        </div>
      </div>

      {/* Category list */}
      <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="flex flex-col gap-4 border-b border-gray-100 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-bold text-tiffin-secondary">
              All Categories
            </h2>
            <p className="mt-1 text-xs text-gray-500">
              Manage the categories shown to customers and providers.
            </p>
          </div>

          <div className="flex gap-2">
            <div className="relative w-full sm:w-72">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search categories..."
                className="w-full rounded-xl border border-gray-200 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-tiffin-primary focus:ring-2 focus:ring-pink-100"
              />
            </div>

            <button
              onClick={fetchCategories}
              className="rounded-xl border border-gray-200 p-2.5 text-gray-500 transition hover:bg-gray-50"
              title="Refresh categories"
            >
              <RefreshCw size={18} />
            </button>
          </div>
        </div>

        {loading ? (
          <div className="flex min-h-64 items-center justify-center">
            <LoaderCircle
              size={30}
              className="animate-spin text-tiffin-primary"
            />
          </div>
        ) : categories.length === 0 ? (
          <div className="flex min-h-64 flex-col items-center justify-center px-5 text-center">
            <div className="mb-4 rounded-full bg-pink-50 p-5 text-tiffin-primary">
              <Utensils size={30} />
            </div>
            <h3 className="font-bold text-tiffin-secondary">
              No categories found
            </h3>
            <p className="mt-2 text-sm text-gray-500">
              Add your first food category to get started.
            </p>
            <button
              onClick={openAddModal}
              className="mt-5 rounded-xl bg-tiffin-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-tiffin-secondary"
            >
              Add Category
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-162.5 text-left">
              <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
                <tr>
                  <th className="px-5 py-4 font-semibold">Category</th>
                  <th className="px-5 py-4 font-semibold">Slug</th>
                  <th className="px-5 py-4 font-semibold">Status</th>
                  <th className="px-5 py-4 font-semibold">Created</th>
                  <th className="px-5 py-4 text-right font-semibold">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {categories.map((category) => (
                  <tr
                    key={category._id}
                    className="transition hover:bg-pink-50/30"
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-pink-50 text-tiffin-primary">
                          {category.image ? (
                            <img
                              src={category.image}
                              alt={category.name}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <Utensils size={20} />
                          )}
                        </div>

                        <div>
                          <p className="font-semibold text-tiffin-secondary">
                            {category.name}
                          </p>
                          <p className="mt-1 max-w-xs truncate text-xs text-gray-500">
                            {category.description || "No description"}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-5 py-4 text-sm text-gray-500">
                      {category.slug}
                    </td>

                    <td className="px-5 py-4">
                      <button
                        onClick={() => toggleCategoryStatus(category)}
                        className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                          category.isActive
                            ? "bg-green-50 text-green-700"
                            : "bg-gray-100 text-gray-600"
                        }`}
                      >
                        {category.isActive ? "Active" : "Inactive"}
                      </button>
                    </td>

                    <td className="px-5 py-4 text-sm text-gray-500">
                      {category.createdAt
                        ? new Date(category.createdAt).toLocaleDateString()
                        : "—"}
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => openEditModal(category)}
                          className="rounded-lg bg-blue-50 p-2 text-blue-600 transition hover:bg-blue-100"
                          title="Edit category"
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          onClick={() => deleteCategory(category)}
                          className="rounded-lg bg-red-50 p-2 text-red-600 transition hover:bg-red-100"
                          title="Delete category"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add/Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4">
          <div className="my-auto w-full max-w-lg rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-gray-100 px-6 py-5">
              <div>
                <h2 className="text-xl font-bold text-tiffin-secondary">
                  {editingCategory ? "Edit Category" : "Add New Category"}
                </h2>
                <p className="mt-1 text-xs text-gray-500">
                  Enter the food category details below.
                </p>
              </div>

              <button
                onClick={closeModal}
                className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-700"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5 p-6">
              {error && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                  {error}
                </div>
              )}

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Category Name *
                </label>
                <input
                  type="text"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="e.g. Punjabi Food"
                  maxLength={50}
                  required
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-tiffin-primary focus:ring-2 focus:ring-pink-100"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Description
                </label>
                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  placeholder="Describe this food category..."
                  rows={3}
                  maxLength={300}
                  className="w-full resize-none rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-tiffin-primary focus:ring-2 focus:ring-pink-100"
                />
                <p className="mt-1 text-right text-xs text-gray-400">
                  {form.description.length}/300
                </p>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Image URL (Optional)
                </label>
                <input
                  type="url"
                  name="image"
                  value={form.image}
                  onChange={handleChange}
                  placeholder="https://example.com/category.jpg"
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-tiffin-primary focus:ring-2 focus:ring-pink-100"
                />
                <p className="mt-1 text-xs text-gray-400">
                  You can add a category image URL. Image uploading can be
                  added separately.
                </p>
              </div>

              <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={saving}
                  className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-600 hover:bg-gray-50 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-tiffin-primary px-6 py-3 text-sm font-semibold text-white hover:bg-tiffin-secondary disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving && (
                    <LoaderCircle size={17} className="animate-spin" />
                  )}
                  {saving
                    ? "Saving..."
                    : editingCategory
                      ? "Save Changes"
                      : "Create Category"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminCategoryManagementPage;