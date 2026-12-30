import { Outlet } from "react-router-dom";
import ProviderNavbar from "../components/provider/ProviderNavbar";

const ProviderLayout = () => {
  return (
    <div className="min-h-screen bg-tiffin-background">
      <ProviderNavbar />

      <main>
        <Outlet />
      </main>

      <footer className="border-t border-gray-100 bg-white px-4 py-5 text-center text-sm text-gray-500">
        © {new Date().getFullYear()} Apna Tiffin. All rights reserved.
      </footer>
    </div>
  );
};

export default ProviderLayout;