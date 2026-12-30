import { MapPin, Pencil, Trash2, Star } from "lucide-react";

function AddressCard({
  address,
  onEdit,
  onDelete,
  onSetDefault,
}) {
  return (
    <div
      className={`bg-white rounded-2xl border p-5 shadow-sm transition ${
        address.isDefault
          ? "border-tiffin-primary"
          : "border-gray-200"
      }`}
    >
      <div className="flex items-start justify-between gap-3">

        <div className="flex items-center gap-3">
          <div className="bg-rose-50 text-tiffin-primary p-3 rounded-xl">
            <MapPin size={21} />
          </div>

          <div>
            <h3 className="font-semibold text-tiffin-secondary capitalize">
              {address.addressType} Address
            </h3>

            {address.isDefault && (
              <span className="text-xs text-green-700 font-medium">
                Default Address
              </span>
            )}
          </div>
        </div>

        {address.isDefault && (
          <Star
            size={19}
            className="text-tiffin-orange fill-tiffin-orange"
          />
        )}
      </div>

      <div className="mt-5 space-y-1 text-sm text-gray-600">

        <p className="font-semibold text-tiffin-secondary">
          {address.fullName}
        </p>

        <p>{address.houseNumber}</p>

        {address.street && <p>{address.street}</p>}

        <p>{address.locality}</p>

        {address.landmark && (
          <p>Landmark: {address.landmark}</p>
        )}

        <p>
          {address.city}, {address.state} - {address.pincode}
        </p>

        <p className="pt-2 font-medium text-tiffin-secondary">
          Phone: {address.phone}
        </p>

      </div>

      <div className="flex flex-wrap gap-3 mt-5 pt-4 border-t border-gray-100">

        {!address.isDefault && (
          <button
            onClick={() => onSetDefault(address._id)}
            className="text-sm text-tiffin-primary font-medium hover:underline"
          >
            Set as Default
          </button>
        )}

        <button
          onClick={() => onEdit(address)}
          className="flex items-center gap-1 text-sm text-tiffin-secondary font-medium hover:text-tiffin-primary"
        >
          <Pencil size={15} />
          Edit
        </button>

        <button
          onClick={() => onDelete(address._id)}
          className="flex items-center gap-1 text-sm text-red-600 font-medium hover:text-red-700"
        >
          <Trash2 size={15} />
          Delete
        </button>

      </div>
    </div>
  );
}

export default AddressCard;