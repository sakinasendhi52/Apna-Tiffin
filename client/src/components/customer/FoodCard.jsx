import { Link } from "react-router-dom";
import {
  Clock,
  MapPin,
  Leaf,
  Heart,
  ShoppingCart,
} from "lucide-react";

const FoodCard = ({
  food,
  isFavorite = false,
  onToggleFavorite,
  favoriteLoading = false,
  onAddToCart,
  cartLoading = false,
}) => {
  const provider = food.provider || {};

  const handleFavoriteClick = (event) => {
    event.preventDefault();
    event.stopPropagation();

    if (onToggleFavorite) {
      onToggleFavorite(food._id);
    }
  };

  return (
    <div className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-lg transition-all border border-gray-100">

      {/* Food Image */}
      <div className="h-52 bg-gray-100 relative">

        <img
          src={
            food.image ||
            "https://placehold.co/600x400?text=Homemade+Food"
          }
          alt={food.name}
          className="w-full h-full object-cover"
        />

        {/* Food Type */}
        <span className="absolute top-4 left-4 bg-white px-3 py-1 rounded-full text-xs font-semibold text-tiffin-primary">
          {food.foodType?.replace("_", " ").toUpperCase()}
        </span>

        {/* Favorite Button */}
        <button
          type="button"
          onClick={handleFavoriteClick}
          disabled={favoriteLoading}
          aria-label={
            isFavorite ? "Remove from favorites" : "Add to favorites"
          }
          title={
            isFavorite ? "Remove from favorites" : "Add to favorites"
          }
          className={`absolute top-3 right-3 p-2.5 rounded-full shadow-md transition-all
            ${
              isFavorite
                ? "bg-white text-red-500"
                : "bg-white text-gray-500 hover:text-red-500"
            }
            ${favoriteLoading ? "opacity-50 cursor-not-allowed" : "hover:scale-110"}
          `}
        >
          <Heart
            size={21}
            fill={isFavorite ? "currentColor" : "none"}
          />
        </button>

      </div>

      {/* Food Details */}
      <div className="p-5">

        <div className="flex justify-between items-start gap-3">

          <h3 className="text-lg font-bold text-tiffin-secondary">
            {food.name}
          </h3>

          <span className="text-tiffin-primary font-bold whitespace-nowrap">
            ₹{food.price}
          </span>

        </div>

        <p className="text-sm text-gray-500 mt-2 line-clamp-2">
          {food.description}
        </p>

        {/* Provider Location */}
        <div className="flex items-center gap-2 text-sm text-gray-500 mt-4">
          <MapPin size={16} />

          <span>
            {provider.address?.locality ||
              provider.address?.city ||
              "Location unavailable"}
          </span>
        </div>

        {/* Preparation Time and Food Type */}
        <div className="flex items-center justify-between mt-4 text-sm text-gray-500">

          <span className="flex items-center gap-1">
            <Clock size={16} />
            {food.preparationTime} min
          </span>

          <span className="flex items-center gap-1">
            <Leaf size={16} />
            {food.foodType}
          </span>

        </div>

        {/* Add to Cart */}
        <button
          type="button"
          onClick={() => onAddToCart && onAddToCart(food._id)}
          disabled={cartLoading || !food.isAvailable}
          className="w-full flex items-center justify-center gap-2 mt-5 bg-tiffin-secondary text-white py-3 rounded-xl font-semibold hover:bg-tiffin-primary disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <ShoppingCart size={18} />

          {cartLoading
            ? "Adding..."
            : !food.isAvailable
            ? "Unavailable"
            : "Add to Cart"}
        </button>

        {/* View Details */}
        <Link
          to={`/food/${food._id}`}
          className="block text-center mt-3 border border-tiffin-primary text-tiffin-primary py-3 rounded-xl font-semibold hover:bg-tiffin-primary hover:text-white transition-all"
        >
          View Details
        </Link>

      </div>
    </div>
  );
};

export default FoodCard;