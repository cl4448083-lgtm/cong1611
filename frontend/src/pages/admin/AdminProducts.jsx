import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Plus, Search, Pencil, Trash2, Copy, Eye, EyeOff, CheckSquare } from "lucide-react";
import { adminApi, productsApi } from "../../lib/api";
import { formatPrice } from "../../components/ProductCard";
import toast from "react-hot-toast";

export default function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [selected, setSelected] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const load = async () => {
    setLoading(true);
    try {
      const res = await adminApi.products({ page, limit: 20, search, status });
      setProducts(res.data || []);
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
  }, [page, search, status]);

  const handleDelete = async (id) => {
    if (!confirm("Xóa sản phẩm này?")) return;
    try {
      await productsApi.delete(id);
      toast.success("Đã xóa sản phẩm");
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleDuplicate = async (id) => {
    try {
      await productsApi.duplicate(id);
      toast.success("Đã nhân bản sản phẩm");
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleBulk = async (action) => {
    if (selected.length === 0) return;
    try {
      await productsApi.bulk({ ids: selected, action });
      toast.success(`Đã thực hiện trên ${selected.length} sản phẩm`);
      setSelected([]);
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const toggleSelect = (id) => {
    setSelected((prev) => prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-2xl font-semibold">Products</h1>
        <Link to="/admin/products/new" className="btn-accent !py-2.5 !text-xs">
          <Plus size={14} /> Add Product
        </Link>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-noir-400" />
          <input
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search products..."
            className="input-lux !pl-9"
          />
        </div>
        <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} className="input-lux w-auto">
          <option value="">All status</option>
          <option value="published">Published</option>
          <option value="draft">Draft</option>
          <option value="hidden">Hidden</option>
        </select>
      </div>

      {/* Bulk actions */}
      {selected.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 rounded-lg bg-accent-50 p-3 dark:bg-accent-900/20">
          <span className="text-sm font-medium">{selected.length} selected</span>
          <button onClick={() => handleBulk("publish")} className="rounded bg-noir-950 px-3 py-1.5 text-xs text-white">Publish</button>
          <button onClick={() => handleBulk("hide")} className="rounded bg-noir-950 px-3 py-1.5 text-xs text-white">Hide</button>
          <button onClick={() => handleBulk("delete")} className="rounded bg-red-500 px-3 py-1.5 text-xs text-white">Delete</button>
          <button onClick={() => setSelected([])} className="text-xs text-noir-500 hover:underline">Clear</button>
        </div>
      )}

      {/* Table */}
      <div className="overflow-x-auto rounded-xl border border-noir-100 bg-white dark:border-noir-800 dark:bg-noir-900">
        <table className="w-full text-sm">
          <thead className="bg-noir-50 text-left text-xs uppercase tracking-wider text-noir-500 dark:bg-noir-800">
            <tr>
              <th className="w-10 px-4 py-3"><CheckSquare size={14} /></th>
              <th className="px-4 py-3">Product</th>
              <th className="px-4 py-3">Price</th>
              <th className="px-4 py-3">Stock</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={6} className="px-4 py-10 text-center text-noir-500">Loading...</td></tr>
            ) : products.length === 0 ? (
              <tr><td colSpan={6} className="px-4 py-10 text-center text-noir-500">No products found</td></tr>
            ) : products.map((p) => (
              <tr key={p.id} className="border-b border-noir-100 dark:border-noir-800">
                <td className="px-4 py-3">
                  <input type="checkbox" checked={selected.includes(p.id)} onChange={() => toggleSelect(p.id)} className="accent-noir-950" />
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <img src={p.images?.[0]?.url} alt="" className="h-12 w-10 rounded object-cover" />
                    <div>
                      <p className="font-medium">{p.name}</p>
                      <p className="text-xs text-noir-500">{p.sku}</p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3">
                  <p className="font-semibold">{formatPrice(p.salePrice ?? p.price)}</p>
                  {p.salePrice && <p className="text-xs text-noir-400 line-through">{formatPrice(p.price)}</p>}
                </td>
                <td className="px-4 py-3">
                  <span className={p.variants?.reduce((s, v) => s + v.stock, 0) <= 5 ? "text-red-500" : ""}>
                    {p.variants?.reduce((s, v) => s + v.stock, 0) || 0}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <span className={`rounded-full px-2 py-1 text-xs ${
                    p.isHidden ? "bg-gray-100 text-gray-600 dark:bg-gray-800" :
                    p.isPublished ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300" :
                    "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-300"
                  }`}>
                    {p.isHidden ? "Hidden" : p.isPublished ? "Published" : "Draft"}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex gap-1">
                    <Link to={`/admin/products/${p.id}/edit`} className="rounded p-1.5 hover:bg-noir-100 dark:hover:bg-noir-800" title="Edit">
                      <Pencil size={14} />
                    </Link>
                    <button onClick={() => handleDuplicate(p.id)} className="rounded p-1.5 hover:bg-noir-100 dark:hover:bg-noir-800" title="Duplicate">
                      <Copy size={14} />
                    </button>
                    <button onClick={() => handleDelete(p.id)} className="rounded p-1.5 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20" title="Delete">
                      <Trash2 size={14} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center gap-2">
          {[...Array(totalPages)].map((_, i) => (
            <button
              key={i}
              onClick={() => setPage(i + 1)}
              className={`h-9 w-9 rounded-full text-sm ${page === i + 1 ? "bg-noir-950 text-white dark:bg-white dark:text-noir-950" : "border border-noir-200 dark:border-noir-700"}`}
            >
              {i + 1}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}