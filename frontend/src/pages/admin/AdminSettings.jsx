import { useEffect, useState } from "react";
import { settingsApi } from "../../lib/api";
import toast from "react-hot-toast";

export default function AdminSettings() {
  const [settings, setSettings] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    settingsApi.all().then((res) => setSettings(res.data)).catch((err) => toast.error(err.message));
  }, []);

  const update = (section, field, value) => {
    setSettings((prev) => ({
      ...prev,
      [section]: { ...prev[section], [field]: value },
    }));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await settingsApi.updateMany(settings);
      toast.success("Cài đặt đã được lưu");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (!settings) return <div className="container-lux py-10"><div className="skeleton h-96 w-full" /></div>;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl font-semibold">Settings</h1>
        <button onClick={handleSave} disabled={saving} className="btn-accent !py-2.5 !text-xs">
          {saving ? "Saving..." : "Save Changes"}
        </button>
      </div>

      {/* Brand */}
      <div className="rounded-xl border border-noir-100 bg-white p-6 dark:border-noir-800 dark:bg-noir-900">
        <h2 className="mb-4 font-display text-lg font-semibold">Brand</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div><label className="label-lux">Brand Name</label><input value={settings.brand?.name} onChange={(e) => update("brand", "name", e.target.value)} className="input-lux" /></div>
          <div><label className="label-lux">Tagline</label><input value={settings.brand?.tagline} onChange={(e) => update("brand", "tagline", e.target.value)} className="input-lux" /></div>
          <div><label className="label-lux">Logo URL</label><input value={settings.brand?.logo} onChange={(e) => update("brand", "logo", e.target.value)} className="input-lux" /></div>
          <div><label className="label-lux">Favicon URL</label><input value={settings.brand?.favicon} onChange={(e) => update("brand", "favicon", e.target.value)} className="input-lux" /></div>
        </div>
      </div>

      {/* Appearance */}
      <div className="rounded-xl border border-noir-100 bg-white p-6 dark:border-noir-800 dark:bg-noir-900">
        <h2 className="mb-4 font-display text-lg font-semibold">Appearance</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label-lux">Primary Color</label>
            <div className="flex gap-2">
              <input type="color" value={settings.appearance?.primaryColor || "#1a1a1a"} onChange={(e) => update("appearance", "primaryColor", e.target.value)} className="h-11 w-14 cursor-pointer rounded border border-noir-200 dark:border-noir-700" />
              <input value={settings.appearance?.primaryColor} onChange={(e) => update("appearance", "primaryColor", e.target.value)} className="input-lux flex-1" />
            </div>
          </div>
          <div>
            <label className="label-lux">Accent Color</label>
            <div className="flex gap-2">
              <input type="color" value={settings.appearance?.accentColor || "#c9a962"} onChange={(e) => update("appearance", "accentColor", e.target.value)} className="h-11 w-14 cursor-pointer rounded border border-noir-200 dark:border-noir-700" />
              <input value={settings.appearance?.accentColor} onChange={(e) => update("appearance", "accentColor", e.target.value)} className="input-lux flex-1" />
            </div>
          </div>
        </div>
      </div>

      {/* Hero */}
      <div className="rounded-xl border border-noir-100 bg-white p-6 dark:border-noir-800 dark:bg-noir-900">
        <h2 className="mb-4 font-display text-lg font-semibold">Hero Section</h2>
        <div className="grid gap-4">
          <div><label className="label-lux">Hero Title</label><input value={settings.hero?.title} onChange={(e) => update("hero", "title", e.target.value)} className="input-lux" /></div>
          <div><label className="label-lux">Hero Subtitle</label><input value={settings.hero?.subtitle} onChange={(e) => update("hero", "subtitle", e.target.value)} className="input-lux" /></div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div><label className="label-lux">Hero Video URL</label><input value={settings.hero?.videoUrl} onChange={(e) => update("hero", "videoUrl", e.target.value)} className="input-lux" /></div>
            <div><label className="label-lux">Hero Fallback Image URL</label><input value={settings.hero?.image} onChange={(e) => update("hero", "image", e.target.value)} className="input-lux" /></div>
          </div>
        </div>
      </div>

      {/* Shipping & Tax */}
      <div className="rounded-xl border border-noir-100 bg-white p-6 dark:border-noir-800 dark:bg-noir-900">
        <h2 className="mb-4 font-display text-lg font-semibold">Shipping & Tax</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <div><label className="label-lux">Shipping Fee (VND)</label><input type="number" value={settings.shipping?.fee} onChange={(e) => update("shipping", "fee", Number(e.target.value))} className="input-lux" /></div>
          <div><label className="label-lux">Free Shipping Above (VND)</label><input type="number" value={settings.shipping?.freeShippingAbove} onChange={(e) => update("shipping", "freeShippingAbove", Number(e.target.value))} className="input-lux" /></div>
          <div><label className="label-lux">Tax Rate (%)</label><input type="number" value={settings.tax?.rate} onChange={(e) => update("tax", "rate", Number(e.target.value))} className="input-lux" /></div>
        </div>
      </div>

      {/* Contact */}
      <div className="rounded-xl border border-noir-100 bg-white p-6 dark:border-noir-800 dark:bg-noir-900">
        <h2 className="mb-4 font-display text-lg font-semibold">Contact Information</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div><label className="label-lux">Email</label><input value={settings.contact?.email} onChange={(e) => update("contact", "email", e.target.value)} className="input-lux" /></div>
          <div><label className="label-lux">Phone</label><input value={settings.contact?.phone} onChange={(e) => update("contact", "phone", e.target.value)} className="input-lux" /></div>
          <div className="sm:col-span-2"><label className="label-lux">Address</label><input value={settings.contact?.address} onChange={(e) => update("contact", "address", e.target.value)} className="input-lux" /></div>
        </div>
      </div>

      {/* Social */}
      <div className="rounded-xl border border-noir-100 bg-white p-6 dark:border-noir-800 dark:bg-noir-900">
        <h2 className="mb-4 font-display text-lg font-semibold">Social Links</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div><label className="label-lux">Facebook</label><input value={settings.social?.facebook} onChange={(e) => update("social", "facebook", e.target.value)} className="input-lux" /></div>
          <div><label className="label-lux">Instagram</label><input value={settings.social?.instagram} onChange={(e) => update("social", "instagram", e.target.value)} className="input-lux" /></div>
          <div><label className="label-lux">TikTok</label><input value={settings.social?.tiktok} onChange={(e) => update("social", "tiktok", e.target.value)} className="input-lux" /></div>
          <div><label className="label-lux">YouTube</label><input value={settings.social?.youtube} onChange={(e) => update("social", "youtube", e.target.value)} className="input-lux" /></div>
        </div>
      </div>
    </div>
  );
}