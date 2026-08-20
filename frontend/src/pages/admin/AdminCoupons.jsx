import { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { couponsApi } from "../../lib/api";
import toast from "react-hot-toast";

const EMPTY = { code: "", description: "", type: "PERCENT", value: "", minOrder: "", maxDiscount: "", startDate: "", endDate: "", usageLimit: "" };

export default function AdminCoupons() {
  const [coupons, setCoupons] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY);

  const load = async () => {
    try {
      const res = await couponsApi.list();
      setCoupons(res.data || []);
    } catch (err) {
      toast.error(err.message);
    }
  };

  useEffect(() => { load(); }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await couponsApi.create({
        ...form,
        value: Number(form.value),
        minOrder: Number(form.minOrder) || 0,
        maxDiscount: form.maxDiscount ? Number(form.maxDiscount) : null,
        usageLimit: form.usageLimit ? Number(form.usageLimit) : null,
        startDate: form.startDate || new Date().toISOString(),
        endDate: form.endDate || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
      });
      toast.success("Đã tạo mã giảm giá");
      setShowForm(false);
      setForm(EMPTY);
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Xóa mã giảm giá?")) return;
    try {
      await couponsApi.delete(id);
      toast.success("Đã xóa");
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl font-semibold">Coupons</h1>
        <button onClick={() => setShowForm(!showForm)} className="btn-accent !py-2.5 !text-xs">
          <Plus size={14} /> Add Coupon
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleCreate} className="rounded-xl border border-noir-100 bg-white p-6 dark:border-noir-800 dark:bg-noir-900">
          <div className="grid gap-4 sm:grid-cols-2">
            <div><label className="label-lux">Code *</label><input value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })} className="input-lux" required /></div>
            <div><label className="label-lux">Description</label><input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="input-lux" /></div>
            <div>
              <label className="label-lux">Type</label>
              <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} className="input-lux">
                <option value="PERCENT">Percent (%)</option>
                <option value="FIXED">Fixed (VND)</option>
              </select>
            </div>
            <div><label className="label-lux">Value *</label><input type="number" value={form.value} onChange={(e) => setForm({ ...form, value: e.target.value })} className="input-lux" required /></div>
            <div><label className="label-lux">Min Order</label><input type="number" value={form.minOrder} onChange={(e) => setForm({ ...form, minOrder: e.target.value })} className="input-lux" /></div>
            <div><label className="label-lux">Max Discount</label><input type="number" value={form.maxDiscount} onChange={(e) => setForm({ ...form, maxDiscount: e.target.value })} className="input-lux" /></div>
            <div><label className="label-lux">Start Date</label><input type="datetime-local" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} className="input-lux" /></div>
            <div><label className="label-lux">End Date</label><input type="datetime-local" value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} className="input-lux" /></div>
            <div><label className="label-lux">Usage Limit</label><input type="number" value={form.usageLimit} onChange={(e) => setForm({ ...form, usageLimit: e.target.value })} className="input-lux" /></div>
          </div>
          <div className="mt-4 flex gap-2">
            <button type="submit" className="btn-primary !py-2.5 !text-xs">Create</button>
            <button type="button" onClick={() => setShowForm(false)} className="btn-outline !py-2.5 !text-xs">Cancel</button>
          </div>
        </form>
      )}

      <div className="overflow-x-auto rounded-xl border border-noir-100 bg-white dark:border-noir-800 dark:bg-noir-900">
        <table className="w-full text-sm">
          <thead className="bg-noir-50 text-left text-xs uppercase tracking-wider text-noir-500 dark:bg-noir-800">
            <tr>
              <th className="px-4 py-3">Code</th>
              <th className="px-4 py-3">Type</th>
              <th className="px-4 py-3">Value</th>
              <th className="px-4 py-3">Min Order</th>
              <th className="px-4 py-3">Used</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {coupons.map((c) => (
              <tr key={c.id} className="border-b border-noir-100 dark:border-noir-800">
                <td className="px-4 py-3 font-mono font-semibold">{c.code}</td>
                <td className="px-4 py-3">{c.type}</td>
                <td className="px-4 py-3">{c.type === "PERCENT" ? `${c.value}%` : formatPrice2(c.value)}</td>
                <td className="px-4 py-3">{formatPrice2(c.minOrder)}</td>
                <td className="px-4 py-3">{c.usedCount}/{c.usageLimit || "∞"}</td>
                <td className="px-4 py-3">
                  <span className={`rounded-full px-2 py-1 text-xs ${c.isActive ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300" : "bg-gray-100 text-gray-600 dark:bg-gray-800"}`}>
                    {c.isActive ? "Active" : "Inactive"}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <button onClick={() => handleDelete(c.id)} className="text-red-500"><Trash2 size={14} /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function formatPrice2(num) {
  return new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND", maximumFractionDigits: 0 }).format(num);
}