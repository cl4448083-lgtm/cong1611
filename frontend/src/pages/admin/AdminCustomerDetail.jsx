import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { adminApi } from "../../lib/api";
import { formatPrice } from "../../components/ProductCard";
import toast from "react-hot-toast";

export default function AdminCustomerDetail() {
  const { id } = useParams();
  const [customer, setCustomer] = useState(null);

  useEffect(() => {
    adminApi.customer(id).then((res) => setCustomer(res.data)).catch((err) => toast.error(err.message));
  }, [id]);

  if (!customer) return <div className="container-lux py-10"><div className="skeleton h-96 w-full" /></div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link to="/admin/customers" className="rounded-full p-2 hover:bg-noir-100 dark:hover:bg-noir-800">
          <ArrowLeft size={20} />
        </Link>
        <h1 className="font-display text-2xl font-semibold">{customer.name}</h1>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Profile */}
        <div className="rounded-xl border border-noir-100 bg-white p-6 dark:border-noir-800 dark:bg-noir-900">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-noir-950 text-2xl font-bold text-white dark:bg-accent-400 dark:text-noir-950">
              {customer.name?.[0]?.toUpperCase()}
            </div>
            <div>
              <p className="font-semibold">{customer.name}</p>
              <p className="text-sm text-noir-500">{customer.email}</p>
              <p className="text-sm text-noir-500">{customer.phone || "No phone"}</p>
            </div>
          </div>
          <div className="mt-4 space-y-2 border-t border-noir-100 pt-4 text-sm dark:border-noir-800">
            <div className="flex justify-between"><span className="text-noir-500">Total Spent</span><span className="font-semibold">{formatPrice(customer.totalSpent || 0)}</span></div>
            <div className="flex justify-between"><span className="text-noir-500">Orders</span><span>{customer.orders?.length || 0}</span></div>
            <div className="flex justify-between"><span className="text-noir-500">Joined</span><span>{new Date(customer.createdAt).toLocaleDateString("vi-VN")}</span></div>
            <div className="flex justify-between"><span className="text-noir-500">Last Login</span><span>{customer.lastLogin ? new Date(customer.lastLogin).toLocaleDateString("vi-VN") : "Never"}</span></div>
          </div>
        </div>

        {/* Orders */}
        <div className="space-y-3 lg:col-span-2">
          <h2 className="font-display text-lg font-semibold">Order History</h2>
          {customer.orders?.length === 0 ? (
            <p className="py-10 text-center text-noir-500">No orders yet</p>
          ) : (
            customer.orders?.map((order) => (
              <Link key={order.id} to={`/admin/orders/${order.id}`} className="block rounded-lg border border-noir-100 p-4 hover:border-accent-400 dark:border-noir-800">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-mono text-sm">{order.orderNumber}</p>
                    <p className="text-xs text-noir-500">{new Date(order.createdAt).toLocaleDateString("vi-VN")}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold">{formatPrice(order.total)}</p>
                    <span className="rounded-full bg-accent-100 px-2 py-0.5 text-xs dark:bg-accent-900/30 dark:text-accent-300">{order.status}</span>
                  </div>
                </div>
              </Link>
            ))
          )}
        </div>
      </div>
    </div>
  );
}