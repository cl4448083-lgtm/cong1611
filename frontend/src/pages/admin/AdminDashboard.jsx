import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  DollarSign, ShoppingCart, Users, Package, TrendingUp, AlertTriangle,
  Plus, Star,
} from "lucide-react";
import { analyticsApi, adminApi } from "../../lib/api";
import { formatPrice } from "../../components/ProductCard";

const FILTERS = [
  { value: "7days", label: "7 days" },
  { value: "30days", label: "30 days" },
  { value: "month", label: "This month" },
  { value: "year", label: "This year" },
];

export default function AdminDashboard() {
  const [filter, setFilter] = useState("30days");
  const [stats, setStats] = useState(null);
  const [recentOrders, setRecentOrders] = useState([]);

  useEffect(() => {
    const load = async () => {
      try {
        const [statsRes, ordersRes] = await Promise.all([
          analyticsApi.dashboard(filter),
          analyticsApi.recentOrders(),
        ]);
        setStats(statsRes.data);
        setRecentOrders(ordersRes.data || []);
      } catch (err) {
        console.error(err);
      }
    };
    load();
  }, [filter]);

  const statCards = [
    { icon: DollarSign, label: "Total Revenue", value: formatPrice(stats?.revenue || 0), color: "bg-green-50 text-green-600 dark:bg-green-900/20" },
    { icon: TrendingUp, label: "Today's Revenue", value: formatPrice(stats?.todayRevenue || 0), color: "bg-accent-50 text-accent-600 dark:bg-accent-900/20" },
    { icon: ShoppingCart, label: "Total Orders", value: stats?.totalOrders || 0, color: "bg-blue-50 text-blue-600 dark:bg-blue-900/20" },
    { icon: Users, label: "Customers", value: stats?.totalCustomers || 0, color: "bg-purple-50 text-purple-600 dark:bg-purple-900/20" },
    { icon: Package, label: "Products", value: stats?.totalProducts || 0, color: "bg-orange-50 text-orange-600 dark:bg-orange-900/20" },
    { icon: AlertTriangle, label: "Low Stock Items", value: stats?.lowStockProducts || 0, color: "bg-red-50 text-red-600 dark:bg-red-900/20" },
  ];

  const maxRevenue = Math.max(...(stats?.revenueChart || []).map((d) => d.revenue), 1);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-2xl font-semibold">Dashboard</h1>
        <div className="flex gap-2">
          {FILTERS.map((f) => (
            <button
              key={f.value}
              onClick={() => setFilter(f.value)}
              className={`rounded-full px-4 py-1.5 text-xs uppercase tracking-wider transition-colors ${
                filter === f.value
                  ? "bg-noir-950 text-white dark:bg-white dark:text-noir-950"
                  : "border border-noir-200 hover:border-noir-950 dark:border-noir-700"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {statCards.map((card, i) => (
          <div key={i} className="rounded-xl border border-noir-100 bg-white p-4 dark:border-noir-800 dark:bg-noir-900">
            <div className={`inline-flex rounded-lg p-2 ${card.color}`}>
              <card.icon size={20} />
            </div>
            <p className="mt-3 text-xs uppercase tracking-wider text-noir-500">{card.label}</p>
            <p className="mt-1 text-lg font-semibold">{card.value}</p>
          </div>
        ))}
      </div>

      {/* Charts + Best sellers */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Revenue chart */}
        <div className="rounded-xl border border-noir-100 bg-white p-6 dark:border-noir-800 dark:bg-noir-900">
          <h2 className="mb-4 font-display text-lg font-semibold">Revenue (7 days)</h2>
          <div className="flex h-48 items-end gap-2">
            {(stats?.revenueChart || []).map((d, i) => (
              <div key={i} className="flex flex-1 flex-col items-center gap-2">
                <div
                  className="w-full rounded-t bg-accent-400 transition-all"
                  style={{ height: `${(d.revenue / maxRevenue) * 100}%`, minHeight: d.revenue > 0 ? 4 : 2 }}
                />
                <span className="text-[10px] text-noir-500">{new Date(d.date).toLocaleDateString("vi-VN", { day: "2-digit" })}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Best sellers */}
        <div className="rounded-xl border border-noir-100 bg-white p-6 dark:border-noir-800 dark:bg-noir-900">
          <h2 className="mb-4 font-display text-lg font-semibold">Best Sellers</h2>
          <div className="space-y-3">
            {(stats?.bestSellers || []).map((p) => (
              <div key={p.id} className="flex items-center gap-3">
                <img src={p.images?.[0]?.url} alt="" className="h-12 w-10 rounded object-cover" />
                <div className="flex-1">
                  <p className="line-clamp-1 text-sm font-medium">{p.name}</p>
                  <p className="text-xs text-noir-500">{p.totalSold} sold</p>
                </div>
                <p className="text-sm font-semibold">{formatPrice(p.salePrice ?? p.price)}</p>
              </div>
            ))}
            {(stats?.bestSellers || []).length === 0 && (
              <p className="py-10 text-center text-sm text-noir-500">No sales data yet</p>
            )}
          </div>
        </div>
      </div>

      {/* Recent orders */}
      <div className="rounded-xl border border-noir-100 bg-white dark:border-noir-800 dark:bg-noir-900">
        <div className="flex items-center justify-between border-b border-noir-100 p-4 dark:border-noir-800">
          <h2 className="font-display text-lg font-semibold">Recent Orders</h2>
          <Link to="/admin/orders" className="text-xs uppercase tracking-widest text-accent-500 hover:underline">
            View All
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-noir-50 text-left text-xs uppercase tracking-wider text-noir-500 dark:bg-noir-800">
              <tr>
                <th className="px-4 py-3">Order</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Total</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Date</th>
              </tr>
            </thead>
            <tbody>
              {recentOrders.map((order) => (
                <tr key={order.id} className="border-b border-noir-100 dark:border-noir-800">
                  <td className="px-4 py-3 font-mono">{order.orderNumber}</td>
                  <td className="px-4 py-3">{order.user?.name || order.customerName}</td>
                  <td className="px-4 py-3 font-semibold">{formatPrice(order.total)}</td>
                  <td className="px-4 py-3">
                    <span className="rounded-full bg-accent-100 px-3 py-1 text-xs dark:bg-accent-900/30 dark:text-accent-300">
                      {order.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-noir-500">{new Date(order.createdAt).toLocaleDateString("vi-VN")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}