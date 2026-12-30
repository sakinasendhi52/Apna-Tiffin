import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";

import {
  Menu,
  X,
  UtensilsCrossed,
  UserCircle,
  ChevronDown,
  LogOut,
  User,
  MapPin,
  LayoutDashboard,
  Heart,
  Package,
  ClipboardList,
  CalendarDays,
  ShoppingCart,
  MessageSquare
} from "lucide-react";

function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();

  const token = localStorage.getItem("token");

  let user = null;

  try {
    user = JSON.parse(localStorage.getItem("user"));
  } catch {
    user = null;
  }

  const isLoggedIn = Boolean(token && user);
  const userRole = user?.role;

  const closeMenus = () => {
    setMobileMenuOpen(false);
    setAccountMenuOpen(false);
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    closeMenus();
    navigate("/login");
  };

  const getNavLinkClass = (path) => {
    const isActive =
      location.pathname === path ||
      (path !== "/" && location.pathname.startsWith(path + "/"));

    return `font-medium transition-colors duration-200 hover:text-tiffin-primary ${
      isActive
        ? "font-bold text-tiffin-primary"
        : "text-tiffin-secondary"
    }`;
  };

  const customerLinks = [
    {
      label: "Dashboard",
      path: "/customer/dashboard",
      icon: LayoutDashboard,
    },
    {
      label: "My Orders",
      path: "/my-orders",
      icon: Package,
    },
    {
      label: "My Subscriptions",
      path: "/my-subscriptions",
      icon: CalendarDays,
    },
    {
      label: "My Profile",
      path: "/profile",
      icon: User,
    },
    {
      label: "Manage Addresses",
      path: "/profile/addresses",
      icon: MapPin,
    },
    {
      label: "My Favorites",
      path: "/favorites",
      icon: Heart,
    },
    {
      label: "Help & Complaints",
      path: "/complaints",
      icon: MessageSquare,
    },
  ];

  const getAccountLinks = () => {
    if (userRole === "customer") {
      return customerLinks;
    }

    if (userRole === "provider") {
      return [
        {
          label: "Provider Dashboard",
          path: "/provider/dashboard",
          icon: LayoutDashboard,
        },
        {
          label: "Subscription Plans",
          path: "/provider/subscription-plans",
          icon: ClipboardList,
        },
        {
          label: "Food Orders & Subscriptions",
          path: "/provider/orders",
          icon: Package,
        },
      ];
    }

    if (userRole === "admin") {
      return [
        {
          label: "Admin Dashboard",
          path: "/admin/dashboard",
          icon: LayoutDashboard,
        },
      ];
    }

    return [];
  };

  const accountLinks = getAccountLinks();

  return (
    <nav className="sticky top-0 z-50 border-b border-gray-100 bg-white shadow-sm">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">

        {/* LOGO */}
        <Link
          to="/"
          onClick={closeMenus}
          className="flex items-center gap-2"
        >
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-tiffin-primary text-white">
            <UtensilsCrossed size={23} />
          </div>

          <div>
            <h1 className="text-xl font-extrabold text-tiffin-primary sm:text-2xl">
              Apna Tiffin
            </h1>

            <p className="text-[10px] tracking-wider text-tiffin-secondary sm:text-xs">
              HOMEMADE FOOD, MADE WITH LOVE
            </p>
          </div>
        </Link>

        {/* DESKTOP NAVIGATION */}
        <div className="hidden items-center gap-7 lg:flex">
          <Link to="/" className={getNavLinkClass("/")}>
            Home
          </Link>

          <Link
            to="/browse-food"
            className={getNavLinkClass("/browse-food")}
          >
            Browse Food
          </Link>

          <Link
            to="/discover-providers"
            className={getNavLinkClass("/discover-providers")}
          >
            Discover Providers
          </Link>

          <Link
            to="/subscription-plans"
            className={getNavLinkClass("/subscription-plans")}
          >
            Subscription Plans
          </Link>

          {/* PROVIDER FOOD ORDERS LINK */}
          {isLoggedIn && userRole === "provider" && (
            <Link
              to="/provider/orders"
              className={getNavLinkClass("/provider/orders")}
            >
              <span className="flex items-center gap-2">
                <Package size={19} />
                Food Orders
              </span>
            </Link>
          )}

          {/* CUSTOMER CART */}
          {isLoggedIn && userRole === "customer" && (
            <Link
              to="/cart"
              className={getNavLinkClass("/cart")}
            >
              <span className="flex items-center gap-2">
                <ShoppingCart size={19} />
                Cart
              </span>
            </Link>
          )}
        </div>

        {/* DESKTOP ACCOUNT */}
        <div className="hidden items-center gap-4 lg:flex">
          {!isLoggedIn ? (
            <>
              <Link
                to="/login"
                className="font-semibold text-tiffin-primary transition hover:text-tiffin-secondary"
              >
                Login
              </Link>

              <Link
                to="/register"
                className="rounded-xl bg-tiffin-primary px-5 py-2.5 font-semibold text-white shadow-sm transition hover:bg-tiffin-secondary"
              >
                Get Started
              </Link>
            </>
          ) : (
            <div className="relative">
              <button
                onClick={() => setAccountMenuOpen(!accountMenuOpen)}
                className="flex items-center gap-2 rounded-xl border border-gray-200 px-4 py-2.5 transition hover:border-tiffin-primary"
              >
                <UserCircle
                  size={21}
                  className="text-tiffin-primary"
                />

                <span className="max-w-32 truncate font-semibold text-tiffin-secondary">
                  {user?.name || "My Account"}
                </span>

                <ChevronDown
                  size={17}
                  className={`transition ${
                    accountMenuOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {accountMenuOpen && (
                <div className="absolute right-0 mt-3 w-60 overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-xl">
                  <div className="border-b border-gray-100 bg-tiffin-background px-4 py-4">
                    <p className="font-bold text-tiffin-secondary">
                      {user?.name}
                    </p>

                    <p className="mt-1 text-xs capitalize text-gray-500">
                      {userRole} Account
                    </p>
                  </div>

                  <div className="p-2">
                    {accountLinks.map((item) => {
                      const Icon = item.icon;

                      return (
                        <Link
                          key={item.path}
                          to={item.path}
                          onClick={closeMenus}
                          className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-gray-700 transition hover:bg-tiffin-background hover:text-tiffin-primary"
                        >
                          <Icon size={17} />
                          {item.label}
                        </Link>
                      );
                    })}

                    <button
                      onClick={handleLogout}
                      className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-red-600 transition hover:bg-red-50"
                    >
                      <LogOut size={17} />
                      Logout
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* MOBILE MENU BUTTON */}
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="rounded-lg p-2 text-tiffin-primary transition hover:bg-tiffin-background lg:hidden"
          aria-label="Toggle navigation menu"
        >
          {mobileMenuOpen ? (
            <X size={27} />
          ) : (
            <Menu size={27} />
          )}
        </button>
      </div>

      {/* MOBILE NAVIGATION */}
      {mobileMenuOpen && (
        <div className="border-t border-gray-100 bg-white px-5 py-5 lg:hidden">
          <div className="flex flex-col gap-4">
            <Link
              to="/"
              onClick={closeMenus}
              className={getNavLinkClass("/")}
            >
              Home
            </Link>

            <Link
              to="/browse-food"
              onClick={closeMenus}
              className={getNavLinkClass("/browse-food")}
            >
              Browse Food
            </Link>

            <Link
              to="/discover-providers"
              onClick={closeMenus}
              className={getNavLinkClass("/discover-providers")}
            >
              Discover Providers
            </Link>

            <Link
              to="/subscription-plans"
              onClick={closeMenus}
              className={getNavLinkClass("/subscription-plans")}
            >
              Subscription Plans
            </Link>

            {/* MOBILE PROVIDER FOOD ORDERS LINK */}
            {isLoggedIn && userRole === "provider" && (
              <Link
                to="/provider/orders"
                onClick={closeMenus}
                className={getNavLinkClass("/provider/orders")}
              >
                <span className="flex items-center gap-2">
                  <Package size={19} />
                  Food Orders
                </span>
              </Link>
            )}

            {/* MOBILE CUSTOMER CART */}
            {isLoggedIn && userRole === "customer" && (
              <Link
                to="/cart"
                onClick={closeMenus}
                className={getNavLinkClass("/cart")}
              >
                <span className="flex items-center gap-2">
                  <ShoppingCart size={19} />
                  Cart
                </span>
              </Link>
            )}

            <div className="my-1 border-t border-gray-100" />

            {!isLoggedIn ? (
              <>
                <Link
                  to="/login"
                  onClick={closeMenus}
                  className="font-semibold text-tiffin-primary"
                >
                  Login
                </Link>

                <Link
                  to="/register"
                  onClick={closeMenus}
                  className="rounded-xl bg-tiffin-primary px-5 py-3 text-center font-semibold text-white"
                >
                  Get Started
                </Link>
              </>
            ) : (
              <>
                <div className="flex items-center gap-3 rounded-xl bg-tiffin-background p-3">
                  <UserCircle
                    size={30}
                    className="text-tiffin-primary"
                  />

                  <div>
                    <p className="font-bold text-tiffin-secondary">
                      {user?.name}
                    </p>

                    <p className="text-xs capitalize text-gray-500">
                      {userRole} Account
                    </p>
                  </div>
                </div>

                {accountLinks.map((item) => {
                  const Icon = item.icon;

                  return (
                    <Link
                      key={item.path}
                      to={item.path}
                      onClick={closeMenus}
                      className="flex items-center gap-3 font-medium text-tiffin-secondary"
                    >
                      <Icon
                        size={19}
                        className="text-tiffin-primary"
                      />

                      {item.label}
                    </Link>
                  );
                })}

                <button
                  onClick={handleLogout}
                  className="flex items-center gap-3 font-semibold text-red-600"
                >
                  <LogOut size={19} />
                  Logout
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}

export default Navbar;