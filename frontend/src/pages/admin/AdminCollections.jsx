import { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { collectionsApi } from "../../lib/api";
import toast from "react-hot-toast";

export default function AdminCollections() {
  const [collections, setCollections] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: "", description: "", bannerImage: "", videoUrl: "" });

  const load = async () => {
    try {
      const res = await collectionsApi.list();
      setCollections(res.data || []);
    } catch (err) {
      toast.error(err.message);
    }
  };

  useEffect(() => { load(); }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await collectionsApi.create(form);
      toast.success("Đã tạo bộ sưu tập");
      setShowForm(false);
      setForm({ name: "", description: "", bannerImage: "", videoUrl: "" });
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Xóa bộ sưu tập?")) return;
    try {
      await collectionsApi.delete(id);
      toast.success("Đã xóa");
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl font-semibold">Collections</h1>
        <button onClick={() => setShowForm(!showForm)} className="btn-accent !py-2.5 !text-xs">
          <Plus size={14} /> Add Collection
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleCreate} className="rounded-xl border border-noir-100 bg-white p-6 dark:border-noir-800 dark:bg-noir-900">
          <div className="grid gap-4 sm:grid-cols-2">
            <div><label className="label-lux">Name *</label><input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input-lux" required /></div>
            <div><label className="label-lux">Banner Image URL</label><input value={form.bannerImage} onChange={(e) => setForm({ ...form, bannerImage: e.target.value })} className="input-lux" /></div>
            <div><label className="label-lux">Video URL</label><input value={form.videoUrl} onChange={(e) => setForm({ ...form, videoUrl: e.target.value })} className="input-lux" /></div>
            <div className="sm:col-span-2"><label className="label-lux">Description</label><input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="input-lux" /></div>
          </div>
          <div className="mt-4 flex gap-2">
            <button type="submit" className="btn-primary !py-2.5 !text-xs">Create</button>
            <button type="button" onClick={() => setShowForm(false)} className="btn-outline !py-2.5 !text-xs">Cancel</button>
          </div>
        </form>
      )}

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {collections.map((c) => (
          <div key={c.id} className="overflow-hidden rounded-xl border border-noir-100 bg-white dark:border-noir-800 dark:bg-noir-900">
            {c.bannerImage && <img src={c.bannerImage} alt="" className="h-32 w-full object-cover" />}
            <div className="flex items-center justify-between p-4">
              <div>
                <p className="font-medium">{c.name}</p>
                <p className="text-xs text-noir-500">{c._count?.products || 0} products</p>
              </div>
              <button onClick={() => handleDelete(c.id)} className="text-red-500"><Trash2 size={14} /></button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}