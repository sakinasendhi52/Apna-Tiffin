import { useEffect, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import {
  ArrowLeft,
  Minus,
  Plus,
  MapPin,
  Truck,
  Store,
  ShoppingBag,
  Clock,
  AlertCircle,
  LoaderCircle,
} from "lucide-react";

import api from "../../services/api";

function CheckoutPage() {
  const { foodItemId } = useParams();
  const navigate = useNavigate();

  const [food, setFood] = useState(null);
  const [addresses, setAddresses] = useState([]);

  const [quantity, setQuantity] = useState(1);
  const [fulfillmentType, setFulfillmentType] = useState("delivery");
  const [selectedAddress, setSelectedAddress] = useState("");

  const [paymentMethod, setPaymentMethod] = useState("cash");

  const [loading, setLoading] = useState(true);
  const [placingOrder, setPlacingOrder] = useState(false);
  const [error, setError] = useState("");

  // Fetch food details and customer addresses
  useEffect(() => {
    const fetchCheckoutData = async () => {
      try {
        setLoading(true);
        setError("");

        const [foodResponse, addressResponse] = await Promise.all([
          api.get(`/food/${foodItemId}`),
          api.get("/users/addresses"),
        ]);

        if (foodResponse.data.success) {
          const foodData =
            foodResponse.data.foodItem || foodResponse.data.data;

          if (!foodData) {
            throw new Error("Food item details were not found.");
          }

          setFood(foodData);
        } else {
          throw new Error(
            foodResponse.data.message || "Unable to load food details."
          );
        }

        if (addressResponse.data.success) {
          const addressList = addressResponse.data.data || [];

          setAddresses(addressList);

          const defaultAddress = addressList.find(
            (address) => address.isDefault
          );

          if (defaultAddress) {
            setSelectedAddress(defaultAddress._id);
          } else if (addressList.length > 0) {
            setSelectedAddress(addressList[0]._id);
          }
        }
      } catch (err) {
        setError(
          err.response?.data?.message ||
           err.message ||
            "Unable to load checkout details."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchCheckoutData();
  }, [foodItemId]);

  // Provider details
  const provider = food?.provider;

  // Price calculation
  const subtotal = food ? food.price * quantity : 0;
  const deliveryFee = 0;
  const total = subtotal + deliveryFee;

  // Quantity controls
  const increaseQuantity = () => {
    if (food && quantity < (Number(food.dailyCapacity) || 50)) {
        setQuantity((previous) => previous + 1);
      }
    };

  const decreaseQuantity = () => {
    setQuantity((previous) => Math.max(1, previous - 1));
  };

  // Place order
  const handlePlaceOrder = async () => {
    try {
      setError("");

      if (!food) {
        setError("Food item not found.");
        return;
      }

      if (fulfillmentType === "delivery" && !selectedAddress) {
        setError("Please select a delivery address.");
        return;
      }

      setPlacingOrder(true);

      const orderData = {
        foodItemId: food._id,
        quantity,
        fulfillmentType,
        paymentMethod,
        ...(fulfillmentType === "delivery" && {
          addressId: selectedAddress,
        }),
      };

      const response = await api.post("/orders", orderData);

      if (response.data.success) {
        const order = response.data.data;

        navigate(`/orders/${order._id}`, {
          state: {
            order,
            successMessage: "Your order has been placed successfully!",
          },
        });
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to place your order. Please try again."
      );
    } finally {
      setPlacingOrder(false);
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
            Preparing your checkout...
          </p>
        </div>
      </div>
    );
  }

  // Error screen
  if (error && !food) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-tiffin-background px-4">
        <div className="bg-white rounded-2xl shadow-md p-8 text-center max-w-md">
          <AlertCircle
            size={42}
            className="text-red-500 mx-auto mb-4"
          />

          <h2 className="text-xl font-bold text-tiffin-secondary mb-3">
            Checkout Unavailable
          </h2>

          <p className="text-gray-500 mb-6">{error}</p>

          <Link
            to="/browse-food"
            className="bg-tiffin-primary text-white px-6 py-3 rounded-xl inline-block"
          >
            Browse Food
          </Link>
        </div>
      </div>
    );
  }

  const canDeliver = provider?.deliveryAvailable === true;
  const canPickup = provider?.pickupAvailable === true;

  return (
    <div className="min-h-screen bg-tiffin-background py-10 px-4">
      <div className="max-w-6xl mx-auto">

        {/* Header */}
        <div className="mb-8">
          <Link
            to={`/food/${foodItemId}`}
            className="inline-flex items-center gap-2 text-tiffin-primary font-semibold mb-4 hover:text-tiffin-orange"
          >
            <ArrowLeft size={18} />
            Back to Food Details
          </Link>

          <h1 className="text-3xl md:text-4xl font-bold text-tiffin-secondary">
            Complete Your Order
          </h1>

          <p className="text-gray-500 mt-2">
            Fresh homemade food is just a few steps away.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

          {/* Left Section */}
          <div className="lg:col-span-2 space-y-6">

            {/* Food Item */}
            <div className="bg-white rounded-2xl p-5 shadow-sm">
              <h2 className="text-xl font-bold text-tiffin-secondary mb-5">
                Your Food
              </h2>

              <div className="flex flex-col sm:flex-row gap-5">
                <img
                  src={food.image}
                  alt={food.name}
                  className="w-full sm:w-36 h-36 object-cover rounded-xl"
                />

                <div className="flex-1">
                  <h3 className="text-lg font-bold text-tiffin-secondary">
                    {food.name}
                  </h3>

                  <p className="text-sm text-gray-500 mt-1">
                    {provider?.businessName}
                  </p>

                  <p className="text-tiffin-primary font-bold text-xl mt-3">
                    ₹{food.price}
                  </p>

                  <div className="flex items-center gap-2 text-sm text-gray-500 mt-2">
                    <Clock size={16} />
                    {food.preparationTime || "N/A"} minutes preparation
                  </div>
                </div>

                {/* Quantity */}
                <div className="flex items-center gap-3">
                  <button
                    onClick={decreaseQuantity}
                    disabled={quantity <= 1}
                    className="w-9 h-9 rounded-lg border border-gray-200 flex items-center justify-center text-tiffin-primary disabled:opacity-40"
                  >
                    <Minus size={17} />
                  </button>

                  <span className="font-bold text-lg w-6 text-center">
                    {quantity}
                  </span>

                  <button
                    onClick={increaseQuantity}
                    disabled={quantity >= (Number(food.dailyCapacity) || 50)}
                    className="w-9 h-9 rounded-lg border border-gray-200 flex items-center justify-center text-tiffin-primary disabled:opacity-40"
                  >
                    <Plus size={17} />
                  </button>
                </div>
              </div>
            </div>

            {/* Fulfillment Type */}
            <div className="bg-white rounded-2xl p-5 shadow-sm">
              <h2 className="text-xl font-bold text-tiffin-secondary mb-5">
                Choose Fulfillment Method
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

                {canDeliver && (
                  <button
                    onClick={() => setFulfillmentType("delivery")}
                    className={`p-5 rounded-xl border-2 text-left ${
                      fulfillmentType === "delivery"
                        ? "border-tiffin-primary bg-tiffin-pink/10"
                        : "border-gray-200"
                    }`}
                  >
                    <Truck
                      size={25}
                      className="text-tiffin-primary mb-3"
                    />

                    <h3 className="font-bold text-tiffin-secondary">
                      Home Delivery
                    </h3>

                    <p className="text-sm text-gray-500 mt-1">
                      Get food delivered to your address.
                    </p>
                  </button>
                )}

                {canPickup && (
                  <button
                    onClick={() => setFulfillmentType("pickup")}
                    className={`p-5 rounded-xl border-2 text-left ${
                      fulfillmentType === "pickup"
                        ? "border-tiffin-primary bg-tiffin-pink/10"
                        : "border-gray-200"
                    }`}
                  >
                    <Store
                      size={25}
                      className="text-tiffin-primary mb-3"
                    />

                    <h3 className="font-bold text-tiffin-secondary">
                      Self Pickup
                    </h3>

                    <p className="text-sm text-gray-500 mt-1">
                      Collect your food from the provider.
                    </p>
                  </button>
                )}

              </div>
            </div>

            {/* Delivery Address */}
            {fulfillmentType === "delivery" && (
              <div className="bg-white rounded-2xl p-5 shadow-sm">
                <div className="flex justify-between items-center gap-3 mb-5">
                  <h2 className="text-xl font-bold text-tiffin-secondary">
                    Delivery Address
                  </h2>

                  <Link
                    to="/profile/addresses"
                    className="text-sm text-tiffin-primary font-semibold hover:text-tiffin-orange"
                  >
                    Manage Addresses
                  </Link>
                </div>

                {addresses.length === 0 ? (
                  <div className="text-center py-6">
                    <MapPin
                      size={35}
                      className="text-tiffin-primary mx-auto mb-3"
                    />

                    <p className="text-gray-600 mb-4">
                      You haven't saved any addresses yet.
                    </p>

                    <Link
                      to="/profile/addresses"
                      className="bg-tiffin-primary text-white px-5 py-3 rounded-xl inline-block"
                    >
                      Add Delivery Address
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {addresses.map((address) => (
                      <label
                        key={address._id}
                        className={`flex gap-3 p-4 rounded-xl border-2 cursor-pointer ${
                          selectedAddress === address._id
                            ? "border-tiffin-primary bg-tiffin-pink/10"
                            : "border-gray-200"
                        }`}
                      >
                        <input
                          type="radio"
                          name="deliveryAddress"
                          checked={selectedAddress === address._id}
                          onChange={() =>
                            setSelectedAddress(address._id)
                          }
                          className="mt-1 accent-tiffin-primary"
                        />

                        <div>
                          <p className="font-bold text-tiffin-secondary">
                            {address.fullName}

                            {address.isDefault && (
                              <span className="text-xs text-green-600 ml-2">
                                Default
                              </span>
                            )}
                          </p>

                          <p className="text-sm text-gray-600 mt-1">
                            {address.houseNumber}, {address.street},{" "}
                            {address.locality}, {address.city},{" "}
                            {address.state} - {address.pincode}
                          </p>

                          <p className="text-sm text-gray-500 mt-1">
                            Phone: {address.phone}
                          </p>
                        </div>
                      </label>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Payment Method */}
            <div className="bg-white rounded-2xl p-5 shadow-sm">
              <h2 className="text-xl font-bold text-tiffin-secondary mb-5">
                Payment Method
              </h2>

              <div className="space-y-3">

                <label className="flex items-center gap-3 p-4 rounded-xl border border-gray-200 cursor-pointer">
                  <input
                    type="radio"
                    name="payment"
                    value="cash"
                    checked={paymentMethod === "cash"}
                    onChange={() => setPaymentMethod("cash")}
                    className="accent-tiffin-primary"
                  />

                  <div>
                    <p className="font-semibold text-tiffin-secondary">
                      Cash on Delivery / Pickup
                    </p>

                    <p className="text-sm text-gray-500">
                      Pay directly to the provider.
                    </p>
                  </div>
                </label>

                <label className="flex items-center gap-3 p-4 rounded-xl border border-gray-200 cursor-pointer">
                  <input
                    type="radio"
                    name="payment"
                    value="online"
                    checked={paymentMethod === "online"}
                    onChange={() => setPaymentMethod("online")}
                    className="accent-tiffin-primary"
                  />

                  <div>
                    <p className="font-semibold text-tiffin-secondary">
                      Online Payment
                    </p>

                    <p className="text-sm text-gray-500">
                      Razorpay payment integration will be available in the payments module.
                    </p>
                  </div>
                </label>

              </div>
            </div>

          </div>

          {/* Right Section - Order Summary */}
          <div>
            <div className="bg-white rounded-2xl p-6 shadow-sm sticky top-24">
              <h2 className="text-xl font-bold text-tiffin-secondary mb-6">
                Order Summary
              </h2>

              <div className="space-y-4 text-sm">

                <div className="flex justify-between text-gray-600">
                  <span>Price per serving</span>
                  <span>₹{food.price}</span>
                </div>

                <div className="flex justify-between text-gray-600">
                  <span>Quantity</span>
                  <span>{quantity}</span>
                </div>

                <div className="flex justify-between text-gray-600">
                  <span>Subtotal</span>
                  <span>₹{subtotal}</span>
                </div>

                <div className="flex justify-between text-gray-600">
                  <span>Delivery Fee</span>
                  <span>
                    {fulfillmentType === "pickup"
                      ? "₹0"
                      : `₹${deliveryFee}`}
                  </span>
                </div>

                <div className="border-t border-gray-200 pt-4 flex justify-between font-bold text-lg text-tiffin-secondary">
                  <span>Total</span>
                  <span>₹{total}</span>
                </div>

              </div>

              {error && (
                <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm mt-5">
                  {error}
                </div>
              )}

              <button
                onClick={handlePlaceOrder}
                disabled={
                  placingOrder ||
                  (fulfillmentType === "delivery" && !selectedAddress) ||
                  (fulfillmentType === "delivery" && !canDeliver) ||
                  (fulfillmentType === "pickup" && !canPickup)
                }
                className="w-full mt-6 bg-tiffin-primary text-white py-4 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-tiffin-secondary disabled:bg-gray-300 disabled:cursor-not-allowed"
              >
                {placingOrder ? (
                  <>
                    <LoaderCircle size={20} className="animate-spin" />
                    Placing Order...
                  </>
                ) : (
                  <>
                    <ShoppingBag size={20} />
                    Place Order · ₹{total}
                  </>
                )}
              </button>

              <p className="text-xs text-gray-400 text-center mt-4">
                Your final order amount is calculated and validated securely by our server.
              </p>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}

export default CheckoutPage;