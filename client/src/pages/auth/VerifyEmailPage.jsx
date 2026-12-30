import { useState } from "react";
import { useLocation, useNavigate, Link } from "react-router-dom";
import { Mail, ShieldCheck, ArrowRight } from "lucide-react";
import api from "../../services/api";

const VerifyEmailPage = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const email = location.state?.email || "";

  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!/^\d{6}$/.test(otp)) {
      setError("Please enter a valid 6-digit OTP.");
      return;
    }

    try {
      setLoading(true);

      const response = await api.post("/auth/verify-email", {
        email,
        otp,
      });

      if (response.data.success) {
        setSuccess("Email verified successfully!");

        setTimeout(() => {
          navigate("/login");
        }, 1500);
      } else {
        setError(response.data.message || "OTP verification failed.");
      }
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to verify your email."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-tiffin-background flex items-center justify-center px-5 py-12">
      <div className="bg-white w-full max-w-md rounded-3xl shadow-xl p-8 sm:p-10">

        <div className="w-16 h-16 rounded-2xl bg-tiffin-primary/10 text-tiffin-primary flex items-center justify-center mx-auto">
          <Mail size={30} />
        </div>

        <h1 className="text-3xl font-bold text-tiffin-secondary text-center mt-6">
          Verify Your Email
        </h1>

        <p className="text-gray-500 text-center mt-3 leading-7">
          We've sent a verification code to:
        </p>

        <p className="text-tiffin-primary font-semibold text-center mt-1 break-all">
          {email || "Email address unavailable"}
        </p>

        <form onSubmit={handleSubmit} className="mt-8">

          <label className="block text-sm font-semibold text-tiffin-secondary mb-2">
            Enter 6-digit OTP
          </label>

          <input
            type="text"
            inputMode="numeric"
            maxLength={6}
            value={otp}
            onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
            placeholder="000000"
            className="w-full border border-gray-200 rounded-xl px-4 py-4 text-center text-2xl tracking-[0.5em] font-bold focus:outline-none focus:ring-2 focus:ring-tiffin-primary"
          />

          {error && (
            <p className="text-red-600 text-sm mt-3">{error}</p>
          )}

          {success && (
            <p className="text-green-600 text-sm mt-3">{success}</p>
          )}

          <button
            type="submit"
            disabled={loading || !email}
            className="w-full mt-7 bg-tiffin-primary text-white py-4 rounded-xl font-semibold flex items-center justify-center gap-2 hover:bg-tiffin-secondary disabled:opacity-50"
          >
            {loading ? "Verifying..." : "Verify Email"}
            {!loading && <ArrowRight size={18} />}
          </button>
        </form>

        <div className="text-center mt-7 text-sm text-gray-500">
          <Link to="/register" className="text-tiffin-primary font-semibold">
            Back to Registration
          </Link>
        </div>

        <div className="flex items-center justify-center gap-2 text-xs text-gray-400 mt-7">
          <ShieldCheck size={15} />
          Your account is protected.
        </div>

      </div>
    </div>
  );
};

export default VerifyEmailPage;