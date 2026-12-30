import { useEffect, useState } from "react";
import {
  Search,
  Eye,
  RefreshCw,
  X,
  MessageSquare,
  User,
  AlertCircle,
} from "lucide-react";
import api from "../../services/api";

const statusColors = {
  open: "bg-red-100 text-red-700",
  in_review: "bg-yellow-100 text-yellow-700",
  resolved: "bg-green-100 text-green-700",
  rejected: "bg-gray-200 text-gray-700",
};

const priorityColors = {
  low: "bg-blue-100 text-blue-700",
  medium: "bg-orange-100 text-orange-700",
  high: "bg-red-100 text-red-700",
};

const AdminComplaintsPage = () => {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [priority, setPriority] = useState("");

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalComplaints, setTotalComplaints] = useState(0);

  const [selectedComplaint, setSelectedComplaint] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const fetchComplaints = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/admin/complaints", {
        params: {
          search,
          status,
          priority,
          page,
          limit: 20,
        },
      });

      const data = response.data.data;

      setComplaints(data.complaints || []);
      setTotalComplaints(data.totalComplaints || 0);
      setTotalPages(data.totalPages || 1);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to load complaints."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComplaints();
  }, [search, status, priority, page]);

  const openDetails = async (id) => {
    try {
      setDetailsLoading(true);
      setSelectedComplaint(null);

      const response = await api.get(`/admin/complaints/${id}`);

      setSelectedComplaint({
        ...response.data.data,
      });
    } catch (err) {
      alert(
        err.response?.data?.message ||
          "Failed to load complaint details."
      );
    } finally {
      setDetailsLoading(false);
    }
  };

  const updateComplaint = async () => {
    if (!selectedComplaint) return;

    try {
      setSaving(true);

      await api.patch(
        `/admin/complaints/${selectedComplaint._id}`,
        {
          status: selectedComplaint.status,
          priority: selectedComplaint.priority,
          adminRemarks: selectedComplaint.adminRemarks || "",
        }
      );

      alert("Complaint updated successfully.");

      setSelectedComplaint(null);
      fetchComplaints();
    } catch (err) {
      alert(
        err.response?.data?.message ||
          "Failed to update complaint."
      );
    } finally {
      setSaving(false);
    }
  };

  const clearFilters = () => {
    setSearch("");
    setStatus("");
    setPriority("");
    setPage(1);
  };

  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleString("en-IN");
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      {/* Header */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">
            Complaints Management
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Review and manage customer complaints.
          </p>
        </div>

        <button
          onClick={fetchComplaints}
          className="flex items-center gap-2 rounded-lg border bg-white px-4 py-2 text-sm font-medium hover:bg-gray-50"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {/* Total Complaints */}
      <div className="mb-6 rounded-xl border bg-white p-5">
        <div className="flex items-center gap-3">
          <div className="rounded-lg bg-orange-100 p-3 text-orange-600">
            <MessageSquare size={22} />
          </div>

          <div>
            <p className="text-sm text-gray-500">
              Total Complaints
            </p>

            <p className="text-2xl font-bold text-gray-800">
              {totalComplaints}
            </p>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="mb-6 grid grid-cols-1 gap-3 rounded-xl border bg-white p-4 md:grid-cols-4">
        <div className="relative">
          <Search
            size={18}
            className="absolute left-3 top-3 text-gray-400"
          />

          <input
            type="text"
            placeholder="Search complaints..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="w-full rounded-lg border py-2.5 pl-10 pr-3 text-sm outline-none focus:border-orange-400"
          />
        </div>

        <select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
          className="rounded-lg border px-3 py-2.5 text-sm"
        >
          <option value="">All Statuses</option>
          <option value="open">Open</option>
          <option value="in_review">In Review</option>
          <option value="resolved">Resolved</option>
          <option value="rejected">Rejected</option>
        </select>

        <select
          value={priority}
          onChange={(e) => {
            setPriority(e.target.value);
            setPage(1);
          }}
          className="rounded-lg border px-3 py-2.5 text-sm"
        >
          <option value="">All Priorities</option>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </select>

        <button
          onClick={clearFilters}
          className="rounded-lg border px-3 py-2.5 text-sm font-medium text-gray-600 hover:bg-gray-50"
        >
          Clear Filters
        </button>
      </div>

      {error && (
        <div className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">
          {error}
        </div>
      )}

      {/* Complaints Table */}
      <div className="overflow-hidden rounded-xl border bg-white">
        {loading ? (
          <div className="p-10 text-center text-gray-500">
            Loading complaints...
          </div>
        ) : complaints.length === 0 ? (
          <div className="p-10 text-center text-gray-500">
            No complaints found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-212.5 text-left text-sm">
              <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                <tr>
                  <th className="px-5 py-4">Submitted By</th>
                  <th className="px-5 py-4">Subject</th>
                  <th className="px-5 py-4">Category</th>
                  <th className="px-5 py-4">Priority</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4">Date</th>
                  <th className="px-5 py-4">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y">
                {complaints.map((complaint) => (
                  <tr
                    key={complaint._id}
                    className="hover:bg-gray-50"
                  >
                    <td className="px-5 py-4">
                      <p className="font-semibold text-gray-800">
                        {complaint.submittedBy?.name ||  complaint.provider?.name ||  complaint.customer?.name ||  "Unknown"}
                      </p>

                      <p className="text-xs text-gray-500">
                        {complaint.submittedBy?.email ||
                          complaint.provider?.email ||
                          complaint.customer?.email || ""}
                      </p>
                    </td>

                    <td className="max-w-55 px-5 py-4">
                      <p className="truncate font-medium text-gray-800">
                        {complaint.subject}
                      </p>

                      <p className="text-xs text-gray-500">
                        {complaint.order?.orderNumber || ""}
                      </p>
                    </td>

                    <td className="px-5 py-4 capitalize">
                      {complaint.category?.replaceAll("_", " ")}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          priorityColors[complaint.priority]
                        }`}
                      >
                        {complaint.priority}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          statusColors[complaint.status]
                        }`}
                      >
                        {complaint.status?.replaceAll("_", " ")}
                      </span>
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 text-gray-500">
                      {formatDate(complaint.createdAt)}
                    </td>

                    <td className="px-5 py-4">
                      <button
                        onClick={() => openDetails(complaint._id)}
                        className="flex items-center gap-1 rounded-lg bg-orange-50 px-3 py-2 text-xs font-semibold text-orange-600 hover:bg-orange-100"
                      >
                        <Eye size={15} />
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {!loading && complaints.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-3 border-t px-5 py-4">
            <p className="text-sm text-gray-500">
              Page {page} of {totalPages}
            </p>

            <div className="flex gap-2">
              <button
                disabled={page <= 1}
                onClick={() => setPage((prev) => prev - 1)}
                className="rounded-lg border px-4 py-2 text-sm disabled:opacity-40"
              >
                Previous
              </button>

              <button
                disabled={page >= totalPages}
                onClick={() => setPage((prev) => prev + 1)}
                className="rounded-lg border px-4 py-2 text-sm disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Details Modal */}
      {(selectedComplaint || detailsLoading) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white shadow-xl">
            {detailsLoading ? (
              <div className="p-12 text-center text-gray-500">
                Loading complaint details...
              </div>
            ) : (
              selectedComplaint && (
                <>
                  <div className="sticky top-0 flex items-center justify-between border-b bg-white px-5 py-4">
                    <div>
                      <h2 className="text-lg font-bold text-gray-800">
                        Complaint Details
                      </h2>

                      <p className="text-xs text-gray-500">
                        ID: {selectedComplaint._id}
                      </p>
                    </div>

                    <button
                      onClick={() => setSelectedComplaint(null)}
                      className="rounded-lg p-2 hover:bg-gray-100"
                    >
                      <X size={20} />
                    </button>
                  </div>

                  <div className="space-y-5 p-5">
                    {/* Customer */}
                    <div className="rounded-lg bg-gray-50 p-4">
                      <div className="mb-2 flex items-center gap-2 text-gray-500">
                        <User size={17} />
                        <span className="text-sm font-semibold">
                          Customer Information
                        </span>
                      </div>

                      <p className="font-semibold">
                        {selectedComplaint.customer?.name || "—"}
                      </p>

                      <p className="text-sm text-gray-500">
                        {selectedComplaint.customer?.email || "—"}
                      </p>

                      <p className="text-sm text-gray-500">
                        {selectedComplaint.customer?.phone || "—"}
                      </p>
                    </div>

                    {/* Complaint Information */}
                    <div>
                      <h3 className="mb-2 font-bold text-gray-800">
                        Complaint Information
                      </h3>

                      <div className="space-y-2 rounded-lg border p-4 text-sm">
                        <p>
                          <strong>Subject:</strong>{" "}
                          {selectedComplaint.subject}
                        </p>

                        <p className="capitalize">
                          <strong>Category:</strong>{" "}
                          {selectedComplaint.category?.replaceAll("_", " ")}
                        </p>

                        <p>
                          <strong>Order:</strong>{" "}
                          {selectedComplaint.order?.orderNumber || "N/A"}
                        </p>

                        <p>
                          <strong>Submitted:</strong>{" "}
                          {formatDate(selectedComplaint.createdAt)}
                        </p>

                        <div className="border-t pt-3">
                          <p className="mb-1 font-semibold">
                            Description
                          </p>

                          <p className="whitespace-pre-wrap text-gray-600">
                            {selectedComplaint.description}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Admin Controls */}
                    <div>
                      <h3 className="mb-3 flex items-center gap-2 font-bold text-gray-800">
                        <AlertCircle size={18} />
                        Admin Actions
                      </h3>

                      <div className="space-y-4 rounded-lg border p-4">
                        <div>
                          <label className="mb-1 block text-sm font-medium">
                            Complaint Status
                          </label>

                          <select
                            value={selectedComplaint.status}
                            onChange={(e) =>
                              setSelectedComplaint({
                                ...selectedComplaint,
                                status: e.target.value,
                              })
                            }
                            className="w-full rounded-lg border px-3 py-2 text-sm"
                          >
                            <option value="open">Open</option>
                            <option value="in_review">In Review</option>
                            <option value="resolved">Resolved</option>
                            <option value="rejected">Rejected</option>
                          </select>
                        </div>

                        <div>
                          <label className="mb-1 block text-sm font-medium">
                            Priority
                          </label>

                          <select
                            value={selectedComplaint.priority}
                            onChange={(e) =>
                              setSelectedComplaint({
                                ...selectedComplaint,
                                priority: e.target.value,
                              })
                            }
                            className="w-full rounded-lg border px-3 py-2 text-sm"
                          >
                            <option value="low">Low</option>
                            <option value="medium">Medium</option>
                            <option value="high">High</option>
                          </select>
                        </div>

                        <div>
                          <label className="mb-1 block text-sm font-medium">
                            Admin Remarks
                          </label>

                          <textarea
                            rows="4"
                            maxLength={2000}
                            value={selectedComplaint.adminRemarks || ""}
                            onChange={(e) =>
                              setSelectedComplaint({
                                ...selectedComplaint,
                                adminRemarks: e.target.value,
                              })
                            }
                            placeholder="Write your remarks here..."
                            className="w-full rounded-lg border p-3 text-sm outline-none focus:border-orange-400"
                          />
                        </div>

                        <button
                          onClick={updateComplaint}
                          disabled={saving}
                          className="w-full rounded-lg bg-orange-500 px-4 py-3 text-sm font-semibold text-white hover:bg-orange-600 disabled:opacity-50"
                        >
                          {saving
                            ? "Saving..."
                            : "Save Complaint Updates"}
                        </button>
                      </div>
                    </div>
                  </div>
                </>
              )
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminComplaintsPage;