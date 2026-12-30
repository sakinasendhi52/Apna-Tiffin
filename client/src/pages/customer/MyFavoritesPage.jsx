import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Heart, ShoppingBag, UtensilsCrossed, Trash2 } from "lucide-react";

import api from "../../services/api";

const MyFavoritesPage = () => {
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [removingId, setRemovingId] = useState("");

  // Fetch favorites
  const fetchFavorites = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/favorites");

      if (response.data.success) {
        setFavorites(response.data.data || []);
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load your favorite food items."
      );
    } finally {
      setLoading(false);
    }
  };

  // Remove favorite
  const handleRemoveFavorite = async (foodItemId) => {
    try {
      setRemovingId(foodItemId);

      await api.delete(`/favorites/${foodItemId}`);

      setFavorites((prev) =>
        prev.filter(
          (favorite) =>
            String(favorite.foodItem?._id || favorite.foodItem) !==
            String(foodItemId)
        )
      );
    } catch (err) {
      alert(
        err.response?.data?.message ||
          "Unable to remove this food from favorites."
      );
    } finally {
      setRemovingId("");
    }
  };

  // Initial loading
  useEffect(() => {
    fetchFavorites();
  }, []);

  return (
    <div className="min-h-screen bg-tiffin-background">

      {/* Header */}
      <section className="bg-tiffin-secondary text-white py-14 px-5">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center gap-3 mb-3">
            <Heart size={32} className="text-tiffin-pink" />

            <h1 className="text-3xl md:text-4xl font-bold">
              My Favorites
            </h1>
          </div>

          <p className="text-white/75">
            Your saved homemade food, all in one place.
          </p>
        </div>
      </section>

      {/* Main Content */}
      <section className="max-w-7xl mx-auto px-5 py-12">

        {/* Favorite Count */}
        {!loading && !error && (
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-tiffin-secondary">
              Saved Food Items
            </h2>

            <p className="text-gray-500 mt-2">
              {favorites.length} favorite
              {favorites.length !== 1 ? "s" : ""}
            </p>
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div className="text-center py-20 text-tiffin-primary">
            Loading your favorites...
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="bg-red-50 text-red-600 p-6 rounded-xl text-center">
            <p>{error}</p>

            <button
              onClick={fetchFavorites}
              className="mt-4 font-semibold underline"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Empty Favorites */}
        {!loading && !error && favorites.length === 0 && (
          <div className="bg-white rounded-2xl shadow-sm p-10 md:p-16 text-center">

            <div className="w-20 h-20 rounded-full bg-pink-50 flex items-center justify-center mx-auto">
              <Heart size={38} className="text-tiffin-primary" />
            </div>

            <h2 className="text-2xl font-bold text-tiffin-secondary mt-6">
              No Favorites Yet
            </h2>

            <p className="text-gray-500 mt-3 max-w-md mx-auto">
              You haven't saved any food items yet. Explore homemade
              meals and add your favorites here.
            </p>

            <Link
              to="/browse-food"
              className="inline-flex items-center gap-2 mt-7 bg-tiffin-primary text-white px-7 py-3 rounded-xl font-semibold hover:bg-tiffin-secondary"
            >
              <ShoppingBag size={18} />
              Explore Food
            </Link>

          </div>
        )}

        {/* Favorites Grid */}
        {!loading && !error && favorites.length > 0 && (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-7">

            {favorites.map((favorite) => {
              const food = favorite.foodItem;

              if (!food || typeof food !== "object") {
                return null;
              }

              const provider = food.provider || {};

              return (
                <div
                  key={favorite._id}
                  className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-lg transition-all border border-gray-100"
                >

                  {/* Image */}
                  <div className="h-48 bg-gray-100 relative">

                    <img
                      src={
                        food.image ||
                        "https://placehold.co/600x400?text=Homemade+Food"
                      }
                      alt={food.name}
                      className="w-full h-full object-cover"
                    />

                    <span className="absolute top-3 left-3 bg-white px-3 py-1 rounded-full text-xs font-semibold text-tiffin-primary">
                      {food.foodType?.replace("_", " ").toUpperCase()}
                    </span>

                    <button
                      type="button"
                      onClick={() => handleRemoveFavorite(food._id)}
                      disabled={removingId === food._id}
                      title="Remove from favorites"
                      aria-label="Remove from favorites"
                      className="absolute top-3 right-3 p-2.5 rounded-full bg-white text-red-500 shadow-md hover:scale-110 disabled:opacity-50"
                    >
                      <Trash2 size={19} />
                    </button>

                  </div>

                  {/* Food Details */}
                  <div className="p-5">

                    <div className="flex justify-between items-start gap-2">
                      <h3 className="font-bold text-lg text-tiffin-secondary">
                        {food.name}
                      </h3>

                      <span className="text-tiffin-primary font-bold whitespace-nowrap">
                        ₹{food.price}
                      </span>
                    </div>

                    <p className="text-sm text-gray-500 mt-2 line-clamp-2">
                      {food.description}
                    </p>

                    <p className="text-sm text-gray-500 mt-3">
                      Provider:{" "}
                      <span className="font-medium text-tiffin-secondary">
                        {provider.businessName || "Home Cook"}
                      </span>
                    </p>

                    <div className="flex items-center gap-2 mt-4">

                      <Link
                        to={`/food/${food._id}`}
                        className="flex-1 text-center bg-tiffin-primary text-white py-3 rounded-xl font-semibold hover:bg-tiffin-secondary"
                      >
                        View Details
                      </Link>

                    </div>

                  </div>
                </div>
              );
            })}

          </div>
        )}

        {/* Browse More */}
        {!loading && !error && favorites.length > 0 && (
          <div className="text-center mt-12">
            <Link
              to="/browse-food"
              className="inline-flex items-center gap-2 text-tiffin-primary font-semibold hover:text-tiffin-orange"
            >
              <UtensilsCrossed size={18} />
              Explore More Homemade Food
            </Link>
          </div>
        )}

      </section>
    </div>
  );
};

export default MyFavoritesPage;