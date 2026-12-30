import { useEffect, useState } from "react";
import { Link, useParams, useLocation } from "react-router-dom";
import {
  CheckCircle2,
  Package,
  MapPin,
  CreditCard,
  ShoppingBag,
  ArrowLeft,
  LoaderCircle,
  AlertCircle,
} from "lucide-react";

import api from "../../services/api";
import OrderTrackingTimeline from "../../components/customer/OrderTrackingTimeline";

function OrderConfirmationPage() {
  const { orderId } = useParams();
  const location = useLocation();

  const [order, setOrder] = useState(location.state?.order || null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get(`/orders/${orderId}`);

        setOrder(response.data.data);
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Unable to load order details."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchOrder();
  }, [orderId]);

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <LoaderCircle className="h-10 w-10 animate-spin text-tiffin-primary" />
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <AlertCircle className="mx-auto mb-4 h-12 w-12 text-red-500" />

        <h2 className="text-2xl font-bold text-tiffin-secondary">
          Order Not Found
        </h2>

        <p className="mt-2 text-gray-500">
          {error || "We could not find this order."}
        </p>

        <Link
          to="/my-orders"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-tiffin-primary px-6 py-3 font-semibold text-white hover:bg-tiffin-secondary"
        >
          <ArrowLeft size={18} />
          Back to My Orders
        </Link>
      </div>
    );
  }

  const formatCurrency = (amount) =>
    `₹${Number(amount ?? 0).toLocaleString("en-IN")}`;

  const formatDate = (date) => {
    if (!date) return "Not available";

    return new Date(date).toLocaleString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getStatusLabel = (status) => {
    const labels = {
      placed: "Order Placed",
      accepted: "Accepted",
      rejected: "Rejected",
      preparing: "Preparing",
      ready: "Food Ready",
      out_for_delivery: "Out for Delivery",
      delivered: "Delivered",
      ready_for_pickup: "Ready for Pickup",
      picked_up: "Picked Up",
      cancelled: "Cancelled",
    };

    return labels[status] || status;
  };

  const getStatusColor = (status) => {
    if (["delivered", "picked_up"].includes(status)) {
      return "bg-green-100 text-green-700";
    }

    if (["cancelled", "rejected"].includes(status)) {
      return "bg-red-100 text-red-700";
    }

    return "bg-orange-100 text-orange-700";
  };

  const address = order.deliveryAddress || {};
  const items = order.items || [];

  // Correct price fields from the backend Order model.
  const subtotal =
    order.pricing?.subtotal ??
    items.reduce(
      (total, item) => total + Number(item.itemTotal ?? 0),
      0
    );

  const deliveryFee = order.pricing?.deliveryFee ?? 0;

  const discount = order.pricing?.discount ?? 0;

  const total =
    order.pricing?.total ??
    subtotal + deliveryFee - discount;

  return (
    <div className="min-h-screen bg-tiffin-background px-4 py-10 sm:px-6">
      <div className="mx-auto max-w-4xl">

        {/* Success Header */}

        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-green-100">
            <CheckCircle2 className="h-12 w-12 text-green-600" />
          </div>

          <h1 className="text-3xl font-bold text-tiffin-secondary sm:text-4xl">
            Order Details
          </h1>

          <p className="mt-2 text-gray-500">
            Thank you for choosing Apna Tiffin!
          </p>

          <div className="mt-4 inline-block rounded-full bg-white px-5 py-2 shadow-sm">
            <span className="text-sm text-gray-500">
              Order Number:{" "}
            </span>

            <span className="font-bold text-tiffin-primary">
              {order.orderNumber}
            </span>
          </div>
        </div>

        {/* Current Order Status */}

        <div className="mb-6 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-sm text-gray-500">
                Current Order Status
              </p>

              <h2 className="mt-1 text-xl font-bold text-tiffin-secondary">
                {getStatusLabel(order.orderStatus)}
              </h2>
            </div>

            <span
              className={`rounded-full px-4 py-2 text-sm font-semibold ${getStatusColor(
                order.orderStatus
              )}`}
            >
              {getStatusLabel(order.orderStatus)}
            </span>
          </div>
        </div>

        {/* Order Tracking Timeline */}

        <div className="mb-6">
          <OrderTrackingTimeline order={order} />
        </div>

        {/* Ordered Items */}

        <div className="mb-6 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-center gap-3">
            <ShoppingBag className="text-tiffin-primary" />

            <h2 className="text-xl font-bold text-tiffin-secondary">
              Ordered Items
            </h2>
          </div>

          <div className="space-y-4">
            {items.map((item, index) => (
              <div
                key={index}
                className="flex items-center justify-between gap-4 border-b border-gray-100 pb-4 last:border-0"
              >
                <div>
                  <h3 className="font-semibold text-tiffin-secondary">
                    {item.foodName || item.name || "Food Item"}
                  </h3>

                  <p className="mt-1 text-sm text-gray-500">
                    Quantity: {item.quantity}
                  </p>

                  <p className="text-sm text-gray-500">
                    {formatCurrency(item.unitPrice)} each
                  </p>
                </div>

                <p className="font-bold text-tiffin-primary">
                  {formatCurrency(item.itemTotal)}
                </p>
              </div>
            ))}
          </div>

          {/* Price Summary */}

          <div className="mt-5 space-y-3">
            <div className="flex justify-between text-sm text-gray-600">
              <span>Subtotal</span>
              <span>{formatCurrency(subtotal)}</span>
            </div>

            <div className="flex justify-between text-sm text-gray-600">
              <span>Delivery Fee</span>
              <span>{formatCurrency(deliveryFee)}</span>
            </div>

            {discount > 0 && (
              <div className="flex justify-between text-sm text-green-600">
                <span>Discount</span>
                <span>-{formatCurrency(discount)}</span>
              </div>
            )}

            <div className="flex justify-between border-t border-gray-200 pt-4 text-lg font-bold text-tiffin-secondary">
              <span>Total Amount</span>

              <span className="text-tiffin-primary">
                {formatCurrency(total)}
              </span>
            </div>
          </div>
        </div>

        {/* Delivery Information */}

        <div className="mb-6 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-center gap-3">
            <MapPin className="text-tiffin-primary" />

            <h2 className="text-xl font-bold text-tiffin-secondary">
              Fulfillment Information
            </h2>
          </div>

          <div className="space-y-3 text-sm">
            <div className="flex justify-between gap-4">
              <span className="text-gray-500">
                Fulfillment Type
              </span>

              <span className="font-semibold capitalize text-tiffin-secondary">
                {order.fulfillmentType}
              </span>
            </div>

            {order.fulfillmentType === "delivery" && (
              <div className="border-t border-gray-100 pt-4">
                <p className="mb-2 font-semibold text-tiffin-secondary">
                  Delivery Address
                </p>

                <p className="text-gray-600">
                  {address.fullName}
                  <br />

                  {address.houseNumber && (
                    <>{address.houseNumber}, </>
                  )}

                  {address.street && (
                    <>{address.street}, </>
                  )}

                  {address.locality && (
                    <>{address.locality}, </>
                  )}

                  {address.city}, {address.state}
                  <br />

                  PIN: {address.pincode}
                  <br />

                  Phone: {address.phone}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Payment Information */}

        <div className="mb-8 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-center gap-3">
            <CreditCard className="text-tiffin-primary" />

            <h2 className="text-xl font-bold text-tiffin-secondary">
              Payment Information
            </h2>
          </div>

          <div className="space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-500">
                Payment Method
              </span>

              <span className="font-semibold capitalize text-tiffin-secondary">
                {order.paymentMethod}
              </span>
            </div>

            <div className="flex justify-between">
              <span className="text-gray-500">
                Payment Status
              </span>

              <span className="font-semibold capitalize text-tiffin-secondary">
                {order.paymentStatus}
              </span>
            </div>

            <div className="flex justify-between">
              <span className="text-gray-500">
                Order Date
              </span>

              <span className="font-semibold text-tiffin-secondary">
                {formatDate(order.createdAt)}
              </span>
            </div>
          </div>
        </div>

        {/* Action Buttons */}

        <div className="flex flex-col justify-center gap-4 sm:flex-row">
          <Link
            to="/my-orders"
            className="flex items-center justify-center gap-2 rounded-xl border border-tiffin-primary px-6 py-3 font-semibold text-tiffin-primary transition hover:bg-tiffin-primary hover:text-white"
          >
            <Package size={18} />
            My Orders
          </Link>

          <Link
            to="/browse-food"
            className="flex items-center justify-center gap-2 rounded-xl bg-tiffin-primary px-6 py-3 font-semibold text-white transition hover:bg-tiffin-secondary"
          >
            <ShoppingBag size={18} />
            Continue Shopping
          </Link>
        </div>

      </div>
    </div>
  );
}

export default OrderConfirmationPage;