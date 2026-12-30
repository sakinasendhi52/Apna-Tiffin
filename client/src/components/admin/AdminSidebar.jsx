import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  ShieldCheck,
  Utensils,
  ClipboardList,
  Package,
  MessageSquareWarning,
  Menu,
  X,
  LogOut,
  ChefHat,
  ChevronRight,
} from "lucide-react";

const AdminSidebar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();

  const navigationLinks = [
    {
      name: "Dashboard",
      path: "/admin/dashboard",
      icon: LayoutDashboard,
    },
    {
      name: "Provider Verification",
      path: "/admin/verifications",
      icon: ShieldCheck,
    },
    {
      name: "Food Categories",
      path: "/admin/categories",
      icon: Utensils,
    },
    {
      name: "Food Moderation",
      path: "/admin/food-items",
      icon: ChefHat,
    },
    {
      name: "User Management",
      path: "/admin/users",
      icon: Users,
    },
    {
      name: "Order Management",
      path: "/admin/orders",
      icon: ClipboardList,
    },
    {
      name: "Subscriptions",
      path: "/admin/subscriptions",
      icon: Package,
    },
    {
      name: "Complaints",
      path: "/admin/complaints",
      icon: MessageSquareWarning,
    },
  ];

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  const closeSidebar = () => setIsOpen(false);

  return (
    <>
      {/* Mobile Header */}
      <div className="sticky top-0 z-40 flex items-center justify-between border-b border-gray-100 bg-white px-4 py-3 md:hidden">
        <div className="flex items-center gap-2">
          <div className="rounded-xl bg-tiffin-primary p-2 text-white">
            <Utensils size={19} />
          </div>

          <div>
            <h2 className="font-extrabold text-tiffin-secondary">
              Apna Tiffin
            </h2>
            <p className="text-[10px] font-semibold uppercase tracking-wider text-tiffin-primary">
              Admin Panel
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className="rounded-lg border border-gray-200 p-2 text-tiffin-secondary"
          aria-label="Toggle admin navigation"
        >
          {isOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {/* Mobile Overlay */}
      {isOpen && (
        <button
          type="button"
          aria-label="Close navigation"
          onClick={closeSidebar}
          className="fixed inset-0 z-40 bg-black/40 md:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-gray-100 bg-white shadow-xl transition-transform duration-300 md:sticky md:top-0 md:h-screen md:translate-x-0 md:shadow-none ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Logo */}
        <div className="flex items-center gap-3 border-b border-gray-100 px-6 py-6">
          <div className="rounded-2xl bg-tiffin-primary p-3 text-white shadow-lg shadow-tiffin-primary/20">
            <Utensils size={23} />
          </div>

          <div>
            <h1 className="text-xl font-extrabold text-tiffin-secondary">
              Apna Tiffin
            </h1>
            <p className="text-xs font-bold uppercase tracking-widest text-tiffin-primary">
              Admin Panel
            </p>
          </div>
        </div>

        {/* Navigation */}
        <div className="flex-1 overflow-y-auto px-4 py-6">
          <p className="mb-4 px-3 text-[11px] font-bold uppercase tracking-widest text-gray-400">
            Main Navigation
          </p>

          <nav className="space-y-1.5">
            {navigationLinks.map((link) => {
              const Icon = link.icon;

              return (
                <NavLink
                  key={link.path}
                  to={link.path}
                  onClick={closeSidebar}
                  className={({ isActive }) =>
                    `group flex items-center justify-between rounded-xl px-3 py-3 text-sm font-semibold transition-all ${
                      isActive
                        ? "bg-tiffin-primary text-white shadow-md shadow-tiffin-primary/20"
                        : "text-gray-600 hover:bg-tiffin-pink/20 hover:text-tiffin-primary"
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <span className="flex items-center gap-3">
                        <Icon size={19} />
                        {link.name}
                      </span>

                      {isActive && <ChevronRight size={17} />}
                    </>
                  )}
                </NavLink>
              );
            })}
          </nav>
        </div>

        {/* Bottom Section */}
        <div className="border-t border-gray-100 p-4">
          <div className="mb-3 rounded-xl bg-tiffin-background p-4">
            <p className="text-xs font-bold text-tiffin-secondary">
              Administration
            </p>
            <p className="mt-1 text-xs text-gray-500">
              Manage your Apna Tiffin marketplace.
            </p>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-bold text-red-500 transition hover:bg-red-50"
          >
            <LogOut size={19} />
            Logout
          </button>
        </div>
      </aside>
    </>
  );
};

export default AdminSidebar;