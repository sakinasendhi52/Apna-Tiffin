import { Link } from "react-router-dom";

import {
  ArrowRight,
  ArrowUpRight,
  Heart,
  MapPin,
  ShieldCheck,
  Sparkles,
  Star,
  Utensils,
  Clock,
  ChefHat,
} from "lucide-react";

const HomePage = () => {
  return (
    <div className="overflow-hidden">

      {/* HERO SECTION */}
      <section className="relative bg-tiffin-background">
        <div className="max-w-7xl mx-auto px-5 lg:px-8 py-20 lg:py-28">

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">

            {/* Hero Text */}
            <div className="relative z-10">

              <div className="inline-flex items-center gap-2 bg-white border border-tiffin-pink/50 rounded-full px-4 py-2 mb-8 shadow-sm">
                <Sparkles size={15} className="text-tiffin-orange" />
                <span className="text-xs sm:text-sm font-semibold text-tiffin-secondary">
                  Your daily dose of homemade happiness
                </span>
              </div>

              <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold text-tiffin-secondary leading-[1.12] tracking-tight">
                Ghar jaisa
                <span className="block text-tiffin-primary">
                  khana,
                </span>
                <span className="block">
                  ab har din.
                </span>
              </h1>

              <p className="text-gray-600 text-base sm:text-lg leading-8 mt-7 max-w-xl">
                Discover delicious homemade meals from local home cooks.
                Fresh food, flexible tiffin plans, and the comfort of ghar ka khana.
              </p>

              <div className="flex flex-col sm:flex-row gap-4 mt-9">

                <Link
                  to="/browse-food"
                  className="inline-flex justify-center items-center gap-3 bg-tiffin-primary text-white px-8 py-4 rounded-full font-semibold shadow-lg shadow-tiffin-primary/20 hover:bg-tiffin-secondary hover:-translate-y-1"
                >
                  Explore Food
                  <ArrowRight size={19} />
                </Link>

                <Link
                  to="/register"
                  className="inline-flex justify-center items-center gap-3 border border-tiffin-primary/30 bg-white text-tiffin-primary px-8 py-4 rounded-full font-semibold hover:bg-tiffin-pink/20"
                >
                  Become a Member
                </Link>

              </div>

              {/* Small Trust Indicators */}
              <div className="flex flex-wrap gap-6 mt-12">

                <div className="flex items-center gap-2">
                  <div className="bg-tiffin-pink/30 p-2 rounded-full">
                    <Heart size={17} className="text-tiffin-primary" />
                  </div>
                  <span className="text-sm font-medium text-gray-600">
                    Made with love
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <div className="bg-tiffin-pink/30 p-2 rounded-full">
                    <ShieldCheck size={17} className="text-tiffin-primary" />
                  </div>
                  <span className="text-sm font-medium text-gray-600">
                    Verified cooks
                  </span>
                </div>

              </div>
            </div>

            {/* Hero Visual */}
            <div className="relative">

              <div className="absolute -top-10 -right-5 w-40 h-40 bg-tiffin-pink/40 rounded-full blur-3xl" />

              <div className="absolute -bottom-10 -left-5 w-48 h-48 bg-tiffin-orange/10 rounded-full blur-3xl" />

              <div className="relative bg-white rounded-4xl p-4 sm:p-7 shadow-2xl shadow-tiffin-secondary/10">

                <div className="rounded-3xl bg-linear-to-br from-tiffin-pink/30 via-white to-orange-100/50 min-h-90 flex flex-col items-center justify-center text-center p-8">

                  <div className="bg-white rounded-full p-7 shadow-xl mb-7">
                    <Utensils
                      size={75}
                      strokeWidth={1.5}
                      className="text-tiffin-primary"
                    />
                  </div>

                  <span className="text-sm uppercase tracking-[3px] font-semibold text-tiffin-orange">
                    Freshly prepared
                  </span>

                  <h2 className="text-3xl sm:text-4xl font-bold text-tiffin-secondary mt-3">
                    Ghar Ka Swad
                  </h2>

                  <p className="text-gray-500 mt-3 max-w-xs leading-7">
                    Good food brings people together. Find your everyday comfort meal.
                  </p>

                  <div className="flex items-center gap-2 mt-7 bg-white rounded-full px-5 py-3 shadow-sm">
                    <Star size={17} className="fill-tiffin-orange text-tiffin-orange" />
                    <span className="text-sm font-semibold text-tiffin-secondary">
                      Homemade goodness, every day
                    </span>
                  </div>

                </div>
              </div>

              {/* Floating Location Card */}
              <div className="absolute -left-4 sm:-left-10 bottom-12 bg-white rounded-2xl shadow-xl p-4 flex items-center gap-3">
                <div className="bg-tiffin-pink/30 rounded-xl p-3">
                  <MapPin className="text-tiffin-primary" size={22} />
                </div>

                <div>
                  <p className="text-xs text-gray-500">Discover food near you</p>
                  <p className="font-bold text-tiffin-secondary text-sm">
                    Your locality, your taste
                  </p>
                </div>
              </div>

            </div>
          </div>
        </div>
      </section>

      {/* INTRODUCTION STRIP */}
      <section className="bg-tiffin-secondary py-8">
        <div className="max-w-7xl mx-auto px-5 lg:px-8 grid grid-cols-1 sm:grid-cols-3 gap-8 text-center">

          <div>
            <p className="text-2xl font-bold text-white">Fresh</p>
            <p className="text-sm text-white/60 mt-1">Homemade meals</p>
          </div>

          <div className="sm:border-x border-white/15">
            <p className="text-2xl font-bold text-white">Flexible</p>
            <p className="text-sm text-white/60 mt-1">Meal subscriptions</p>
          </div>

          <div>
            <p className="text-2xl font-bold text-white">Local</p>
            <p className="text-sm text-white/60 mt-1">Home cooks near you</p>
          </div>

        </div>
      </section>

      {/* FEATURES */}
      <section className="bg-white py-24">
        <div className="max-w-7xl mx-auto px-5 lg:px-8">

          <div className="text-center max-w-2xl mx-auto mb-16">

            <span className="text-tiffin-orange uppercase tracking-[3px] text-xs font-bold">
              The Apna Tiffin Experience
            </span>

            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-tiffin-secondary mt-5 leading-tight">
              More than just a meal.
              <span className="text-tiffin-primary"> It's comfort.</span>
            </h2>

            <p className="text-gray-500 mt-5 leading-8">
              We make it easier to find the food you love and connect
              with home cooks who prepare it with care.
            </p>

          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">

            <FeatureCard
              icon={<MapPin size={26} />}
              number="01"
              title="Discover Local Cooks"
              description="Explore homemade food providers in your city, locality and neighbourhood."
            />

            <FeatureCard
              icon={<ShieldCheck size={26} />}
              number="02"
              title="Verified Providers"
              description="Discover providers who have completed our platform verification process."
            />

            <FeatureCard
              icon={<Clock size={26} />}
              number="03"
              title="Flexible Subscriptions"
              description="Choose daily, weekly, monthly or custom meal schedules."
            />

            <FeatureCard
              icon={<Heart size={26} />}
              number="04"
              title="Made with Care"
              description="Find food prepared by passionate local home cooks."
            />

          </div>
        </div>
      </section>

      {/* PROVIDER CTA */}
      <section className="bg-tiffin-background py-20">
        <div className="max-w-7xl mx-auto px-5 lg:px-8">

          <div className="relative overflow-hidden bg-tiffin-primary rounded-4xl px-7 sm:px-12 lg:px-16 py-16 lg:py-20">

            <div className="absolute -right-20 -top-24 w-80 h-80 border-45 border-white/5 rounded-full" />
            <div className="absolute -right-5 -bottom-40 w-80 h-80 border-45 border-white/5 rounded-full" />

            <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">

              <div>
                <div className="inline-flex items-center gap-2 text-white/80 text-sm font-medium mb-5">
                  <ChefHat size={19} />
                  For home cooks
                </div>

                <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white leading-tight">
                  Your cooking deserves to be shared.
                </h2>

                <p className="text-white/75 mt-6 leading-8 max-w-xl">
                  Turn your passion for cooking into an opportunity.
                  Join our community, showcase your homemade food and connect with customers.
                </p>
              </div>

              <div className="lg:text-right">
                <Link
                  to="/register"
                  className="inline-flex items-center gap-3 bg-white text-tiffin-primary px-8 py-4 rounded-full font-bold hover:bg-tiffin-secondary hover:text-white"
                >
                  Become a Provider
                  <ArrowUpRight size={20} />
                </Link>
              </div>

            </div>
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="bg-white py-20">
        <div className="max-w-3xl mx-auto px-5 text-center">

          <div className="inline-flex bg-tiffin-pink/25 p-4 rounded-full mb-6">
            <Heart size={30} className="text-tiffin-primary" />
          </div>

          <h2 className="text-3xl sm:text-4xl font-bold text-tiffin-secondary">
            Ready to find your everyday meal?
          </h2>

          <p className="text-gray-500 mt-5 leading-8">
            Discover homemade food and make your daily meals a little more special.
          </p>

          <Link
            to="/browse-food"
            className="inline-flex items-center gap-3 mt-8 bg-tiffin-primary text-white px-8 py-4 rounded-full font-semibold hover:bg-tiffin-secondary"
          >
            Explore Homemade Food
            <ArrowRight size={19} />
          </Link>

        </div>
      </section>

    </div>
  );
};

const FeatureCard = ({ icon, number, title, description }) => {
  return (
    <div className="group bg-tiffin-background border border-tiffin-pink/20 rounded-2xl p-8 hover:bg-white hover:shadow-xl hover:shadow-tiffin-secondary/5 hover:-translate-y-2 transition-all duration-300">

      <div className="flex justify-between items-center mb-9">

        <div className="bg-white text-tiffin-primary rounded-xl p-4 shadow-sm group-hover:bg-tiffin-primary group-hover:text-white transition">
          {icon}
        </div>

        <span className="text-sm font-bold text-tiffin-pink">
          {number}
        </span>

      </div>

      <h3 className="text-xl font-bold text-tiffin-secondary mb-4">
        {title}
      </h3>

      <p className="text-gray-500 leading-7 text-sm">
        {description}
      </p>

    </div>
  );
};

export default HomePage;