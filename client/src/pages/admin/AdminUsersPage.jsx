import { useEffect, useState } from "react";
import api from "../../services/api";
import {
  Users,
  Search,
  RefreshCw,
  UserRound,
  Store,
  ShieldCheck,
  Ban,
  CheckCircle,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
} from "lucide-react";

const AdminUsersPage = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

  const [search, setSearch] = useState("");
  const [role, setRole] = useState("");
  const [status, setStatus] = useState("");

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalUsers, setTotalUsers] = useState(0);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/admin/users", {
        params: {
          search,
          role,
          status,
          page,
          limit: 20,
        },
      });

      const data = response.data.data;

      setUsers(data.users || []);
      setTotalUsers(data.totalUsers || 0);
      setTotalPages(data.totalPages || 1);
    } catch (err) {
      console.error("Users loading error:", err);

      setError(
        err.response?.data?.message || "Failed to load users."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(fetchUsers, 400);
    return () => clearTimeout(timer);
  }, [search, role, status, page]);

  const updateStatus = async (user) => {
    const newStatus =
      user.accountStatus === "suspended" ? "active" : "suspended";

    const confirmed = window.confirm(
      `Are you sure you want to ${
        newStatus === "suspended" ? "suspend" : "activate"
      } ${user.name}?`
    );

    if (!confirmed) return;

    try {
      setUpdatingId(user._id);

      await api.patch(`/admin/users/${user._id}/status`, {
        accountStatus: newStatus,
      });

      await fetchUsers();
    } catch (err) {
      alert(
        err.response?.data?.message || "Failed to update account."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const getRoleIcon = (userRole) => {
    if (userRole === "provider") return Store;
    if (userRole === "admin") return ShieldCheck;
    return UserRound;
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4 sm:p-6 lg:p-8">

      {/* Header */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 sm:text-3xl">
            User Management
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Manage APNA-TIFFIN customers and providers.
          </p>
        </div>

        <button
          onClick={fetchUsers}
          className="flex items-center gap-2 rounded-lg border bg-white px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-100"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {/* Total Users */}
      <div className="mb-6 rounded-xl border bg-white p-5 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="rounded-xl bg-blue-100 p-3 text-blue-600">
            <Users size={26} />
          </div>

          <div>
            <p className="text-sm text-gray-500">Total Matching Users</p>
            <h2 className="text-2xl font-bold text-gray-800">
              {totalUsers}
            </h2>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="mb-6 grid grid-cols-1 gap-4 rounded-xl border bg-white p-4 shadow-sm md:grid-cols-3">

        <div className="flex items-center gap-2 rounded-lg border px-3">
          <Search size={18} className="text-gray-400" />

          <input
            type="text"
            placeholder="Search name, email, phone..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="w-full py-3 text-sm outline-none"
          />
        </div>

        <select
          value={role}
          onChange={(e) => {
            setRole(e.target.value);
            setPage(1);
          }}
          className="rounded-lg border px-3 py-3 text-sm outline-none"
        >
          <option value="">All Roles</option>
          <option value="customer">Customers</option>
          <option value="provider">Providers</option>
          <option value="admin">Admins</option>
        </select>

        <select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
          className="rounded-lg border px-3 py-3 text-sm outline-none"
        >
          <option value="">All Account Statuses</option>
          <option value="active">Active</option>
          <option value="suspended">Suspended</option>
        </select>
      </div>

      {/* Error */}
      {error && (
        <div className="mb-5 flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={19} />
          {error}
        </div>
      )}

      {/* Users Table */}
      <div className="overflow-hidden rounded-xl border bg-white shadow-sm">

        <div className="border-b p-5">
          <h2 className="font-bold text-gray-800">
            Registered Users
          </h2>
        </div>

        {loading ? (
          <div className="flex justify-center py-16">
            <RefreshCw
              className="animate-spin text-orange-500"
              size={30}
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-212.5 text-left text-sm">

              <thead className="bg-gray-50 text-gray-500">
                <tr>
                  <th className="px-5 py-4">User</th>
                  <th className="px-5 py-4">Contact</th>
                  <th className="px-5 py-4">Role</th>
                  <th className="px-5 py-4">Joined</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4 text-center">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y">
                {users.length > 0 ? (
                  users.map((user) => {
                    const RoleIcon = getRoleIcon(user.role);

                    return (
                      <tr key={user._id} className="hover:bg-gray-50">

                        <td className="px-5 py-4">
                          <div className="font-semibold text-gray-800">
                            {user.name || "Unnamed User"}
                          </div>
                          {user.businessName && (
                            <div className="mt-1 text-xs text-gray-500">
                              {user.businessName}
                            </div>
                          )}
                        </td>

                        <td className="px-5 py-4">
                          <div>{user.email || "No email"}</div>
                          <div className="mt-1 text-xs text-gray-500">
                            {user.phone || "No phone"}
                          </div>
                        </td>

                        <td className="px-5 py-4">
                          <span className="inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1 text-xs font-medium capitalize text-blue-700">
                            <RoleIcon size={14} />
                            {user.role}
                          </span>
                        </td>

                        <td className="px-5 py-4 text-gray-500">
                          {formatDate(user.createdAt)}
                        </td>

                        <td className="px-5 py-4">
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-medium ${
                              user.accountStatus === "suspended"
                                ? "bg-red-100 text-red-700"
                                : "bg-green-100 text-green-700"
                            }`}
                          >
                            {user.accountStatus || "active"}
                          </span>
                        </td>

                        <td className="px-5 py-4 text-center">
                          {user.role === "admin" ? (
                            <span className="text-xs text-gray-400">
                              Protected
                            </span>
                          ) : (
                            <button
                              onClick={() => updateStatus(user)}
                              disabled={updatingId === user._id}
                              className={`inline-flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium disabled:opacity-50 ${
                                user.accountStatus === "suspended"
                                  ? "bg-green-50 text-green-700 hover:bg-green-100"
                                  : "bg-red-50 text-red-700 hover:bg-red-100"
                              }`}
                            >
                              {updatingId === user._id ? (
                                <RefreshCw size={14} className="animate-spin" />
                              ) : user.accountStatus === "suspended" ? (
                                <CheckCircle size={14} />
                              ) : (
                                <Ban size={14} />
                              )}

                              {user.accountStatus === "suspended"
                                ? "Activate"
                                : "Suspend"}
                            </button>
                          )}
                        </td>

                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td
                      colSpan="6"
                      className="py-12 text-center text-gray-500"
                    >
                      No users found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t p-4">
          <p className="text-sm text-gray-500">
            Page {page} of {totalPages}
          </p>

          <div className="flex gap-2">
            <button
              disabled={page <= 1 || loading}
              onClick={() => setPage((prev) => prev - 1)}
              className="rounded-lg border p-2 disabled:opacity-40"
            >
              <ChevronLeft size={18} />
            </button>

            <button
              disabled={page >= totalPages || loading}
              onClick={() => setPage((prev) => prev + 1)}
              className="rounded-lg border p-2 disabled:opacity-40"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};

export default AdminUsersPage;