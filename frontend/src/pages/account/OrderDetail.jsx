import { useEffect, useState } from "react";
import { useParams, Link, Navigate } from "react-router-dom";
import { ArrowLeft, Package } from "lucide-react";
import { ordersApi } from "../../lib/api";
import { useStore } from "../../context/StoreContext";
import { formatPrice } from "../../components/ProductCard";
import toast from "react-hot-toast";

const STATUS_STEPS = ["PENDING", "CONFIRMED", "PROCESSING", "SHIPPING", "DELIVERED"];

export default function OrderDetail() {
  const { id } = useParams();
  const { user } = useStore();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await ordersApi.get(id);
        setOrder(res.data);
      } catch (err) {
        toast.error(err.message);
      } finally {
        setLoading(false);
      }
    };
    if (user) load();
  }, [id, user]);

  if (!user) return <Navigate to="/login" replace />;

  if (loading) return <div className="container-lux py-10"><div className="skeleton h-96 w-full" /></div>;

  if (!order) return <div className="container-lux py-20 text-center"><p>Order not found</p></div>;

  const currentStep = STATUS_STEPS.indexOf(order.status);

  return (
    <div className="container-lux py-10">
      <Link to="/account/orders" className="mb-6 inline-flex items-center gap-2 text-sm text-noir-500 hover:text-accent-500">
        <ArrowLeft size={16} /> Back to Orders
      </Link>

      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold">Order {order.orderNumber}</h1>
          <p className="mt-1 text-sm text-noir-500">
            Placed on {new Date(order.createdAt).toLocaleDateString("vi-VN")}
          </p>
        </div>
        <span className="rounded-full bg-accent-100 px-4 py-2 text-sm font-medium text-accent-700 dark:bg-accent-900/30 dark:text-accent-300">
          {order.status}
        </span>
      </div>

      {/* Status timeline */}
      <div className="mb-8 rounded-lg border border-noir-100 p-6 dark:border-noir-800">
        <div className="flex items-center justify-between">
          {STATUS_STEPS.map((step, i) => (
            <div key={step} className="flex flex-1 items-center">
              <div className="flex flex-col items-center">
                <div className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold ${
                  i <= currentStep ? "bg-accent-400 text-noir-950" : "bg-noir-100 text-noir-400 dark:bg-noir-800"
                }`}>
                  {i + 1}
                </div>
                <p className="mt-1 text-[10px] uppercase tracking-wider text-noir-500">{step}</p>
              </div>
              {i < STATUS_STEPS.length - 1 && (
                <div className={`mx-2 h-px flex-1 ${i < currentStep ? "bg-accent-400" : "bg-noir-200 dark:bg-noir-700"}`} />
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        {/* Items */}
        <div className="space-y-4 lg:col-span-2">
          {order.items?.map((item) => (
            <div key={item.id} className="flex gap-4 border border-noir-100 p-4 dark:border-noir-800">
              <img src={item.productImage} alt="" className="h-24 w-20 object-cover" />
              <div className="flex-1">
                <p className="font-medium">{item.productName}</p>
                <p className="text-xs text-noir-500">
                  {item.size && `Size: ${item.size}`}
                  {item.color && ` · Color: ${item.color}`}
                </p>
                <p className="mt-1 text-sm">Qty: {item.quantity}</p>
              </div>
              <p className="font-semibold">{formatPrice(item.price * item.quantity)}</p>
            </div>
          ))}
        </div>

        {/* Summary */}
        <div className="h-fit space-y-4">
          <div className="rounded-lg border border-noir-100 p-6 dark:border-noir-800">
            <h2 className="mb-4 font-display text-lg font-semibold">Order Summary</h2>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between"><span className="text-noir-500">Subtotal</span><span>{formatPrice(order.subtotal)}</span></div>
              {order.discount > 0 && <div className="flex justify-between text-accent-600"><span>Discount</span><span>-{formatPrice(order.discount)}</span></div>}
              <div className="flex justify-between"><span className="text-noir-500">Shipping</span><span>{order.shippingFee === 0 ? "Free" : formatPrice(order.shippingFee)}</span></div>
              <div className="flex justify-between border-t border-noir-100 pt-2 font-semibold dark:border-noir-800"><span>Total</span><span>{formatPrice(order.total)}</span></div>
            </div>
          </div>

          <div className="rounded-lg border border-noir-100 p-6 dark:border-noir-800">
            <h2 className="mb-4 font-display text-lg font-semibold">Shipping Address</h2>
            <div className="space-y-1 text-sm">
              <p className="font-medium">{order.customerName}</p>
              <p>{order.phone}</p>
              <p>{order.address}</p>
              <p>{[order.ward, order.city, order.province].filter(Boolean).join(", ")}</p>
            </div>
          </div>

          <div className="rounded-lg border border-noir-100 p-6 dark:border-noir-800">
            <h2 className="mb-4 font-display text-lg font-semibold">Payment</h2>
            <p className="text-sm">Method: {order.paymentMethod}</p>
            <p className="text-sm">Status: {order.paymentStatus}</p>
          </div>
        </div>
      </div>
    </div>
  );
}