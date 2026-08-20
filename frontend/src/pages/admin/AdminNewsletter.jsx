import { useEffect, useState } from "react";
import { newsletterApi } from "../../lib/api";
import { Trash2 } from "lucide-react";
import toast from "react-hot-toast";

export default function AdminNewsletter() {
  const [subscribers, setSubscribers] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try {
      const res = await newsletterApi.subscribers();
      setSubscribers(res.data || []);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleDelete = async (id) => {
    try {
      await newsletterApi.delete(id);
      toast.success("Đã xóa email");
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="space-y-4">
      <h1 className="font-display text-2xl font-semibold">Newsletter Subscribers</h1>

      <div className="rounded-xl border border-noir-100 bg-white dark:border-noir-800 dark:bg-noir-900">
        <table className="w-full text-sm">
          <thead className="bg-noir-50 text-left text-xs uppercase tracking-wider text-noir-500 dark:bg-noir-800">
            <tr>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Subscribed</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={3} className="px-4 py-10 text-center text-noir-500">Loading...</td></tr>
            ) : subscribers.length === 0 ? (
              <tr><td colSpan={3} className="px-4 py-10 text-center text-noir-500">No subscribers yet</td></tr>
            ) : subscribers.map((s) => (
              <tr key={s.id} className="border-b border-noir-100 dark:border-noir-800">
                <td className="px-4 py-3">{s.email}</td>
                <td className="px-4 py-3 text-noir-500">{new Date(s.createdAt).toLocaleDateString("vi-VN")}</td>
                <td className="px-4 py-3">
                  <button onClick={() => handleDelete(s.id)} className="text-red-500"><Trash2 size={14} /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}