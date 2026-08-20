import { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { brandsApi } from "../../lib/api";
import toast from "react-hot-toast";

export default function AdminBrands() {
  const [brands, setBrands] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: "", description: "", logo: "" });

  const load = async () => {
    try {
      const res = await brandsApi.list();
      setBrands(res.data || []);
    } catch (err) {
      toast.error(err.message);
    }
  };

  useEffect(() => { load(); }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await brandsApi.create(form);
      toast.success("Đã tạo thương hiệu");
      setShowForm(false);
      setForm({ name: "", description: "", logo: "" });
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Xóa thương hiệu?")) return;
    try {
      await brandsApi.delete(id);
      toast.success("Đã xóa");
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl font-semibold">Brands</h1>
        <button onClick={() => setShowForm(!showForm)} className="btn-accent !py-2.5 !text-xs">
          <Plus size={14} /> Add Brand
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleCreate} className="rounded-xl border border-noir-100 bg-white p-6 dark:border-noir-800 dark:bg-noir-900">
          <div className="grid gap-4 sm:grid-cols-2">
            <div><label className="label-lux">Name *</label><input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input-lux" required /></div>
            <div><label className="label-lux">Logo URL</label><input value={form.logo} onChange={(e) => setForm({ ...form, logo: e.target.value })} className="input-lux" /></div>
            <div className="sm:col-span-2"><label className="label-lux">Description</label><input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="input-lux" /></div>
          </div>
          <div className="mt-4 flex gap-2">
            <button type="submit" className="btn-primary !py-2.5 !text-xs">Create</button>
            <button type="button" onClick={() => setShowForm(false)} className="btn-outline !py-2.5 !text-xs">Cancel</button>
          </div>
        </form>
      )}

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {brands.map((b) => (
          <div key={b.id} className="flex items-center gap-3 rounded-xl border border-noir-100 bg-white p-4 dark:border-noir-800 dark:bg-noir-900">
            {b.logo && <img src={b.logo} alt="" className="h-12 w-12 rounded object-cover" />}
            <div className="flex-1">
              <p className="font-medium">{b.name}</p>
              <p className="text-xs text-noir-500">{b._count?.products || 0} products</p>
            </div>
            <button onClick={() => handleDelete(b.id)} className="text-red-500"><Trash2 size={14} /></button>
          </div>
        ))}
      </div>
    </div>
  );
}