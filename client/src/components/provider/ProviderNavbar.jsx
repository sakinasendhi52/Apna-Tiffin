import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";

import {
  UtensilsCrossed,
  LayoutDashboard,
  Package,
  ClipboardList,
  Utensils,
  UserRound,
  Menu,
  X,
  LogOut,
  MessageSquare,
} from "lucide-react";

const ProviderNavbar = () => {
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const links = [
    {
      name: "Dashboard",
      path: "/provider/dashboard",
      icon: LayoutDashboard,
    },
    {
      name: "Food Items",
      path: "/provider/food-items",
      icon: Utensils,
    },
    {
      name: "Subscription Plans",
      path: "/provider/subscription-plans",
      icon: Package,
    },
    {
      name: "Subscription Requests",
      path: "/provider/subscription-requests",
      icon: ClipboardList,
    },
    {
      name: "Food Orders",
      path: "/provider/orders",
      icon: Package,
    },
    {
      name: "My Profile",
      path: "/provider/profile",
      icon: UserRound,
    },
    {
      name: "Help & Complaints",
      path: "/provider/complaints",
      icon: MessageSquare,
    },
  ];

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login", { replace: true });
  };

  const linkClass = ({ isActive }) =>
    `flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-xl px-3 py-3 text-xs xl:text-sm font-semibold transition-all duration-200 ${
      isActive
        ? "bg-rose-50 text-tiffin-primary shadow-sm"
        : "text-gray-600 hover:bg-rose-50 hover:text-tiffin-primary"
    }`;

  return (
    <nav className="sticky top-0 z-50 border-b border-rose-100 bg-white shadow-sm">
      <div className="mx-auto flex min-h-19 max-w-screen-2xl items-center justify-between gap-4 px-5 lg:px-8">

        {/* Logo */}
        <Link
          to="/provider/dashboard"
          className="flex shrink-0 items-center gap-2.5 text-tiffin-primary"
          onClick={() => setMobileMenuOpen(false)}
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-50">
            <UtensilsCrossed size={24} strokeWidth={2.4} />
          </div>

          <span className="whitespace-nowrap text-xl font-extrabold tracking-tight">
            Apna Tiffin
          </span>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden items-center justify-center gap-1 2xl:flex">
          {links.map((link) => {
            const Icon = link.icon;

            return (
              <NavLink
                key={link.path}
                to={link.path}
                className={linkClass}
              >
                <Icon size={17} strokeWidth={2} />
                <span>{link.name}</span>
              </NavLink>
            );
          })}
        </div>

        {/* Desktop Logout */}
        <button
          onClick={handleLogout}
          className="hidden shrink-0 items-center gap-2 rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-100 2xl:flex"
        >
          <LogOut size={17} />
          Logout
        </button>

        {/* Mobile Menu Button */}
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="rounded-xl bg-rose-50 p-2.5 text-tiffin-primary transition hover:bg-rose-100 2xl:hidden"
          aria-label="Toggle navigation menu"
          aria-expanded={mobileMenuOpen}
        >
          {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile Navigation */}
      {mobileMenuOpen && (
        <div className="border-t border-rose-100 bg-white px-5 py-4 shadow-lg 2xl:hidden">
          <div className="mx-auto flex max-w-screen-2xl flex-col gap-2">
            {links.map((link) => {
              const Icon = link.icon;

              return (
                <NavLink
                  key={link.path}
                  to={link.path}
                  onClick={() => setMobileMenuOpen(false)}
                  className={linkClass}
                >
                  <Icon size={18} />
                  <span>{link.name}</span>
                </NavLink>
              );
            })}

            <div className="my-1 border-t border-gray-100" />

            <button
              onClick={handleLogout}
              className="flex items-center gap-2 rounded-xl px-3 py-3 text-left text-sm font-semibold text-red-600 transition hover:bg-red-50"
            >
              <LogOut size={18} />
              Logout
            </button>
          </div>
        </div>
      )}
    </nav>
  );
};

export default ProviderNavbar;