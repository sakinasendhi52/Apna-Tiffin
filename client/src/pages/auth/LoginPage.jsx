import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  UtensilsCrossed,
  LoaderCircle,
  ArrowRight,
} from "lucide-react";

import api from "../../services/api";

function LoginPage() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    identifier: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");

    if (!form.identifier.trim() || !form.password) {
      setError("Please enter your email/mobile and password.");
      return;
    }

    try {
      setLoading(true);

      const response = await api.post("/auth/login", {
        identifier: form.identifier.trim(),
        password: form.password,
      });

      const { success, message, data } = response.data;

      if (!success) {
        setError(message || "Login failed.");
        return;
      }

      const token = data?.token;
      const user = data?.user;

      if (!token || !user) {
        setError("Invalid login response from server.");
        return;
      }

      // Save authentication details
      localStorage.setItem("token", token);
      localStorage.setItem("user", JSON.stringify(user));

      // Redirect according to user role
      if (user.role === "customer") {
        navigate("/customer/dashboard", { replace: true });
      } else if (user.role === "provider") {
        navigate("/provider/dashboard", { replace: true });
      } else if (user.role === "admin") {
        navigate("/admin/dashboard", { replace: true });
      } else {
        navigate("/", { replace: true });
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to login. Please check your credentials."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-tiffin-background px-4 py-12">
      <div className="mx-auto grid max-w-6xl overflow-hidden rounded-3xl bg-white shadow-xl md:grid-cols-2">

        {/* Left Branding Section */}
        <div className="relative hidden overflow-hidden bg-tiffin-primary p-12 text-white md:flex md:flex-col md:justify-between">

          <div>
            <Link to="/" className="inline-flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white text-tiffin-primary">
                <UtensilsCrossed size={27} />
              </div>

              <span className="text-2xl font-extrabold">
                Apna Tiffin
              </span>
            </Link>
          </div>

          <div className="relative z-10">
            <p className="mb-4 text-sm font-semibold uppercase tracking-widest text-rose-200">
              Homemade with Love
            </p>

            <h1 className="text-4xl font-extrabold leading-tight">
              Good food.
              <br />
              Happy homes.
              <br />
              Every day.
            </h1>

            <p className="mt-5 max-w-sm leading-7 text-rose-100">
              Discover delicious homemade meals from local home cooks
              and enjoy food made with care.
            </p>
          </div>

          <div className="absolute -bottom-20 -right-20 h-72 w-72 rounded-full border-45 border-white/10" />
        </div>

        {/* Right Login Form */}
        <div className="flex items-center justify-center p-6 sm:p-10 md:p-12">

          <div className="w-full max-w-md">

            <div className="mb-8 md:hidden">
              <Link
                to="/"
                className="inline-flex items-center gap-2 text-xl font-extrabold text-tiffin-primary"
              >
                <UtensilsCrossed size={25} />
                Apna Tiffin
              </Link>
            </div>

            <p className="mb-2 text-sm font-bold uppercase tracking-widest text-tiffin-primary">
              Welcome Back
            </p>

            <h2 className="text-3xl font-extrabold text-tiffin-secondary">
              Login to your account
            </h2>

            <p className="mt-3 text-sm leading-6 text-gray-500">
              Enter your registered email or mobile number to continue.
            </p>

            {error && (
              <div className="mt-6 rounded-xl bg-red-50 p-4 text-sm text-red-700">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-8 space-y-5">

              {/* Email / Mobile */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-tiffin-secondary">
                  Email Address or Mobile Number
                </label>

                <div className="relative">
                  <Mail
                    size={19}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                  />

                  <input
                    type="text"
                    name="identifier"
                    value={form.identifier}
                    onChange={handleChange}
                    placeholder="Enter email or mobile number"
                    autoComplete="username"
                    className="w-full rounded-xl border border-gray-200 py-3.5 pl-12 pr-4 outline-none transition focus:border-tiffin-primary focus:ring-2 focus:ring-rose-100"
                    required
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <label className="text-sm font-semibold text-tiffin-secondary">
                    Password
                  </label>

                  <Link
                    to="/forgot-password"
                    className="text-sm font-semibold text-tiffin-primary hover:text-tiffin-orange"
                  >
                    Forgot Password?
                  </Link>
                </div>

                <div className="relative">
                  <Lock
                    size={19}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                  />

                  <input
                    type={showPassword ? "text" : "password"}
                    name="password"
                    value={form.password}
                    onChange={handleChange}
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    className="w-full rounded-xl border border-gray-200 py-3.5 pl-12 pr-12 outline-none transition focus:border-tiffin-primary focus:ring-2 focus:ring-rose-100"
                    required
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-tiffin-primary"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? (
                      <EyeOff size={19} />
                    ) : (
                      <Eye size={19} />
                    )}
                  </button>
                </div>
              </div>

              {/* Login Button */}
              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-tiffin-primary py-3.5 font-bold text-white transition hover:bg-tiffin-secondary disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <LoaderCircle size={20} className="animate-spin" />
                    Logging in...
                  </>
                ) : (
                  <>
                    Login
                    <ArrowRight size={19} />
                  </>
                )}
              </button>
            </form>

            <p className="mt-8 text-center text-sm text-gray-600">
              Don't have an account?{" "}
              <Link
                to="/register"
                className="font-bold text-tiffin-primary hover:text-tiffin-orange"
              >
                Create Account
              </Link>
            </p>

            <div className="mt-8 border-t border-gray-100 pt-5 text-center">
              <Link
                to="/"
                className="text-sm font-semibold text-gray-500 hover:text-tiffin-primary"
              >
                Back to Home
              </Link>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}

export default LoginPage;