import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { adminApi } from "../../lib/api";
import { formatPrice } from "../../components/ProductCard";
import toast from "react-hot-toast";

const STATUSES = ["PENDING", "CONFIRMED", "PROCESSING", "SHIPPING", "DELIVERED", "CANCELLED", "REFUNDED"];
const PAYMENTS = ["UNPAID", "PAID", "REFUNDED"];

export default function AdminOrderDetail() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);

  useEffect(() => {
    adminApi.order(id).then((res) => setOrder(res.data)).catch((err) => toast.error(err.message));
  }, [id]);

  const updateStatus = async (status) => {
    try {
      await adminApi.updateOrderStatus(id, { status });
      setOrder({ ...order, status });
      toast.success("Đã cập nhật trạng thái");
    } catch (err) {
      toast.error(err.message);
    }
  };

  const updatePayment = async (paymentStatus) => {
    try {
      await adminApi.updatePaymentStatus(id, { paymentStatus });
      setOrder({ ...order, paymentStatus });
      toast.success("Đã cập nhật thanh toán");
    } catch (err) {
      toast.error(err.message);
    }
  };

  if (!order) return <div className="container-lux py-10"><div className="skeleton h-96 w-full" /></div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link to="/admin/orders" className="rounded-full p-2 hover:bg-noir-100 dark:hover:bg-noir-800">
          <ArrowLeft size={20} />
        </Link>
        <h1 className="font-display text-2xl font-semibold">Order {order.orderNumber}</h1>
      </div>

      {/* Controls */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-noir-100 bg-white p-4 dark:border-noir-800 dark:bg-noir-900">
          <p className="mb-2 text-xs uppercase tracking-wider text-noir-500">Order Status</p>
          <select value={order.status} onChange={(e) => updateStatus(e.target.value)} className="input-lux">
            {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
        <div className="rounded-xl border border-noir-100 bg-white p-4 dark:border-noir-800 dark:bg-noir-900">
          <p className="mb-2 text-xs uppercase tracking-wider text-noir-500">Payment Status</p>
          <select value={order.paymentStatus} onChange={(e) => updatePayment(e.target.value)} className="input-lux">
            {PAYMENTS.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Items */}
        <div className="space-y-3 lg:col-span-2">
          <h2 className="font-display text-lg font-semibold">Items</h2>
          {order.items?.map((item) => (
            <div key={item.id} className="flex items-center gap-3 rounded-lg border border-noir-100 p-3 dark:border-noir-800">
              <img src={item.productImage} alt="" className="h-16 w-14 rounded object-cover" />
              <div className="flex-1">
                <p className="font-medium">{item.productName}</p>
                <p className="text-xs text-noir-500">
                  {item.size && `Size: ${item.size}`}{item.color && ` · ${item.color}`} × {item.quantity}
                </p>
              </div>
              <p className="font-semibold">{formatPrice(item.price * item.quantity)}</p>
            </div>
          ))}
        </div>

        {/* Summary & customer */}
        <div className="space-y-4">
          <div className="rounded-xl border border-noir-100 bg-white p-5 dark:border-noir-800 dark:bg-noir-900">
            <h2 className="mb-3 font-display text-lg font-semibold">Summary</h2>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between"><span className="text-noir-500">Subtotal</span><span>{formatPrice(order.subtotal)}</span></div>
              {order.discount > 0 && <div className="flex justify-between text-accent-600"><span>Discount</span><span>-{formatPrice(order.discount)}</span></div>}
              <div className="flex justify-between"><span className="text-noir-500">Shipping</span><span>{order.shippingFee === 0 ? "Free" : formatPrice(order.shippingFee)}</span></div>
              <div className="flex justify-between border-t pt-2 font-semibold"><span>Total</span><span>{formatPrice(order.total)}</span></div>
            </div>
          </div>

          <div className="rounded-xl border border-noir-100 bg-white p-5 dark:border-noir-800 dark:bg-noir-900">
            <h2 className="mb-3 font-display text-lg font-semibold">Customer</h2>
            <div className="space-y-1 text-sm">
              <p className="font-medium">{order.customerName}</p>
              <p>{order.phone}</p>
              <p>{order.email}</p>
              <p className="pt-2">{order.address}</p>
              <p className="text-noir-500">{[order.ward, order.city, order.province].filter(Boolean).join(", ")}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}