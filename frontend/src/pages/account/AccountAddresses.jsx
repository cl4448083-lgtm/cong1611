import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { MapPin, Plus, Trash2 } from "lucide-react";
import { usersApi } from "../../lib/api";
import { useStore } from "../../context/StoreContext";
import toast from "react-hot-toast";

export default function AccountAddresses() {
  const { user } = useStore();
  const [addresses, setAddresses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ fullName: "", phone: "", address: "", province: "", district: "", ward: "", isDefault: false });

  useEffect(() => {
    const load = async () => {
      try {
        const res = await usersApi.addresses();
        setAddresses(res.data || []);
      } catch (err) {
        toast.error(err.message);
      } finally {
        setLoading(false);
      }
    };
    if (user) load();
  }, [user]);

  if (!user) return <Navigate to="/login" replace />;

  const handleAdd = async (e) => {
    e.preventDefault();
    try {
      const res = await usersApi.addAddress(form);
      setAddresses([...addresses, res.data]);
      setShowForm(false);
      setForm({ fullName: "", phone: "", address: "", province: "", district: "", ward: "", isDefault: false });
      toast.success("Đã thêm địa chỉ");
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleDelete = async (id) => {
    try {
      await usersApi.deleteAddress(id);
      setAddresses(addresses.filter((a) => a.id !== id));
      toast.success("Đã xóa địa chỉ");
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="container-lux py-10">
      <div className="mb-8 flex items-center justify-between">
        <h1 className="font-display text-3xl font-semibold">My Addresses</h1>
        <button onClick={() => setShowForm(!showForm)} className="btn-accent !py-2.5 !text-xs">
          <Plus size={14} /> Add Address
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleAdd} className="mb-8 rounded-lg border border-noir-100 p-6 dark:border-noir-800">
          <div className="grid gap-4 sm:grid-cols-2">
            <div><label className="label-lux">Họ tên *</label><input value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} className="input-lux" required /></div>
            <div><label className="label-lux">Số điện thoại *</label><input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="input-lux" required /></div>
            <div className="sm:col-span-2"><label className="label-lux">Địa chỉ *</label><input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className="input-lux" required /></div>
            <div><label className="label-lux">Tỉnh/Thành phố</label><input value={form.province} onChange={(e) => setForm({ ...form, province: e.target.value })} className="input-lux" /></div>
            <div><label className="label-lux">Quận/Huyện</label><input value={form.district} onChange={(e) => setForm({ ...form, district: e.target.value })} className="input-lux" /></div>
            <div><label className="label-lux">Phường/Xã</label><input value={form.ward} onChange={(e) => setForm({ ...form, ward: e.target.value })} className="input-lux" /></div>
            <div className="flex items-center gap-2">
              <input type="checkbox" checked={form.isDefault} onChange={(e) => setForm({ ...form, isDefault: e.target.checked })} className="accent-noir-950" />
              <span className="text-sm">Đặt làm địa chỉ mặc định</span>
            </div>
          </div>
          <div className="mt-4 flex gap-2">
            <button type="submit" className="btn-primary !py-2.5 !text-xs">Save Address</button>
            <button type="button" onClick={() => setShowForm(false)} className="btn-outline !py-2.5 !text-xs">Cancel</button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="space-y-4">{[...Array(2)].map((_, i) => <div key={i} className="skeleton h-32 w-full" />)}</div>
      ) : addresses.length === 0 ? (
        <div className="py-20 text-center">
          <MapPin size={48} className="mx-auto text-noir-300" />
          <p className="mt-4 font-display text-xl">No addresses yet</p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {addresses.map((addr) => (
            <div key={addr.id} className="rounded-lg border border-noir-100 p-5 dark:border-noir-800">
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-medium">{addr.fullName}</p>
                  <p className="text-sm text-noir-500">{addr.phone}</p>
                  <p className="mt-2 text-sm">{addr.address}</p>
                  <p className="text-sm text-noir-500">{[addr.ward, addr.district, addr.province].filter(Boolean).join(", ")}</p>
                </div>
                <button onClick={() => handleDelete(addr.id)} className="text-noir-400 hover:text-red-500">
                  <Trash2 size={16} />
                </button>
              </div>
              {addr.isDefault && (
                <span className="mt-3 inline-block rounded-full bg-accent-100 px-3 py-1 text-xs text-accent-700 dark:bg-accent-900/30 dark:text-accent-300">
                  Default
                </span>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}