import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  Minus,
  Plus,
  ShoppingCart,
  Trash2,
  Store,
  LoaderCircle,
  AlertCircle,
  ShoppingBag,
} from "lucide-react";

import api from "../../services/api";

function CartPage() {
  const [cart, setCart] = useState({
    providerProfile: null,
    items: [],
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [busyIds, setBusyIds] = useState([]);
  const [clearingCart, setClearingCart] = useState(false);

  // Fetch customer's cart
  const fetchCart = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/cart");

      if (response.data.success) {
        setCart(
          response.data.data || {
            providerProfile: null,
            items: [],
          }
        );
      } else {
        throw new Error(
          response.data.message || "Unable to load your cart."
        );
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to load your cart."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCart();
  }, []);

  // Calculate cart subtotal
  const subtotal = (cart.items || []).reduce((total, item) => {
    const food = item.foodItem;

    if (!food) {
      return total;
    }

    return total + Number(food.price || 0) * item.quantity;
  }, 0);

  const total = subtotal;

  // Update quantity
  const updateQuantity = async (foodItemId, quantity) => {
    if (busyIds.includes(foodItemId)) {
      return;
    }

    try {
      setError("");
      setSuccessMessage("");

      setBusyIds((previous) => [...previous, foodItemId]);

      const response = await api.patch(
        `/cart/items/${foodItemId}`,
        { quantity }
      );

      if (response.data.success) {
        setCart(response.data.data);

        setSuccessMessage("Cart quantity updated successfully.");
      } else {
        throw new Error(
          response.data.message || "Unable to update quantity."
        );
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to update cart quantity."
      );
    } finally {
      setBusyIds((previous) =>
        previous.filter((id) => id !== foodItemId)
      );
    }
  };

  // Remove an individual item
  const removeItem = async (foodItemId) => {
    if (busyIds.includes(foodItemId)) {
      return;
    }

    try {
      setError("");
      setSuccessMessage("");

      setBusyIds((previous) => [...previous, foodItemId]);

      const response = await api.delete(
        `/cart/items/${foodItemId}`
      );

      if (response.data.success) {
        setCart(response.data.data);

        setSuccessMessage("Food item removed from your cart.");
      } else {
        throw new Error(
          response.data.message || "Unable to remove food item."
        );
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to remove food item."
      );
    } finally {
      setBusyIds((previous) =>
        previous.filter((id) => id !== foodItemId)
      );
    }
  };

  // Clear entire cart
  const handleClearCart = async () => {
    if (clearingCart) {
      return;
    }

    const confirmed = window.confirm(
      "Are you sure you want to remove all items from your cart?"
    );

    if (!confirmed) {
      return;
    }

    try {
      setError("");
      setSuccessMessage("");
      setClearingCart(true);

      const response = await api.delete("/cart");

      if (response.data.success) {
        setCart({
          providerProfile: null,
          items: [],
        });

        setSuccessMessage("Your cart has been cleared.");
      } else {
        throw new Error(
          response.data.message || "Unable to clear cart."
        );
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to clear your cart."
      );
    } finally {
      setClearingCart(false);
    }
  };

  // Loading screen
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-tiffin-background">
        <div className="text-center">
          <LoaderCircle
            size={40}
            className="animate-spin text-tiffin-primary mx-auto mb-3"
          />

          <p className="text-tiffin-secondary font-medium">
            Loading your cart...
          </p>
        </div>
      </div>
    );
  }

  // Error screen
  if (error && !cart.items?.length) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-tiffin-background px-4">
        <div className="bg-white rounded-2xl shadow-md p-8 text-center max-w-md">
          <AlertCircle
            size={42}
            className="text-red-500 mx-auto mb-4"
          />

          <h2 className="text-xl font-bold text-tiffin-secondary mb-3">
            Unable to Load Cart
          </h2>

          <p className="text-gray-500 mb-6">{error}</p>

          <button
            onClick={fetchCart}
            className="bg-tiffin-primary text-white px-6 py-3 rounded-xl font-semibold"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-tiffin-background py-10 px-4">
      <div className="max-w-6xl mx-auto">

        {/* Header */}
        <div className="mb-8">
          <Link
            to="/browse-food"
            className="inline-flex items-center gap-2 text-tiffin-primary font-semibold mb-4 hover:text-tiffin-orange"
          >
            <ArrowLeft size={18} />
            Continue Shopping
          </Link>

          <h1 className="text-3xl md:text-4xl font-bold text-tiffin-secondary flex items-center gap-3">
            <ShoppingCart size={32} />
            My Cart
          </h1>

          <p className="text-gray-500 mt-2">
            Review your selected homemade meals.
          </p>
        </div>

        {/* Messages */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-600 p-4 rounded-xl mb-6">
            {error}
          </div>
        )}

        {successMessage && (
          <div className="bg-green-50 border border-green-200 text-green-700 p-4 rounded-xl mb-6">
            {successMessage}
          </div>
        )}

        {/* Empty Cart */}
        {!cart.items || cart.items.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-sm p-10 text-center">
            <ShoppingCart
              size={60}
              className="text-tiffin-primary mx-auto mb-5"
            />

            <h2 className="text-2xl font-bold text-tiffin-secondary mb-3">
              Your Cart is Empty
            </h2>

            <p className="text-gray-500 mb-6">
              You haven't added any food items to your cart yet.
            </p>

            <Link
              to="/browse-food"
              className="inline-flex items-center gap-2 bg-tiffin-primary text-white px-6 py-3 rounded-xl font-semibold hover:bg-tiffin-secondary"
            >
              <ShoppingBag size={19} />
              Browse Food
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

            {/* Cart Items */}
            <div className="lg:col-span-2 space-y-5">

              {/* Provider */}
              {cart.providerProfile && (
                <div className="bg-white rounded-2xl p-5 shadow-sm flex items-center gap-3">
                  <Store
                    size={23}
                    className="text-tiffin-primary"
                  />

                  <div>
                    <p className="text-sm text-gray-500">
                      Food Provider
                    </p>

                    <p className="font-bold text-tiffin-secondary">
                      {cart.providerProfile.businessName}
                    </p>
                  </div>
                </div>
              )}

              {/* Items */}
              {cart.items.map((item) => {
                const food = item.foodItem;

                if (!food) {
                  return null;
                }

                const foodId = String(food._id);

                const isBusy = busyIds.includes(foodId);

                const maxQuantity = Math.min(
                  Number(food.dailyCapacity) || 50,
                  50
                );

                const itemSubtotal =
                  Number(food.price || 0) * item.quantity;

                return (
                  <div
                    key={foodId}
                    className="bg-white rounded-2xl p-5 shadow-sm"
                  >
                    <div className="flex flex-col sm:flex-row gap-5">

                      {/* Food Image */}
                      <img
                        src={food.image}
                        alt={food.name}
                        className="w-full sm:w-32 h-32 object-cover rounded-xl"
                      />

                      {/* Food Details */}
                      <div className="flex-1">

                        <h3 className="text-lg font-bold text-tiffin-secondary">
                          {food.name}
                        </h3>

                        <p className="text-tiffin-primary font-bold text-lg mt-2">
                          ₹{food.price}
                        </p>

                        <p className="text-sm text-gray-500 mt-1">
                          Subtotal: ₹{itemSubtotal}
                        </p>

                        {/* Quantity Controls */}
                        <div className="flex items-center gap-3 mt-4">

                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(
                                foodId,
                                item.quantity - 1
                              )
                            }
                            disabled={
                              item.quantity <= 1 || isBusy
                            }
                            className="w-9 h-9 rounded-lg border border-gray-200 flex items-center justify-center text-tiffin-primary disabled:opacity-40"
                          >
                            <Minus size={17} />
                          </button>

                          <span className="font-bold text-lg w-6 text-center">
                            {item.quantity}
                          </span>

                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(
                                foodId,
                                item.quantity + 1
                              )
                            }
                            disabled={
                              item.quantity >= maxQuantity ||
                              isBusy
                            }
                            className="w-9 h-9 rounded-lg border border-gray-200 flex items-center justify-center text-tiffin-primary disabled:opacity-40"
                          >
                            <Plus size={17} />
                          </button>

                          {isBusy && (
                            <LoaderCircle
                              size={18}
                              className="animate-spin text-tiffin-primary"
                            />
                          )}
                        </div>
                      </div>

                      {/* Remove Item */}
                      <div className="flex sm:flex-col justify-end">
                        <button
                          type="button"
                          onClick={() => removeItem(foodId)}
                          disabled={isBusy}
                          className="flex items-center gap-2 text-red-500 hover:text-red-700 font-semibold text-sm disabled:opacity-40"
                        >
                          <Trash2 size={17} />
                          Remove
                        </button>
                      </div>

                    </div>
                  </div>
                );
              })}

              {/* Clear Cart */}
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={handleClearCart}
                  disabled={clearingCart || busyIds.length > 0}
                  className="flex items-center gap-2 text-red-500 hover:text-red-700 font-semibold disabled:opacity-40"
                >
                  {clearingCart ? (
                    <LoaderCircle
                      size={18}
                      className="animate-spin"
                    />
                  ) : (
                    <Trash2 size={18} />
                  )}

                  Clear Cart
                </button>
              </div>

            </div>

            {/* Order Summary */}
            <div>
              <div className="bg-white rounded-2xl p-6 shadow-sm sticky top-24">

                <h2 className="text-xl font-bold text-tiffin-secondary mb-6">
                  Cart Summary
                </h2>

                <div className="space-y-4 text-sm">

                  <div className="flex justify-between text-gray-600">
                    <span>Total Items</span>

                    <span>
                      {cart.items.reduce(
                        (sum, item) => sum + item.quantity,
                        0
                      )}
                    </span>
                  </div>

                  <div className="flex justify-between text-gray-600">
                    <span>Subtotal</span>

                    <span>₹{subtotal}</span>
                  </div>

                  <div className="flex justify-between text-gray-600">
                    <span>Delivery Fee</span>

                    <span>Calculated at checkout</span>
                  </div>

                  <div className="border-t border-gray-200 pt-4 flex justify-between font-bold text-lg text-tiffin-secondary">
                    <span>Total</span>

                    <span>₹{total}</span>
                  </div>

                </div>

                <div className="mt-6 bg-tiffin-pink/10 rounded-xl p-4">
                  <p className="text-sm text-tiffin-secondary">
                    Your cart is saved to your account. You can return
                    anytime to continue shopping.
                  </p>
                </div>
                <Link
                  to="/cart/checkout"
                  className="w-full mt-6 bg-tiffin-primary text-white py-4 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-tiffin-secondary"
                >
                  <ShoppingBag size={20} />
                  Proceed to Checkout
                </Link>

                <Link
                  to="/browse-food"
                  className="w-full mt-3 border border-gray-200 text-tiffin-secondary py-3 rounded-xl font-semibold flex items-center justify-center hover:bg-gray-50"
                >
                  Continue Shopping
                </Link>
              </div>
            </div>

          </div>
        )}

      </div>
    </div>
  );
}

export default CartPage;