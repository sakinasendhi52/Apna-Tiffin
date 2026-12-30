import {
  CheckCircle2,
  Circle,
  Clock,
  PackageCheck,
  ChefHat,
  Truck,
  ShoppingBag,
  XCircle,
} from "lucide-react";

const deliverySteps = [
  {
    status: "placed",
    title: "Order Placed",
    description: "Your order has been successfully placed.",
    icon: ShoppingBag,
  },
  {
    status: "accepted",
    title: "Accepted by Provider",
    description: "The provider has accepted your order.",
    icon: CheckCircle2,
  },
  {
    status: "preparing",
    title: "Preparing Your Food",
    description: "Your delicious food is being prepared.",
    icon: ChefHat,
  },
  {
    status: "ready",
    title: "Food Ready",
    description: "Your food is ready for delivery.",
    icon: PackageCheck,
  },
  {
    status: "out_for_delivery",
    title: "Out for Delivery",
    description: "Your order is on its way.",
    icon: Truck,
  },
  {
    status: "delivered",
    title: "Delivered",
    description: "Your order has been delivered. Enjoy your meal!",
    icon: CheckCircle2,
  },
];

const pickupSteps = [
  ...deliverySteps.slice(0, 3),
  {
    status: "ready_for_pickup",
    title: "Ready for Pickup",
    description: "Your food is ready. You can collect your order.",
    icon: PackageCheck,
  },
  {
    status: "picked_up",
    title: "Picked Up",
    description: "Your order has been collected. Enjoy your meal!",
    icon: ShoppingBag,
  },
];

const statusOrder = {
  placed: 0,
  accepted: 1,
  preparing: 2,
  ready: 3,
  out_for_delivery: 4,
  delivered: 5,
  ready_for_pickup: 3,
  picked_up: 4,
};

function OrderTrackingTimeline({ order }) {
  if (!order) return null;

  const steps =
    order.fulfillmentType === "pickup"
      ? pickupSteps
      : deliverySteps;

  const currentStatus = order.orderStatus;
  const currentIndex = statusOrder[currentStatus];

  const isCancelled = currentStatus === "cancelled";
  const isRejected = currentStatus === "rejected";

  const isFailed = isCancelled || isRejected;

  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-7">
      <div className="mb-7">
        <h2 className="text-xl font-bold text-tiffin-secondary">
          Track Your Order
        </h2>

        <p className="mt-1 text-sm text-gray-500">
          Follow your food preparation and delivery progress.
        </p>
      </div>

      {isFailed ? (
        <div className="rounded-xl border border-red-200 bg-red-50 p-5">
          <div className="flex items-center gap-3">
            <XCircle className="h-8 w-8 text-red-600" />

            <div>
              <h3 className="font-bold text-red-700">
                Order {isCancelled ? "Cancelled" : "Rejected"}
              </h3>

              <p className="mt-1 text-sm text-red-600">
                {order.cancellationReason ||
                  order.rejectionReason ||
                  "This order will not be processed."}
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="relative">
          {steps.map((step, index) => {
            const Icon = step.icon;

            const isCompleted = index < currentIndex;
            const isCurrent = index === currentIndex;

            return (
              <div
                key={step.status}
                className="relative flex gap-4 pb-8 last:pb-0"
              >
                {index !== steps.length - 1 && (
                  <div
                    className={`absolute left-[19px] top-10 h-full w-0.5 ${
                      isCompleted
                        ? "bg-green-500"
                        : "bg-gray-200"
                    }`}
                  />
                )}

                <div
                  className={`relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
                    isCompleted
                      ? "bg-green-100 text-green-600"
                      : isCurrent
                      ? "bg-tiffin-primary text-white"
                      : "bg-gray-100 text-gray-400"
                  }`}
                >
                  {isCompleted ? (
                    <CheckCircle2 size={22} />
                  ) : (
                    <Icon size={20} />
                  )}
                </div>

                <div className="flex-1 pt-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3
                      className={`font-semibold ${
                        isCompleted || isCurrent
                          ? "text-tiffin-secondary"
                          : "text-gray-400"
                      }`}
                    >
                      {step.title}
                    </h3>

                    {isCurrent && (
                      <span className="rounded-full bg-orange-100 px-3 py-1 text-xs font-semibold text-orange-700">
                        Current Status
                      </span>
                    )}
                  </div>

                  <p className="mt-1 text-sm text-gray-500">
                    {step.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {order.estimatedDeliveryAt &&
        currentStatus === "out_for_delivery" && (
          <div className="mt-5 flex items-center gap-3 rounded-xl bg-orange-50 p-4">
            <Clock className="h-5 w-5 text-tiffin-orange" />

            <div>
              <p className="text-sm font-semibold text-tiffin-secondary">
                Estimated Delivery
              </p>

              <p className="text-sm text-gray-600">
                {new Date(
                  order.estimatedDeliveryAt
                ).toLocaleString()}
              </p>
            </div>
          </div>
        )}
    </div>
  );
}

export default OrderTrackingTimeline;