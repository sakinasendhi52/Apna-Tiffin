import { useEffect, useState } from "react";
import {
  CheckCircle,
  XCircle,
  Search,
  User,
  Clock,
  LoaderCircle,
  RefreshCw,
  Eye,
  X,
  AlertCircle,
  FileText,
  Building2,
  MapPin,
  Phone,
  Mail,
  ExternalLink,
} from "lucide-react";

import api from "../../services/api";

const AdminVerificationsPage = () => {
  const [verifications, setVerifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState(null);

  const [search, setSearch] = useState("");
  const [selectedVerification, setSelectedVerification] = useState(null);

  const [rejectVerification, setRejectVerification] = useState(null);
  const [rejectReason, setRejectReason] = useState("");

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchPendingVerifications = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/admin/verifications/pending");

      const data = response.data.data;

      setVerifications(
        Array.isArray(data) ? data : data?.verifications || []
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load provider verifications."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPendingVerifications();
  }, []);

  const filteredVerifications = verifications.filter((item) => {
    const term = search.toLowerCase();

    return (
      item.provider?.name?.toLowerCase().includes(term) ||
      item.provider?.email?.toLowerCase().includes(term) ||
      item.provider?.phone?.toLowerCase().includes(term) ||
      item.providerProfile?.businessName?.toLowerCase().includes(term) ||
      item.providerProfile?.address?.city?.toLowerCase().includes(term)
    );
  });

  const handleApprove = async (verification) => {
    const confirmed = window.confirm(
      `Approve provider "${verification.providerProfile?.businessName || verification.provider?.name}"?`
    );

    if (!confirmed) return;

    try {
      setProcessingId(verification._id);
      setError("");
      setSuccess("");

      const response = await api.post(
        `/admin/verifications/${verification._id}/approve`
      );

      setSuccess(
        response.data.message ||
          "Provider verification approved successfully."
      );

      setSelectedVerification(null);

      await fetchPendingVerifications();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to approve provider verification."
      );
    } finally {
      setProcessingId(null);
    }
  };

  const handleReject = async (event) => {
    event.preventDefault();

    if (rejectReason.trim().length < 5) {
      setError("Rejection reason must contain at least 5 characters.");
      return;
    }

    try {
      setProcessingId(rejectVerification._id);
      setError("");
      setSuccess("");

      const response = await api.post(
        `/admin/verifications/${rejectVerification._id}/reject`,
        {
          reason: rejectReason.trim(),
        }
      );

      setSuccess(
        response.data.message ||
          "Provider verification rejected successfully."
      );

      setRejectVerification(null);
      setRejectReason("");
      setSelectedVerification(null);

      await fetchPendingVerifications();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to reject provider verification."
      );
    } finally {
      setProcessingId(null);
    }
  };

  const formatDate = (date) => {
    if (!date) return "Not available";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const documentLabels = {
    pan_card: "PAN Card",
    voter_id: "Voter ID",
    driving_license: "Driving License",
    passport: "Passport",
    fssai_license: "FSSAI License",
    business_address_proof: "Business Address Proof",
  };

  const openDocument = async (verificationId, documentId) => {
    try {
      setError("");

      const response = await api.get(
        `/admin/verifications/${verificationId}/documents/${documentId}`,
        {
          responseType: "blob",
        }
      );

      const blobUrl = window.URL.createObjectURL(response.data);
      const newWindow = window.open(blobUrl, "_blank");

      if (!newWindow) {
        const link = document.createElement("a");
        link.href = blobUrl;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.click();
      }

      setTimeout(() => {
        window.URL.revokeObjectURL(blobUrl);
      }, 60000);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to open verification document."
      );
    }
  };

  return (
    <div className="min-h-screen px-4 py-6 sm:px-6 lg:px-9">
      {/* Header */}
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="mb-2 text-sm font-semibold text-tiffin-primary">
            ADMINISTRATION / PROVIDER MANAGEMENT
          </p>

          <h1 className="text-2xl font-bold text-tiffin-secondary sm:text-3xl">
            Provider Verifications
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Review provider documents and approve or reject applications.
          </p>
        </div>

        <button
          onClick={fetchPendingVerifications}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-5 py-3 text-sm font-semibold text-tiffin-secondary shadow-sm transition hover:bg-gray-50 disabled:opacity-50"
        >
          <RefreshCw
            size={17}
            className={loading ? "animate-spin" : ""}
          />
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
              <p className="text-sm text-gray-500">
                Pending Applications
              </p>

              <h2 className="mt-2 text-3xl font-bold text-orange-500">
                {verifications.length}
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
              <p className="text-sm text-gray-500">
                Matching Applications
              </p>

              <h2 className="mt-2 text-3xl font-bold text-green-600">
                {filteredVerifications.length}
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
            placeholder="Search provider, business, email or city..."
            className="w-full rounded-xl border border-gray-200 py-3 pl-10 pr-4 text-sm outline-none focus:border-tiffin-primary focus:ring-2 focus:ring-pink-100"
          />
        </div>
      </div>

      {/* Verification Cards */}
      {loading ? (
        <div className="flex min-h-64 items-center justify-center">
          <LoaderCircle
            size={32}
            className="animate-spin text-tiffin-primary"
          />
        </div>
      ) : filteredVerifications.length === 0 ? (
        <div className="flex min-h-72 flex-col items-center justify-center rounded-2xl border border-gray-100 bg-white px-5 text-center shadow-sm">
          <div className="mb-4 rounded-full bg-green-50 p-5 text-green-600">
            <CheckCircle size={32} />
          </div>

          <h3 className="text-lg font-bold text-tiffin-secondary">
            {search
              ? "No matching applications"
              : "All caught up!"}
          </h3>

          <p className="mt-2 max-w-md text-sm text-gray-500">
            {search
              ? "Try searching with another provider or business name."
              : "There are currently no provider applications waiting for verification."}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
          {filteredVerifications.map((verification) => (
            <div
              key={verification._id}
              className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
            >
              <div className="mb-4 flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <div className="rounded-xl bg-pink-50 p-3 text-tiffin-primary">
                    <Building2 size={24} />
                  </div>

                  <div className="min-w-0">
                    <h3 className="truncate font-bold text-tiffin-secondary">
                      {verification.providerProfile?.businessName ||
                        "Unnamed Business"}
                    </h3>

                    <p className="text-xs text-gray-500">
                      {verification.provider?.name || "Unknown Provider"}
                    </p>
                  </div>
                </div>

                <span className="shrink-0 rounded-full bg-orange-100 px-3 py-1 text-xs font-semibold text-orange-700">
                  Pending
                </span>
              </div>

              <div className="mb-4 space-y-2 rounded-xl bg-gray-50 p-4">
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Mail size={15} />
                  {verification.provider?.email || "No email"}
                </div>

                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Phone size={15} />
                  {verification.provider?.phone || "No phone"}
                </div>

                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <MapPin size={15} />
                  {[
                    verification.providerProfile?.address?.city,
                    verification.providerProfile?.address?.state,
                  ]
                    .filter(Boolean)
                    .join(", ") || "Location not provided"}
                </div>

                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <FileText size={15} />
                  {verification.documents?.length || 0} Documents Submitted
                </div>

                <div className="flex items-center gap-2 text-sm text-gray-500">
                  <Clock size={15} />
                  Submitted: {formatDate(verification.submittedAt)}
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => setSelectedVerification(verification)}
                  className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-gray-200 px-3 py-2.5 text-xs font-semibold text-gray-600 hover:bg-gray-50"
                >
                  <Eye size={15} />
                  View Details
                </button>

                <button
                  onClick={() => handleApprove(verification)}
                  disabled={processingId === verification._id}
                  className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-green-600 px-3 py-2.5 text-xs font-semibold text-white hover:bg-green-700 disabled:opacity-50"
                >
                  {processingId === verification._id ? (
                    <LoaderCircle size={15} className="animate-spin" />
                  ) : (
                    <CheckCircle size={15} />
                  )}
                  Approve
                </button>

                <button
                  onClick={() => {
                    setRejectVerification(verification);
                    setRejectReason("");
                    setError("");
                  }}
                  disabled={processingId === verification._id}
                  className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-red-50 px-3 py-2.5 text-xs font-semibold text-red-600 hover:bg-red-100 disabled:opacity-50"
                >
                  <XCircle size={15} />
                  Reject
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Verification Details Modal */}
      {selectedVerification && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4">
          <div className="my-auto max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
            <div className="sticky top-0 flex items-center justify-between border-b bg-white px-6 py-4">
              <div>
                <h2 className="text-lg font-bold text-tiffin-secondary">
                  Provider Verification Details
                </h2>

                <p className="text-xs text-gray-500">
                  Application ID: {selectedVerification._id}
                </p>
              </div>

              <button
                onClick={() => setSelectedVerification(null)}
                className="rounded-lg p-2 text-gray-400 hover:bg-gray-100"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-6 p-6">
              {/* Provider Information */}
              <div>
                <h3 className="mb-3 font-bold text-tiffin-secondary">
                  Provider Information
                </h3>

                <div className="grid gap-4 rounded-xl bg-gray-50 p-4 sm:grid-cols-2">
                  <Detail
                    label="Provider Name"
                    value={selectedVerification.provider?.name}
                  />

                  <Detail
                    label="Email"
                    value={selectedVerification.provider?.email}
                  />

                  <Detail
                    label="Phone"
                    value={selectedVerification.provider?.phone}
                  />

                  <Detail
                    label="Business Name"
                    value={
                      selectedVerification.providerProfile?.businessName
                    }
                  />

                  <Detail
                    label="Experience"
                    value={
                      selectedVerification.providerProfile?.experience
                        ? `${selectedVerification.providerProfile.experience} years`
                        : "Not provided"
                    }
                  />

                  <Detail
                    label="Verification Submitted"
                    value={formatDate(selectedVerification.submittedAt)}
                  />
                </div>
              </div>

              {/* Business Description */}
              <div>
                <h3 className="mb-2 font-bold text-tiffin-secondary">
                  Business Description
                </h3>

                <p className="rounded-xl bg-gray-50 p-4 text-sm leading-relaxed text-gray-600">
                  {selectedVerification.providerProfile?.description ||
                    "No description provided."}
                </p>
              </div>

              {/* Food Specialties */}
              <div>
                <h3 className="mb-2 font-bold text-tiffin-secondary">
                  Food Specialties
                </h3>

                <div className="flex flex-wrap gap-2">
                  {selectedVerification.providerProfile?.foodSpecialties
                    ?.length ? (
                    selectedVerification.providerProfile.foodSpecialties.map(
                      (specialty, index) => (
                        <span
                          key={index}
                          className="rounded-full bg-pink-50 px-3 py-2 text-xs font-medium text-tiffin-primary"
                        >
                          {specialty}
                        </span>
                      )
                    )
                  ) : (
                    <p className="text-sm text-gray-500">
                      No specialties provided.
                    </p>
                  )}
                </div>
              </div>

              {/* Food Type */}
              <div>
                <h3 className="mb-2 font-bold text-tiffin-secondary">
                  Food Type
                </h3>

                <div className="flex flex-wrap gap-2">
                  {selectedVerification.providerProfile?.foodType?.length ? (
                    selectedVerification.providerProfile.foodType.map(
                      (type, index) => (
                        <span
                          key={index}
                          className="rounded-full bg-green-50 px-3 py-2 text-xs font-medium capitalize text-green-700"
                        >
                          {type.replaceAll("_", " ")}
                        </span>
                      )
                    )
                  ) : (
                    <p className="text-sm text-gray-500">
                      Not specified.
                    </p>
                  )}
                </div>
              </div>

              {/* Business Address */}
              <div>
                <h3 className="mb-2 font-bold text-tiffin-secondary">
                  Business Address
                </h3>

                <div className="rounded-xl bg-gray-50 p-4 text-sm text-gray-600">
                  {[
                    selectedVerification.providerProfile?.address?.street,
                    selectedVerification.providerProfile?.address?.locality,
                    selectedVerification.providerProfile?.address?.city,
                    selectedVerification.providerProfile?.address?.state,
                    selectedVerification.providerProfile?.address?.pincode,
                  ]
                    .filter(Boolean)
                    .join(", ") || "Address not provided."}
                </div>
              </div>

              {/* Documents */}
              <div>
                <h3 className="mb-3 font-bold text-tiffin-secondary">
                  Submitted Documents (
                  {selectedVerification.documents?.length || 0})
                </h3>

                {!selectedVerification.documents?.length ? (
                  <div className="rounded-xl bg-orange-50 p-4 text-sm text-orange-700">
                    No documents were submitted.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {selectedVerification.documents.map((doc) => (
                      <div
                        key={doc._id}
                        className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-gray-200 p-4"
                      >
                        <div className="flex items-center gap-3">
                          <div className="rounded-lg bg-orange-50 p-3 text-orange-600">
                            <FileText size={22} />
                          </div>

                          <div>
                            <p className="text-sm font-semibold text-gray-800">
                              {documentLabels[doc.documentType] ||
                                doc.documentType}
                            </p>

                            <p className="mt-1 text-xs text-gray-500">
                              Uploaded: {formatDate(doc.uploadedAt)}
                            </p>
                          </div>
                        </div>

                        <button
                          onClick={() =>
                            openDocument(
                              selectedVerification._id,
                              doc._id
                            )
                          }
                          className="flex items-center gap-2 rounded-lg bg-orange-50 px-4 py-2 text-xs font-semibold text-orange-600 hover:bg-orange-100"
                        >
                          <ExternalLink size={15} />
                          View Document
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Actions */}
              <div className="flex flex-col gap-3 border-t pt-5 sm:flex-row">
                <button
                  onClick={() => handleApprove(selectedVerification)}
                  disabled={processingId === selectedVerification._id}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-green-600 px-4 py-3 text-sm font-semibold text-white hover:bg-green-700 disabled:opacity-50"
                >
                  <CheckCircle size={17} />
                  Approve Provider
                </button>

                <button
                  onClick={() => {
                    setRejectVerification(selectedVerification);
                    setSelectedVerification(null);
                    setRejectReason("");
                    setError("");
                  }}
                  disabled={processingId === selectedVerification._id}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-600 hover:bg-red-100"
                >
                  <XCircle size={17} />
                  Reject Provider
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Rejection Modal */}
      {rejectVerification && (
        <div className="fixed inset-0 z-60 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b px-6 py-5">
              <div>
                <h2 className="text-lg font-bold text-tiffin-secondary">
                  Reject Provider
                </h2>

                <p className="mt-1 text-xs text-gray-500">
                  {rejectVerification.providerProfile?.businessName ||
                    rejectVerification.provider?.name}
                </p>
              </div>

              <button
                onClick={() => {
                  setRejectVerification(null);
                  setRejectReason("");
                }}
                disabled={processingId === rejectVerification._id}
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

                Explain what the provider needs to correct.
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Rejection Reason *
                </label>

                <textarea
                  value={rejectReason}
                  onChange={(event) =>
                    setRejectReason(event.target.value)
                  }
                  placeholder="Enter the reason for rejection..."
                  rows={4}
                  maxLength={1000}
                  required
                  className="w-full resize-none rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-tiffin-primary focus:ring-2 focus:ring-pink-100"
                />

                <p className="mt-1 text-right text-xs text-gray-400">
                  {rejectReason.length}/1000
                </p>
              </div>

              <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() => {
                    setRejectVerification(null);
                    setRejectReason("");
                  }}
                  disabled={processingId === rejectVerification._id}
                  className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-600 hover:bg-gray-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={
                    processingId === rejectVerification._id ||
                    rejectReason.trim().length < 5
                  }
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 px-5 py-3 text-sm font-semibold text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {processingId === rejectVerification._id && (
                    <LoaderCircle
                      size={17}
                      className="animate-spin"
                    />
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

const Detail = ({ label, value }) => (
  <div className="min-w-0">
    <p className="text-xs text-gray-500">{label}</p>
    <p className="mt-1 wrap-break-words text-sm font-semibold text-gray-800">
      {value || "—"}
    </p>
  </div>
);

const documentLabels = {
  pan_card: "PAN Card",
  voter_id: "Voter ID",
  driving_license: "Driving License",
  passport: "Passport",
  fssai_license: "FSSAI License",
  business_address_proof: "Business Address Proof",
};

export default AdminVerificationsPage;