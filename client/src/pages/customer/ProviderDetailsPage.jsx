import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ChefHat,
  MapPin,
  Phone,
  Mail,
  Truck,
  Store,
  BadgeCheck,
  Utensils,
  ArrowLeft,
  LoaderCircle,
  AlertCircle,
  CalendarDays,
} from "lucide-react";

import api from "../../services/api";

function ProviderDetailsPage() {
  const { providerId } = useParams();

  const [provider, setProvider] = useState(null);
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [plansLoading, setPlansLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchProviderData = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get(`/providers/${providerId}`);

        const data =
          response.data.data ||
          response.data.provider ||
          response.data;

        setProvider(data);

        // Fetch this provider's subscription plans.
        // This requires a public backend endpoint, added below.
        try {
          setPlansLoading(true);

          const plansResponse = await api.get(
            `/providers/${providerId}/subscription-plans`
          );

          setPlans(
            plansResponse.data.plans ||
            plansResponse.data.data ||
            []
          );
        } catch (planError) {
          console.error("Provider plans loading error:", planError);
          setPlans([]);
        } finally {
          setPlansLoading(false);
        }
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Unable to load provider details. Please try again."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProviderData();
  }, [providerId]);

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <LoaderCircle className="h-10 w-10 animate-spin text-tiffin-primary" />
      </div>
    );
  }

  if (error || !provider) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <AlertCircle className="mx-auto mb-4 h-14 w-14 text-red-500" />

        <h2 className="text-2xl font-bold text-tiffin-secondary">
          Provider Not Available
        </h2>

        <p className="mt-3 text-gray-500">
          {error || "This provider could not be found."}
        </p>

        <Link
          to="/discover-providers"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-tiffin-primary px-6 py-3 font-semibold text-white"
        >
          <ArrowLeft size={18} />
          Back to Providers
        </Link>
      </div>
    );
  }

  const address = provider.address || {};

  const location = [
    address.houseNumber,
    address.street,
    address.locality,
    address.landmark,
    address.city,
    address.state,
    address.pincode,
  ]
    .filter(Boolean)
    .join(", ");

  const specialties = provider.foodSpecialties || [];

  const phone = provider.phone || provider.contactNumber;

  return (
    <div className="min-h-screen bg-tiffin-background pb-16">
      {/* Cover */}
      <section className="bg-tiffin-secondary px-4 py-10 text-white sm:px-6">
        <div className="mx-auto max-w-6xl">
          <Link
            to="/discover-providers"
            className="mb-8 inline-flex items-center gap-2 text-sm text-white/80 hover:text-white"
          >
            <ArrowLeft size={18} />
            Back to Providers
          </Link>

          <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
            <div className="flex h-32 w-32 shrink-0 items-center justify-center overflow-hidden rounded-2xl border-4 border-white/20 bg-white/10">
              {provider.profileImage ? (
                <img
                  src={provider.profileImage}
                  alt={provider.businessName || "Provider"}
                  className="h-full w-full object-cover"
                />
              ) : (
                <ChefHat size={65} className="text-tiffin-pink" />
              )}
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="text-3xl font-extrabold sm:text-4xl">
                  {provider.businessName || provider.name || "Food Provider"}
                </h1>

                {provider.verificationStatus === "approved" && (
                  <BadgeCheck className="text-green-400" size={25} />
                )}
              </div>

              <p className="mt-3 max-w-2xl text-white/75">
                {provider.description ||
                  "Fresh homemade food prepared with care and quality ingredients."}
              </p>

              {location && (
                <p className="mt-4 flex items-center gap-2 text-sm text-white/80">
                  <MapPin size={17} />
                  {location}
                </p>
              )}
            </div>
          </div>
        </div>
      </section>

      <main className="mx-auto max-w-6xl space-y-7 px-4 py-10 sm:px-6">
        {/* About */}
        <section className="rounded-2xl bg-white p-6 shadow-sm">
          <h2 className="flex items-center gap-2 text-xl font-bold text-tiffin-secondary">
            <ChefHat className="text-tiffin-primary" />
            About This Provider
          </h2>

          <p className="mt-4 leading-7 text-gray-600">
            {provider.description ||
              "This provider offers homemade meals prepared with fresh ingredients."}
          </p>
        </section>

        {/* Specialties */}
        <section className="rounded-2xl bg-white p-6 shadow-sm">
          <h2 className="flex items-center gap-2 text-xl font-bold text-tiffin-secondary">
            <Utensils className="text-tiffin-primary" />
            Food Specialties
          </h2>

          {specialties.length > 0 ? (
            <div className="mt-5 flex flex-wrap gap-3">
              {specialties.map((item, index) => (
                <span
                  key={index}
                  className="rounded-full bg-tiffin-background px-4 py-2 text-sm font-medium text-tiffin-secondary"
                >
                  {item}
                </span>
              ))}
            </div>
          ) : (
            <p className="mt-4 text-gray-500">
              Specialty information is not available.
            </p>
          )}
        </section>

        {/* Services */}
        <section className="rounded-2xl bg-white p-6 shadow-sm">
          <h2 className="text-xl font-bold text-tiffin-secondary">
            Available Services
          </h2>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div className="flex items-center gap-4 rounded-xl bg-tiffin-background p-4">
              <Truck className="text-tiffin-primary" size={28} />

              <div>
                <p className="font-semibold text-tiffin-secondary">
                  Home Delivery
                </p>
                <p className="text-sm text-gray-500">
                  {provider.deliveryAvailable
                    ? "Delivery available"
                    : "Delivery unavailable"}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4 rounded-xl bg-tiffin-background p-4">
              <Store className="text-tiffin-primary" size={28} />

              <div>
                <p className="font-semibold text-tiffin-secondary">
                  Self Pickup
                </p>
                <p className="text-sm text-gray-500">
                  {provider.pickupAvailable
                    ? "Pickup available"
                    : "Pickup unavailable"}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Contact */}
        <section className="rounded-2xl bg-white p-6 shadow-sm">
          <h2 className="text-xl font-bold text-tiffin-secondary">
            Contact & Location
          </h2>

          <div className="mt-5 space-y-4">
            {phone && (
              <div className="flex items-center gap-3 text-gray-600">
                <Phone className="text-tiffin-primary" size={20} />
                <span>{phone}</span>
              </div>
            )}

            {provider.email && (
              <div className="flex items-center gap-3 text-gray-600">
                <Mail className="text-tiffin-primary" size={20} />
                <span>{provider.email}</span>
              </div>
            )}

            <div className="flex items-start gap-3 text-gray-600">
              <MapPin className="mt-1 shrink-0 text-tiffin-primary" size={20} />
              <span>{location || "Address not available"}</span>
            </div>
          </div>
        </section>

        {/* Subscription Plans */}
        <section className="rounded-2xl bg-white p-6 shadow-sm">
          <h2 className="flex items-center gap-2 text-xl font-bold text-tiffin-secondary">
            <CalendarDays className="text-tiffin-primary" />
            Subscription Plans
          </h2>

          {plansLoading ? (
            <div className="flex justify-center py-10">
              <LoaderCircle className="h-8 w-8 animate-spin text-tiffin-primary" />
            </div>
          ) : plans.length > 0 ? (
            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {plans.map((plan) => (
                <div
                  key={plan._id}
                  className="rounded-xl border border-gray-100 p-5"
                >
                  {plan.image && (
                    <img
                      src={plan.image}
                      alt={plan.name}
                      className="mb-4 h-40 w-full rounded-lg object-cover"
                    />
                  )}

                  <h3 className="text-lg font-bold text-tiffin-secondary">
                    {plan.name || "Meal Plan"}
                  </h3>

                  <p className="mt-2 text-sm text-gray-500">
                    {plan.description ||
                      "Homemade meals for your daily needs."}
                  </p>

                  {plan.price !== undefined && (
                    <p className="mt-4 text-2xl font-extrabold text-tiffin-primary">
                      ₹{plan.price}
                    </p>
                  )}

                  {plan.durationDays && (
                    <p className="mt-2 text-sm text-gray-500">
                      Duration: {plan.durationDays} days
                    </p>
                  )}

                  {plan.mealsPerWeek && (
                    <p className="mt-1 text-sm text-gray-500">
                      Meals per week: {plan.mealsPerWeek}
                    </p>
                  )}

                  <Link
                    to={`/subscription-plans/${plan._id}`}
                    className="mt-5 block rounded-xl bg-tiffin-primary py-3 text-center font-semibold text-white hover:bg-tiffin-secondary"
                  >
                    View Plan
                  </Link>
                </div>
              ))}
            </div>
          ) : (
            <div className="mt-5 rounded-xl bg-tiffin-background p-6 text-center">
              <Utensils
                className="mx-auto mb-3 text-tiffin-pink"
                size={35}
              />

              <p className="font-semibold text-tiffin-secondary">
                No plans available here yet
              </p>

              <p className="mt-2 text-sm text-gray-500">
                This provider has not published any subscription plans.
              </p>

              <Link
                to="/subscription-plans"
                className="mt-4 inline-block rounded-xl bg-tiffin-primary px-6 py-3 font-semibold text-white"
              >
                Explore Plans
              </Link>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default ProviderDetailsPage;