import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Search } from "lucide-react";
import { adminApi } from "../../lib/api";
import { formatPrice } from "../../components/ProductCard";
import toast from "react-hot-toast";

export default function AdminCustomers() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const load = async () => {
    setLoading(true);
    try {
      const res = await adminApi.customers({ page, limit: 20, search });
      setCustomers(res.data || []);
      setTotalPages(res.pagination?.totalPages || 1);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(load, 300);
    return () => clearTimeout(timer);
  }, [page, search]);

  const toggleActive = async (id) => {
    try {
      await adminApi.toggleCustomer(id);
      toast.success("Đã cập nhật trạng thái");
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="space-y-4">
      <h1 className="font-display text-2xl font-semibold">Customers</h1>

      <div className="relative max-w-md">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-noir-400" />
        <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Search customers..." className="input-lux !pl-9" />
      </div>

      <div className="overflow-x-auto rounded-xl border border-noir-100 bg-white dark:border-noir-800 dark:bg-noir-900">
        <table className="w-full text-sm">
          <thead className="bg-noir-50 text-left text-xs uppercase tracking-wider text-noir-500 dark:bg-noir-800">
            <tr>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Phone</th>
              <th className="px-4 py-3">Orders</th>
              <th className="px-4 py-3">Total Spent</th>
              <th className="px-4 py-3">Joined</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={7} className="px-4 py-10 text-center text-noir-500">Loading...</td></tr>
            ) : customers.length === 0 ? (
              <tr><td colSpan={7} className="px-4 py-10 text-center text-noir-500">No customers found</td></tr>
            ) : customers.map((c) => (
              <tr key={c.id} className="border-b border-noir-100 dark:border-noir-800">
                <td className="px-4 py-3">
                  <Link to={`/admin/customers/${c.id}`} className="flex items-center gap-3 hover:text-accent-500">
                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-noir-950 text-sm font-bold text-white dark:bg-accent-400 dark:text-noir-950">
                      {c.name?.[0]?.toUpperCase()}
                    </div>
                    <div>
                      <p className="font-medium">{c.name}</p>
                      <p className="text-xs text-noir-500">{c.email}</p>
                    </div>
                  </Link>
                </td>
                <td className="px-4 py-3">{c.phone || "—"}</td>
                <td className="px-4 py-3">{c._count?.orders || 0}</td>
                <td className="px-4 py-3 font-semibold">{formatPrice(c.totalSpent || 0)}</td>
                <td className="px-4 py-3 text-noir-500">{new Date(c.createdAt).toLocaleDateString("vi-VN")}</td>
                <td className="px-4 py-3">
                  <span className={`rounded-full px-2 py-1 text-xs ${c.isActive ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300" : "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300"}`}>
                    {c.isActive ? "Active" : "Blocked"}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex gap-2">
                    <Link to={`/admin/customers/${c.id}`} className="text-xs text-accent-500 hover:underline">View</Link>
                    <button onClick={() => toggleActive(c.id)} className="text-xs text-noir-500 hover:text-red-500">
                      {c.isActive ? "Block" : "Unblock"}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="flex justify-center gap-2">
          {[...Array(totalPages)].map((_, i) => (
            <button key={i} onClick={() => setPage(i + 1)} className={`h-9 w-9 rounded-full text-sm ${page === i + 1 ? "bg-noir-950 text-white dark:bg-white dark:text-noir-950" : "border border-noir-200 dark:border-noir-700"}`}>
              {i + 1}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}