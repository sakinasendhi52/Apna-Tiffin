import { Outlet } from "react-router-dom";
import AdminSidebar from "../components/admin/AdminSidebar";

const AdminLayout = () => {
  return (
    <div className="min-h-screen bg-tiffin-background md:flex">
      <AdminSidebar />

      <div className="min-w-0 flex-1">
        <main className="min-h-screen">
          <Outlet />
        </main>

        <footer className="border-t border-gray-100 bg-white px-5 py-4 text-center text-sm text-gray-500">
          © {new Date().getFullYear()} Apna Tiffin. Admin Dashboard.
        </footer>
      </div>
    </div>
  );
};

export default AdminLayout;