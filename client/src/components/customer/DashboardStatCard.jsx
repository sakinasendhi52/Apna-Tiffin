import { ArrowUpRight } from "lucide-react";

function DashboardStatCard({ title, value, description, icon: Icon, link }) {
  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
      <div className="flex items-start justify-between">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-rose-50 text-tiffin-primary">
          <Icon size={24} />
        </div>

        {link && (
          <a
            href={link}
            className="text-gray-400 hover:text-tiffin-primary"
          >
            <ArrowUpRight size={20} />
          </a>
        )}
      </div>

      <h3 className="mt-5 text-2xl font-bold text-tiffin-secondary">
        {value}
      </h3>

      <p className="mt-1 font-semibold text-gray-700">{title}</p>

      <p className="mt-2 text-sm text-gray-500">{description}</p>
    </div>
  );
}

export default DashboardStatCard;