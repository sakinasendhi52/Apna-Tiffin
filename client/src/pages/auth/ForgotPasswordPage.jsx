import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  KeyRound,
  CheckCircle,
} from "lucide-react";

import api from "../../services/api";

const ForgotPasswordPage = () => {
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [resetToken, setResetToken] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleRequestOTP = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Please enter a valid email address.");
      return;
    }

    try {
      setLoading(true);

      const response = await api.post("/auth/forgot-password", {
        email: email.trim().toLowerCase(),
      });

      if (response.data.success) {
        setSuccess(
          response.data.message || "If the account exists, an OTP has been sent."
        );
        setStep(2);
      } else {
        setError(response.data.message || "Unable to request OTP.");
      }
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to send OTP. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOTP = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!/^\d{6}$/.test(otp)) {
      setError("Please enter a valid 6-digit OTP.");
      return;
    }

    try {
      setLoading(true);

      const response = await api.post("/auth/verify-reset-otp", {
        email: email.trim().toLowerCase(),
        otp,
      });

      if (response.data.success) {
        const token = response.data.data?.resetToken;

        if (!token) {
          setError("Reset token was not received from the server.");
          return;
        }

        setResetToken(token);
        setSuccess("OTP verified successfully.");
        setStep(3);
      } else {
        setError(response.data.message || "Invalid OTP.");
      }
    } catch (err) {
      setError(
        err.response?.data?.message || "OTP verification failed."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);

      const response = await api.post("/auth/reset-password", {
        resetToken,
        newPassword: password,
      });

      if (response.data.success) {
        setSuccess("Password reset successfully!");

        setTimeout(() => {
          navigate("/login");
        }, 1500);
      } else {
        setError(response.data.message || "Password reset failed.");
      }
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to reset password."
      );
    } finally {
      setLoading(false);
    }
  };

  const renderIcon = () => {
    if (step === 1) return <Mail size={30} />;
    if (step === 2) return <KeyRound size={30} />;
    return <Lock size={30} />;
  };

  return (
    <div className="min-h-screen bg-tiffin-background flex items-center justify-center px-5 py-12">

      <div className="w-full max-w-xl bg-white rounded-3xl shadow-xl p-7 sm:p-12">

        {/* HEADER */}

        <div className="w-16 h-16 rounded-2xl bg-tiffin-primary/10 text-tiffin-primary flex items-center justify-center mx-auto">
          {renderIcon()}
        </div>

        <h1 className="text-3xl font-bold text-tiffin-secondary text-center mt-6">
          {step === 1 && "Forgot Password?"}
          {step === 2 && "Verify OTP"}
          {step === 3 && "Create New Password"}
        </h1>

        <p className="text-gray-500 text-center mt-3 leading-7">
          {step === 1 &&
            "Enter your registered email address to receive a password reset OTP."}

          {step === 2 &&
            `Enter the 6-digit verification code sent to ${email}.`}

          {step === 3 &&
            "Create a strong new password for your Apna Tiffin account."}
        </p>

        {/* STEP INDICATOR */}

        <div className="flex items-center justify-center gap-3 mt-8">
          {[1, 2, 3].map((number) => (
            <div
              key={number}
              className={`h-2 w-14 rounded-full ${
                step >= number
                  ? "bg-tiffin-primary"
                  : "bg-gray-200"
              }`}
            />
          ))}
        </div>

        {/* STEP 1: REQUEST OTP */}

        {step === 1 && (
          <form onSubmit={handleRequestOTP} className="mt-9">

            <label className="block text-sm font-semibold text-tiffin-secondary mb-2">
              Registered Email Address
            </label>

            <div className="relative">
              <Mail
                size={19}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                className="w-full border border-gray-200 rounded-xl py-4 pl-12 pr-4 outline-none focus:ring-2 focus:ring-tiffin-primary"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full mt-7 bg-tiffin-primary text-white py-4 rounded-xl font-semibold flex items-center justify-center gap-2 hover:bg-tiffin-secondary disabled:opacity-50"
            >
              {loading ? "Sending OTP..." : "Send OTP"}
              {!loading && <ArrowRight size={18} />}
            </button>

          </form>
        )}

        {/* STEP 2: VERIFY OTP */}

        {step === 2 && (
          <form onSubmit={handleVerifyOTP} className="mt-9">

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
              className="w-full border border-gray-200 rounded-xl px-4 py-4 text-center text-2xl tracking-[0.5em] font-bold outline-none focus:ring-2 focus:ring-tiffin-primary"
            />

            <button
              type="submit"
              disabled={loading}
              className="w-full mt-7 bg-tiffin-primary text-white py-4 rounded-xl font-semibold flex items-center justify-center gap-2 hover:bg-tiffin-secondary disabled:opacity-50"
            >
              {loading ? "Verifying..." : "Verify OTP"}
              {!loading && <ArrowRight size={18} />}
            </button>

            <button
              type="button"
              onClick={() => {
                setStep(1);
                setOtp("");
                setError("");
                setSuccess("");
              }}
              className="w-full mt-4 text-sm text-tiffin-primary font-semibold"
            >
              Change Email Address
            </button>

          </form>
        )}

        {/* STEP 3: RESET PASSWORD */}

        {step === 3 && (
          <form onSubmit={handleResetPassword} className="mt-9 space-y-5">

            <div>
              <label className="block text-sm font-semibold text-tiffin-secondary mb-2">
                New Password
              </label>

              <div className="relative">
                <Lock
                  size={19}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter new password"
                  className="w-full border border-gray-200 rounded-xl py-4 pl-12 pr-12 outline-none focus:ring-2 focus:ring-tiffin-primary"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-tiffin-secondary mb-2">
                Confirm New Password
              </label>

              <div className="relative">
                <Lock
                  size={19}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <input
                  type={showConfirmPassword ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirm new password"
                  className="w-full border border-gray-200 rounded-xl py-4 pl-12 pr-12 outline-none focus:ring-2 focus:ring-tiffin-primary"
                />

                <button
                  type="button"
                  onClick={() =>
                    setShowConfirmPassword(!showConfirmPassword)
                  }
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400"
                  aria-label="Toggle confirm password visibility"
                >
                  {showConfirmPassword ? (
                    <EyeOff size={19} />
                  ) : (
                    <Eye size={19} />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-tiffin-primary text-white py-4 rounded-xl font-semibold flex items-center justify-center gap-2 hover:bg-tiffin-secondary disabled:opacity-50"
            >
              {loading ? "Resetting Password..." : "Reset Password"}
              {!loading && <CheckCircle size={18} />}
            </button>

          </form>
        )}

        {/* ERROR MESSAGE */}

        {error && (
          <p className="text-red-600 text-sm bg-red-50 p-3 rounded-xl mt-5">
            {error}
          </p>
        )}

        {/* SUCCESS MESSAGE */}

        {success && (
          <p className="text-green-600 text-sm bg-green-50 p-3 rounded-xl mt-5">
            {success}
          </p>
        )}

        {/* LOGIN LINK */}

        <div className="text-center mt-8">
          <Link
            to="/login"
            className="text-tiffin-primary font-semibold text-sm hover:underline"
          >
            Back to Login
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

export default ForgotPasswordPage;