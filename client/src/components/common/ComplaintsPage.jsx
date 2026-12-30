import { useEffect, useState } from "react";
import api from "../../services/api";

const categories = [
  { value: "food_quality", label: "Food Quality" },
  { value: "delivery", label: "Delivery Issue" },
  { value: "payment", label: "Payment Issue" },
  { value: "provider", label: "Provider Issue" },
  { value: "order", label: "Order Issue" },
  { value: "subscription", label: "Subscription Issue" },
  { value: "other", label: "Other" },
];

const getStatusStyle = (status) => {
  const styles = {
    open: "bg-yellow-100 text-yellow-800",
    in_review: "bg-blue-100 text-blue-800",
    resolved: "bg-green-100 text-green-800",
    rejected: "bg-red-100 text-red-800",
  };

  return styles[status] || "bg-gray-100 text-gray-700";
};

const ComplaintsPage = () => {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    subject: "",
    category: "other",
    order: "",
    description: "",
  });

  const fetchComplaints = async () => {
    try {
      setLoading(true);
      const response = await api.get("/complaints/my-complaints");

      const data = response.data?.data;

      setComplaints(
        Array.isArray(data) ? data : data?.complaints || []
      );
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load complaints."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComplaints();
  }, []);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setMessage("");

    if (form.subject.trim().length < 5) {
      setError("Subject must contain at least 5 characters.");
      return;
    }

    if (form.description.trim().length < 10) {
      setError("Description must contain at least 10 characters.");
      return;
    }

    try {
      setSubmitting(true);

      const complaintData = {
        subject: form.subject.trim(),
        category: form.category,
        description: form.description.trim(),
      };

      if (form.order.trim()) {
        complaintData.order = form.order.trim();
      }

      await api.post("/complaints", complaintData);

      setMessage("Your complaint has been submitted successfully.");

      setForm({
        subject: "",
        category: "other",
        order: "",
        description: "",
      });

      await fetchComplaints();
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to submit complaint."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-10">
      <div className="mx-auto max-w-5xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-800">
            Help & Complaints
          </h1>
          <p className="mt-2 text-gray-600">
            Submit an issue and track updates from the Apna Tiffin team.
          </p>
        </div>

        {/* Complaint Form */}
        <div className="mb-10 rounded-xl bg-white p-6 shadow-sm">
          <h2 className="mb-6 text-xl font-semibold text-gray-800">
            Submit a Complaint
          </h2>

          {error && (
            <div className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
              {error}
            </div>
          )}

          {message && (
            <div className="mb-4 rounded-lg bg-green-50 p-3 text-sm text-green-700">
              {message}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Complaint Subject
              </label>
              <input
                type="text"
                name="subject"
                value={form.subject}
                onChange={handleChange}
                placeholder="Enter complaint subject"
                maxLength={150}
                required
                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-orange-500"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Complaint Category
              </label>
              <select
                name="category"
                value={form.category}
                onChange={handleChange}
                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-orange-500"
              >
                {categories.map((category) => (
                  <option key={category.value} value={category.value}>
                    {category.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Order ID (Optional)
              </label>
              <input
                type="text"
                name="order"
                value={form.order}
                onChange={handleChange}
                placeholder="Enter MongoDB Order ID if applicable"
                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-orange-500"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Complaint Description
              </label>
              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                placeholder="Explain your issue in detail..."
                rows={5}
                maxLength={3000}
                required
                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-orange-500"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="rounded-lg bg-orange-600 px-6 py-3 font-semibold text-white transition hover:bg-orange-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? "Submitting..." : "Submit Complaint"}
            </button>
          </form>
        </div>

        {/* Complaint History */}
        <div className="rounded-xl bg-white p-6 shadow-sm">
          <h2 className="mb-6 text-xl font-semibold text-gray-800">
            My Complaints
          </h2>

          {loading ? (
            <p className="py-6 text-center text-gray-500">
              Loading complaints...
            </p>
          ) : complaints.length === 0 ? (
            <div className="py-8 text-center text-gray-500">
              <p className="text-lg font-medium">No complaints found.</p>
              <p className="mt-1 text-sm">
                Your submitted complaints will appear here.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {complaints.map((complaint) => (
                <div
                  key={complaint._id}
                  className="rounded-lg border border-gray-200 p-5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h3 className="font-semibold text-gray-800">
                        {complaint.subject}
                      </h3>

                      <p className="mt-1 text-sm text-gray-500">
                        Category:{" "}
                        {categories.find(
                          (item) => item.value === complaint.category
                        )?.label || complaint.category}
                      </p>
                    </div>

                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(
                        complaint.status
                      )}`}
                    >
                      {(complaint.status || "open")
                        .replace("_", " ")
                        .toUpperCase()}
                    </span>
                  </div>

                  <p className="mt-3 whitespace-pre-wrap text-sm text-gray-600">
                    {complaint.description}
                  </p>

                  {complaint.order && (
                    <p className="mt-3 text-sm text-gray-500">
                      Order:{" "}
                      {complaint.order.orderNumber ||
                        complaint.order._id ||
                        complaint.order}
                    </p>
                  )}

                  {complaint.adminRemarks && (
                    <div className="mt-4 rounded-lg bg-gray-50 p-3">
                      <p className="text-xs font-semibold text-gray-700">
                        Admin Response
                      </p>
                      <p className="mt-1 text-sm text-gray-600">
                        {complaint.adminRemarks}
                      </p>
                    </div>
                  )}

                  <p className="mt-3 text-xs text-gray-400">
                    Submitted:{" "}
                    {complaint.createdAt
                      ? new Date(complaint.createdAt).toLocaleString()
                      : "Date unavailable"}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ComplaintsPage;