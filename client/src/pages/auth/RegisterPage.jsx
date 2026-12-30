import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ChefHat,
  UserRound,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  Heart,
  ShieldCheck,
  Utensils,
} from "lucide-react";

import api from "../../services/api";

const RegisterPage = () => {
  const navigate = useNavigate();

  const [role, setRole] = useState("customer");

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError("");
    setSuccess("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    const { name, email, password, confirmPassword } = formData;

    // Validate name
    if (name.trim().length < 2) {
      setError("Name must contain at least 2 characters.");
      return;
    }

    // Validate email
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Please enter a valid email address.");
      return;
    }

    // Validate password
    if (password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    // Validate password confirmation
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);

      const response = await api.post("/auth/register", {
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password,
        role,
      });

      if (response.data.success) {
        setSuccess(
          response.data.message ||
            "Registration successful! Please verify your email."
        );

        // Navigate to email verification page.
        navigate("/verify-email", {
          state: {
            email: email.trim().toLowerCase(),
          },
        });
      } else {
        setError(response.data.message || "Registration failed.");
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to register. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-tiffin-background flex items-center justify-center px-4 py-12">

      <div className="w-full max-w-6xl bg-white rounded-4xl shadow-xl shadow-tiffin-secondary/10 overflow-hidden grid grid-cols-1 lg:grid-cols-2">

        {/* LEFT SIDE */}
        <div className="hidden lg:flex flex-col justify-between bg-tiffin-secondary p-12 text-white relative overflow-hidden">

          <div className="absolute -top-24 -right-24 w-80 h-80 rounded-full border-50 border-white/5" />

          <div className="absolute -bottom-32 -left-24 w-96 h-96 rounded-full border-50 border-white/5" />

          <div className="relative z-10">

            <Link to="/" className="inline-flex items-center gap-3">
              <div className="bg-tiffin-primary p-3 rounded-xl">
                <Utensils size={25} />
              </div>

              <span className="text-2xl font-bold">
                Apna<span className="text-tiffin-pink">Tiffin</span>
              </span>
            </Link>

            <div className="mt-24">

              <span className="text-tiffin-pink text-sm font-semibold uppercase tracking-[3px]">
                Welcome to our community
              </span>

              <h1 className="text-5xl font-bold leading-tight mt-6">
                Good food.
                <span className="block text-tiffin-pink">
                  Good people.
                </span>
                Good feelings.
              </h1>

              <p className="text-white/65 text-lg leading-8 mt-7 max-w-md">
                Discover the comfort of homemade meals or share your
                cooking passion with people who love good food.
              </p>

            </div>
          </div>

          <div className="relative z-10 flex gap-8 mt-16">

            <div className="flex items-center gap-3">
              <Heart className="text-tiffin-pink" size={22} />

              <span className="text-sm text-white/75">
                Made with love
              </span>
            </div>

            <div className="flex items-center gap-3">
              <ShieldCheck className="text-tiffin-pink" size={22} />

              <span className="text-sm text-white/75">
                Trusted community
              </span>
            </div>

          </div>
        </div>

        {/* RIGHT SIDE */}
        <div className="p-7 sm:p-12 lg:p-14">

          <div className="max-w-md mx-auto">

            {/* Mobile Logo */}
            <Link
              to="/"
              className="lg:hidden flex items-center gap-2 mb-10"
            >
              <Utensils className="text-tiffin-primary" size={27} />

              <span className="text-2xl font-bold text-tiffin-secondary">
                Apna<span className="text-tiffin-primary">Tiffin</span>
              </span>
            </Link>

            <div className="mb-9">

              <span className="text-tiffin-orange text-xs font-bold uppercase tracking-[3px]">
                Create your account
              </span>

              <h2 className="text-3xl sm:text-4xl font-bold text-tiffin-secondary mt-3">
                Join Apna Tiffin
              </h2>

              <p className="text-gray-500 mt-3 leading-7">
                Create your account and get started with homemade happiness.
              </p>

            </div>

            {/* Account Type */}
            <div className="mb-8">

              <label className="block text-sm font-semibold text-tiffin-secondary mb-4">
                I want to join as
              </label>

              <div className="grid grid-cols-2 gap-4">

                <button
                  type="button"
                  onClick={() => setRole("customer")}
                  className={`p-4 rounded-2xl border-2 text-left transition ${
                    role === "customer"
                      ? "border-tiffin-primary bg-tiffin-pink/15"
                      : "border-gray-100 hover:border-tiffin-pink"
                  }`}
                >

                  <UserRound
                    className={
                      role === "customer"
                        ? "text-tiffin-primary"
                        : "text-gray-400"
                    }
                    size={25}
                  />

                  <p className="font-bold text-tiffin-secondary mt-3">
                    Customer
                  </p>

                  <p className="text-xs text-gray-500 mt-1">
                    Enjoy homemade food
                  </p>

                </button>

                <button
                  type="button"
                  onClick={() => setRole("provider")}
                  className={`p-4 rounded-2xl border-2 text-left transition ${
                    role === "provider"
                      ? "border-tiffin-primary bg-tiffin-pink/15"
                      : "border-gray-100 hover:border-tiffin-pink"
                  }`}
                >

                  <ChefHat
                    className={
                      role === "provider"
                        ? "text-tiffin-primary"
                        : "text-gray-400"
                    }
                    size={25}
                  />

                  <p className="font-bold text-tiffin-secondary mt-3">
                    Home Cook
                  </p>

                  <p className="text-xs text-gray-500 mt-1">
                    Share your cooking
                  </p>

                </button>

              </div>
            </div>

            {/* Error Message */}
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm mb-5">
                {error}
              </div>
            )}

            {/* Success Message */}
            {success && (
              <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-xl text-sm mb-5">
                {success}
              </div>
            )}

            {/* Registration Form */}
            <form onSubmit={handleSubmit} className="space-y-5">

              {/* Full Name */}
              <div>

                <label className="block text-sm font-semibold text-tiffin-secondary mb-2">
                  Full Name
                </label>

                <div className="relative">

                  <UserRound
                    size={19}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                  />

                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Enter your full name"
                    autoComplete="name"
                    required
                    minLength={2}
                    maxLength={50}
                    className="w-full pl-12 pr-4 py-3.5 rounded-xl border border-gray-200 outline-none focus:border-tiffin-primary focus:ring-4 focus:ring-tiffin-pink/20 transition"
                  />

                </div>
              </div>

              {/* Email */}
              <div>

                <label className="block text-sm font-semibold text-tiffin-secondary mb-2">
                  Email Address
                </label>

                <div className="relative">

                  <Mail
                    size={19}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                  />

                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="you@example.com"
                    autoComplete="email"
                    required
                    className="w-full pl-12 pr-4 py-3.5 rounded-xl border border-gray-200 outline-none focus:border-tiffin-primary focus:ring-4 focus:ring-tiffin-pink/20 transition"
                  />

                </div>
              </div>

              {/* Password */}
              <div>

                <label className="block text-sm font-semibold text-tiffin-secondary mb-2">
                  Password
                </label>

                <div className="relative">

                  <Lock
                    size={19}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                  />

                  <input
                    type={showPassword ? "text" : "password"}
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Minimum 8 characters"
                    autoComplete="new-password"
                    required
                    minLength={8}
                    className="w-full pl-12 pr-12 py-3.5 rounded-xl border border-gray-200 outline-none focus:border-tiffin-primary focus:ring-4 focus:ring-tiffin-pink/20 transition"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                  </button>

                </div>
              </div>

              {/* Confirm Password */}
              <div>

                <label className="block text-sm font-semibold text-tiffin-secondary mb-2">
                  Confirm Password
                </label>

                <div className="relative">

                  <Lock
                    size={19}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                  />

                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    placeholder="Re-enter your password"
                    autoComplete="new-password"
                    required
                    className="w-full pl-12 pr-12 py-3.5 rounded-xl border border-gray-200 outline-none focus:border-tiffin-primary focus:ring-4 focus:ring-tiffin-pink/20 transition"
                  />

                  <button
                    type="button"
                    onClick={() =>
                      setShowConfirmPassword(!showConfirmPassword)
                    }
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400"
                    aria-label={
                      showConfirmPassword
                        ? "Hide confirm password"
                        : "Show confirm password"
                    }
                  >
                    {showConfirmPassword ? (
                      <EyeOff size={19} />
                    ) : (
                      <Eye size={19} />
                    )}
                  </button>

                </div>
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                className="w-full flex justify-center items-center gap-3 bg-tiffin-primary text-white py-4 rounded-xl font-bold shadow-lg shadow-tiffin-primary/20 hover:bg-tiffin-secondary disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {loading ? "Creating Account..." : "Create Account"}

                {!loading && <ArrowRight size={19} />}
              </button>

            </form>

            {/* Login Link */}
            <p className="text-center text-sm text-gray-500 mt-8">

              Already have an account?

              <Link
                to="/login"
                className="text-tiffin-primary font-bold ml-1 hover:underline"
              >
                Login
              </Link>

            </p>

          </div>
        </div>

      </div>
    </div>
  );
};

export default RegisterPage;