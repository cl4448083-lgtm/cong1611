import { useEffect, useState } from "react";
import { adminApi } from "../../lib/api";
import { Star, Trash2 } from "lucide-react";
import toast from "react-hot-toast";

export default function AdminReviews() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try {
      const res = await adminApi.reviews({ limit: 50 });
      setReviews(res.data || []);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const toggle = async (id) => {
    try {
      await adminApi.toggleReview(id);
      toast.success("Đã cập nhật");
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const remove = async (id) => {
    if (!confirm("Xóa đánh giá?")) return;
    try {
      await adminApi.deleteReview(id);
      toast.success("Đã xóa");
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="space-y-4">
      <h1 className="font-display text-2xl font-semibold">Reviews</h1>
      <div className="space-y-3">
        {loading ? (
          <div className="skeleton h-32 w-full" />
        ) : reviews.length === 0 ? (
          <p className="py-10 text-center text-noir-500">No reviews yet</p>
        ) : reviews.map((r) => (
          <div key={r.id} className="rounded-xl border border-noir-100 bg-white p-4 dark:border-noir-800 dark:bg-noir-900">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-noir-950 text-sm font-bold text-white dark:bg-accent-400 dark:text-noir-950">
                  {r.user?.name?.[0]?.toUpperCase()}
                </div>
                <div>
                  <p className="text-sm font-medium">{r.user?.name}</p>
                  <div className="flex">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} size={12} className={i < r.rating ? "fill-accent-400 text-accent-400" : "text-noir-300"} />
                    ))}
                  </div>
                </div>
              </div>
              <div className="flex gap-2">
                <button onClick={() => toggle(r.id)} className={`rounded-full px-3 py-1 text-xs ${r.isActive ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300" : "bg-gray-100 text-gray-600 dark:bg-gray-800"}`}>
                  {r.isActive ? "Active" : "Hidden"}
                </button>
                <button onClick={() => remove(r.id)} className="text-red-500"><Trash2 size={14} /></button>
              </div>
            </div>
            <p className="mt-3 text-sm">"{r.comment}"</p>
            <p className="mt-2 text-xs text-noir-500">on {r.product?.name} · {new Date(r.createdAt).toLocaleDateString("vi-VN")}</p>
          </div>
        ))}
      </div>
    </div>
  );
}