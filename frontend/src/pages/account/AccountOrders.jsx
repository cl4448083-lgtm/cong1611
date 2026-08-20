import { useEffect, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { Package } from "lucide-react";
import { ordersApi } from "../../lib/api";
import { useStore } from "../../context/StoreContext";
import { formatPrice } from "../../components/ProductCard";

const STATUS_STYLES = {
  PENDING: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-300",
  CONFIRMED: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300",
  PROCESSING: "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300",
  SHIPPING: "bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-300",
  DELIVERED: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300",
  CANCELLED: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300",
  REFUNDED: "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300",
};

export default function AccountOrders() {
  const { user } = useStore();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await ordersApi.mine();
        setOrders(res.data || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    if (user) load();
  }, [user]);

  if (!user) return <Navigate to="/login" replace />;

  return (
    <div className="container-lux py-10">
      <h1 className="mb-8 font-display text-3xl font-semibold">My Orders</h1>

      {loading ? (
        <div className="space-y-4">
          {[...Array(3)].map((_, i) => <div key={i} className="skeleton h-32 w-full" />)}
        </div>
      ) : orders.length === 0 ? (
        <div className="py-20 text-center">
          <Package size={48} className="mx-auto text-noir-300" />
          <p className="mt-4 font-display text-xl">No orders yet</p>
          <Link to="/shop" className="btn-primary mt-6">Start Shopping</Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <Link
              key={order.id}
              to={`/account/orders/${order.id}`}
              className="block rounded-lg border border-noir-100 p-5 transition-colors hover:border-accent-400 dark:border-noir-800"
            >
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-xs text-noir-500">Order</p>
                  <p className="font-mono font-medium">{order.orderNumber}</p>
                </div>
                <div className="text-right">
                  <span className={`inline-block rounded-full px-3 py-1 text-xs font-medium ${STATUS_STYLES[order.status] || ""}`}>
                    {order.status}
                  </span>
                </div>
                <div>
                  <p className="text-xs text-noir-500">Total</p>
                  <p className="font-semibold">{formatPrice(order.total)}</p>
                </div>
                <div>
                  <p className="text-xs text-noir-500">Date</p>
                  <p className="text-sm">{new Date(order.createdAt).toLocaleDateString("vi-VN")}</p>
                </div>
                <div>
                  <p className="text-xs text-noir-500">Items</p>
                  <p className="text-sm">{order.items?.length || 0} items</p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}