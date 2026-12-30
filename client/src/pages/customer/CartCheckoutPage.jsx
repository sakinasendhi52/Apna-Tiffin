import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Truck,
  Store,
  MapPin,
  ShoppingBag,
  LoaderCircle,
  AlertCircle,
} from "lucide-react";

import api from "../../services/api";

function CartCheckoutPage() {
  const navigate = useNavigate();

  const [cart, setCart] = useState(null);
  const [addresses, setAddresses] = useState([]);

  const [fulfillmentType, setFulfillmentType] = useState("delivery");
  const [selectedAddress, setSelectedAddress] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("cash");

  const [loading, setLoading] = useState(true);
  const [placingOrder, setPlacingOrder] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchCheckoutData = async () => {
      try {
        setLoading(true);
        setError("");

        const [cartResponse, addressResponse] = await Promise.all([
          api.get("/cart"),
          api.get("/users/addresses"),
        ]);

        if (!cartResponse.data.success) {
          throw new Error("Unable to load your cart.");
        }

        const cartData = cartResponse.data.data;

        if (!cartData?.items?.length) {
          navigate("/cart", { replace: true });
          return;
        }

        setCart(cartData);

        const provider = cartData.providerProfile;

        if (provider?.deliveryAvailable) {
          setFulfillmentType("delivery");
        } else if (provider?.pickupAvailable) {
          setFulfillmentType("pickup");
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
  }, [navigate]);

  const provider = cart?.providerProfile;

  const items = cart?.items || [];

  const subtotal = items.reduce((sum, item) => {
    if (!item.foodItem) return sum;

    return (
      sum +
      Number(item.foodItem.price || 0) * item.quantity
    );
  }, 0);

  const total = subtotal;

  const canDeliver = provider?.deliveryAvailable === true;
  const canPickup = provider?.pickupAvailable === true;

  const handlePlaceOrder = async () => {
    try {
      setError("");

      if (!items.length) {
        setError("Your cart is empty.");
        return;
      }

      if (!canDeliver && !canPickup) {
        setError("This provider currently offers no fulfillment options.");
        return;
      }

      if (fulfillmentType === "delivery" && !canDeliver) {
        setError("Delivery is not available from this provider.");
        return;
      }

      if (fulfillmentType === "pickup" && !canPickup) {
        setError("Pickup is not available from this provider.");
        return;
      }

      if (fulfillmentType === "delivery" && !selectedAddress) {
        setError("Please select a delivery address.");
        return;
      }

      setPlacingOrder(true);

      const orderData = {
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
      } else {
        setError(response.data.message || "Unable to place your order.");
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

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-tiffin-background">
        <div className="text-center">
          <LoaderCircle
            size={40}
            className="animate-spin text-tiffin-primary mx-auto mb-3"
          />
          <p className="text-tiffin-secondary">
            Preparing your checkout...
          </p>
        </div>
      </div>
    );
  }

  if (!cart || !items.length) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-tiffin-background">
        <div className="bg-white p-8 rounded-2xl text-center">
          <h2 className="text-xl font-bold mb-4">
            Your cart is empty
          </h2>
          <Link to="/browse-food" className="text-tiffin-primary font-semibold">
            Browse Food
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-tiffin-background py-10 px-4">
      <div className="max-w-6xl mx-auto">

        <Link
          to="/cart"
          className="inline-flex items-center gap-2 text-tiffin-primary font-semibold mb-5"
        >
          <ArrowLeft size={18} />
          Back to Cart
        </Link>

        <h1 className="text-3xl font-bold text-tiffin-secondary">
          Complete Your Order
        </h1>

        <p className="text-gray-500 mt-2 mb-8">
          Review your items and confirm your order.
        </p>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

          {/* Checkout Details */}
          <div className="lg:col-span-2 space-y-6">

            {/* Items */}
            <div className="bg-white rounded-2xl p-6 shadow-sm">
              <h2 className="text-xl font-bold mb-5 text-tiffin-secondary">
                Your Items
              </h2>

              <div className="space-y-5">
                {items.map((item) => {
                  const food = item.foodItem;

                  if (!food) return null;

                  return (
                    <div
                      key={food._id}
                      className="flex gap-4 border-b border-gray-100 pb-5 last:border-0 last:pb-0"
                    >
                      <img
                        src={food.image}
                        alt={food.name}
                        className="w-20 h-20 rounded-xl object-cover"
                      />

                      <div className="flex-1">
                        <h3 className="font-bold text-tiffin-secondary">
                          {food.name}
                        </h3>

                        <p className="text-sm text-gray-500 mt-1">
                          ₹{food.price} × {item.quantity}
                        </p>
                      </div>

                      <p className="font-bold text-tiffin-primary">
                        ₹{Number(food.price) * item.quantity}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Fulfillment */}
            <div className="bg-white rounded-2xl p-6 shadow-sm">
              <h2 className="text-xl font-bold mb-5 text-tiffin-secondary">
                Fulfillment Method
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

                {canDeliver && (
                  <button
                    type="button"
                    onClick={() => setFulfillmentType("delivery")}
                    className={`p-5 rounded-xl border-2 text-left ${
                      fulfillmentType === "delivery"
                        ? "border-tiffin-primary bg-tiffin-pink/10"
                        : "border-gray-200"
                    }`}
                  >
                    <Truck className="text-tiffin-primary mb-3" />

                    <p className="font-bold">Home Delivery</p>

                    <p className="text-sm text-gray-500 mt-1">
                      Deliver to your saved address.
                    </p>
                  </button>
                )}

                {canPickup && (
                  <button
                    type="button"
                    onClick={() => setFulfillmentType("pickup")}
                    className={`p-5 rounded-xl border-2 text-left ${
                      fulfillmentType === "pickup"
                        ? "border-tiffin-primary bg-tiffin-pink/10"
                        : "border-gray-200"
                    }`}
                  >
                    <Store className="text-tiffin-primary mb-3" />

                    <p className="font-bold">Self Pickup</p>

                    <p className="text-sm text-gray-500 mt-1">
                      Collect your order from the provider.
                    </p>
                  </button>
                )}

              </div>
            </div>

            {/* Address */}
            {fulfillmentType === "delivery" && (
              <div className="bg-white rounded-2xl p-6 shadow-sm">
                <div className="flex justify-between items-center mb-5">
                  <h2 className="text-xl font-bold text-tiffin-secondary">
                    Delivery Address
                  </h2>

                  <Link
                    to="/profile/addresses"
                    className="text-sm text-tiffin-primary font-semibold"
                  >
                    Manage Addresses
                  </Link>
                </div>

                {addresses.length === 0 ? (
                  <div className="text-center py-5">
                    <MapPin className="mx-auto text-tiffin-primary mb-3" />

                    <p className="text-gray-500 mb-4">
                      Please add a delivery address.
                    </p>

                    <Link
                      to="/profile/addresses"
                      className="text-tiffin-primary font-semibold"
                    >
                      Add Address
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {addresses.map((address) => (
                      <label
                        key={address._id}
                        className={`block p-4 rounded-xl border-2 cursor-pointer ${
                          selectedAddress === address._id
                            ? "border-tiffin-primary bg-tiffin-pink/10"
                            : "border-gray-200"
                        }`}
                      >
                        <div className="flex gap-3">
                          <input
                            type="radio"
                            name="address"
                            checked={selectedAddress === address._id}
                            onChange={() =>
                              setSelectedAddress(address._id)
                            }
                          />

                          <div>
                            <p className="font-bold">
                              {address.fullName}
                            </p>

                            <p className="text-sm text-gray-500 mt-1">
                              {address.houseNumber}, {address.street},{" "}
                              {address.locality}, {address.city},{" "}
                              {address.state} - {address.pincode}
                            </p>

                            <p className="text-sm text-gray-500">
                              Phone: {address.phone}
                            </p>
                          </div>
                        </div>
                      </label>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Payment */}
            <div className="bg-white rounded-2xl p-6 shadow-sm">
              <h2 className="text-xl font-bold mb-5 text-tiffin-secondary">
                Payment Method
              </h2>

              <div className="space-y-3">
                <label className="flex gap-3 items-center border rounded-xl p-4 cursor-pointer">
                  <input
                    type="radio"
                    checked={paymentMethod === "cash"}
                    onChange={() => setPaymentMethod("cash")}
                  />
                  <div>
                    <p className="font-semibold">Cash on Delivery / Pickup</p>
                    <p className="text-sm text-gray-500">
                      Pay directly to the provider.
                    </p>
                  </div>
                </label>

                <label className="flex gap-3 items-center border rounded-xl p-4 cursor-pointer">
                  <input
                    type="radio"
                    checked={paymentMethod === "online"}
                    onChange={() => setPaymentMethod("online")}
                  />
                  <div>
                    <p className="font-semibold">Online Payment</p>
                    <p className="text-sm text-gray-500">
                      Online payment integration will be available in the payments module.
                    </p>
                  </div>
                </label>
              </div>
            </div>

          </div>

          {/* Summary */}
          <div>
            <div className="bg-white rounded-2xl p-6 shadow-sm sticky top-24">
              <h2 className="text-xl font-bold mb-6 text-tiffin-secondary">
                Order Summary
              </h2>

              <div className="flex justify-between mb-4 text-gray-600">
                <span>Total Items</span>
                <span>
                  {items.reduce((sum, item) => sum + item.quantity, 0)}
                </span>
              </div>

              <div className="flex justify-between mb-4 text-gray-600">
                <span>Subtotal</span>
                <span>₹{subtotal}</span>
              </div>

              <div className="flex justify-between mb-4 text-gray-600">
                <span>Delivery Fee</span>
                <span>₹0</span>
              </div>

              <div className="border-t pt-4 flex justify-between text-lg font-bold text-tiffin-secondary">
                <span>Total</span>
                <span>₹{total}</span>
              </div>

              {error && (
                <div className="bg-red-50 text-red-600 p-3 rounded-xl text-sm mt-5 flex gap-2">
                  <AlertCircle size={18} className="shrink-0" />
                  {error}
                </div>
              )}

              <button
                type="button"
                onClick={handlePlaceOrder}
                disabled={
                  placingOrder ||
                  !items.length ||
                  (fulfillmentType === "delivery" &&
                    (!canDeliver || !selectedAddress)) ||
                  (fulfillmentType === "pickup" && !canPickup)
                }
                className="w-full mt-6 bg-tiffin-primary text-white py-4 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-tiffin-secondary disabled:bg-gray-300"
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
                Your order amount is calculated securely by our server.
              </p>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}

export default CartCheckoutPage;