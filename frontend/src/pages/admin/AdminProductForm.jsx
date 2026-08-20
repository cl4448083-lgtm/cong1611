import { useEffect, useState, useRef } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { ArrowLeft, Camera, Upload, Plus, Trash2, X, Image as ImageIcon, Video } from "lucide-react";
import { productsApi, categoriesApi, brandsApi, collectionsApi, uploadApi } from "../../lib/api";
import toast from "react-hot-toast";

const EMPTY_FORM = {
  name: "", brandId: "", categoryId: "", collectionId: "", gender: "MEN",
  description: "", shortDescription: "", price: "", salePrice: "",
  sku: "", barcode: "", material: "", origin: "", careInstructions: "",
  weight: "", tags: [], seoTitle: "", seoDescription: "",
  isPublished: true, isBestSeller: false, isNew: true,
};

const SIZES = ["XS", "S", "M", "L", "XL", "XXL"];
const COLORS = ["Black", "White", "Beige", "Blue", "Red", "Brown", "Gray", "Green"];

export default function AdminProductForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = !!id;

  const [form, setForm] = useState(EMPTY_FORM);
  const [images, setImages] = useState([]);
  const [video, setVideo] = useState("");
  const [variants, setVariants] = useState([]);
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [collections, setCollections] = useState([]);
  const [saving, setSaving] = useState(false);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [tagInput, setTagInput] = useState("");
  const [newVariant, setNewVariant] = useState({ size: "M", color: "Black", sku: "", stock: 10, price: "" });
  const videoInputRef = useRef(null);
  const fileInputRef = useRef(null);
  const cameraRef = useRef(null);
  const streamRef = useRef(null);

  // Load reference data
  useEffect(() => {
    Promise.all([categoriesApi.list(), brandsApi.list(), collectionsApi.list()])
      .then(([catRes, brandRes, colRes]) => {
        setCategories(catRes.data || []);
        setBrands(brandRes.data || []);
        setCollections(colRes.data || []);
      })
      .catch(() => {});
  }, []);

  // Load product if editing
  useEffect(() => {
    if (id) {
      productsApi.getById(id).then((res) => {
        const p = res.data;
        setForm({
          name: p.name || "", brandId: p.brandId || "", categoryId: p.categoryId || "",
          collectionId: p.collectionId || "", gender: p.gender || "MEN",
          description: p.description || "", shortDescription: p.shortDescription || "",
          price: p.price || "", salePrice: p.salePrice || "", sku: p.sku || "",
          barcode: p.barcode || "", material: p.material || "", origin: p.origin || "",
          careInstructions: p.careInstructions || "", weight: p.weight || "",
          tags: p.tags || [], seoTitle: p.seoTitle || "", seoDescription: p.seoDescription || "",
          isPublished: p.isPublished, isBestSeller: p.isBestSeller, isNew: p.isNew,
        });
        setImages(p.images?.filter((img) => !img.isVideo) || []);
        setVideo(p.images?.find((img) => img.isVideo)?.url || "");
        setVariants(p.variants || []);
      }).catch((err) => toast.error(err.message));
    }
  }, [id]);

  // Camera cleanup
  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
    };
  }, []);

  const update = (field, value) => setForm((prev) => ({ ...prev, [field]: value }));

  const addTag = () => {
    if (tagInput.trim() && !form.tags.includes(tagInput.trim().toLowerCase())) {
      update("tags", [...form.tags, tagInput.trim().toLowerCase()]);
    }
    setTagInput("");
  };

  const removeTag = (tag) => update("tags", form.tags.filter((t) => t !== tag));

  // Image upload (file picker)
  const handleFiles = async (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;
    try {
      toast.loading("Uploading images...", { id: "upload" });
      const res = await uploadApi.images(files);
      const newImages = res.data.urls.map((url) => ({ url, isPrimary: images.length === 0, isVideo: false, sortOrder: images.length }));
      setImages([...images, ...newImages]);
      toast.success("Uploaded images", { id: "upload" });
    } catch (err) {
      toast.error(err.message, { id: "upload" });
    }
    e.target.value = "";
  };

  // Camera capture
  const openCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
      streamRef.current = stream;
      if (cameraRef.current) {
        cameraRef.current.srcObject = stream;
        await cameraRef.current.play();
      }
      setCameraOpen(true);
    } catch (err) {
      toast.error("Không thể truy cập camera: " + err.message);
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCameraOpen(false);
  };

  const capturePhoto = async () => {
    if (!cameraRef.current) return;
    const canvas = document.createElement("canvas");
    canvas.width = cameraRef.current.videoWidth;
    canvas.height = cameraRef.current.videoHeight;
    canvas.getContext("2d").drawImage(cameraRef.current, 0, 0);
    const dataUrl = canvas.toDataURL("image/jpeg", 0.9);
    try {
      toast.loading("Capturing...", { id: "cam" });
      const res = await uploadApi.camera(dataUrl);
      setImages([...images, { url: res.data.url, isPrimary: images.length === 0, isVideo: false, sortOrder: images.length }]);
      toast.success("Ảnh đã được chụp", { id: "cam" });
      stopCamera();
    } catch (err) {
      toast.error(err.message, { id: "cam" });
    }
  };

  // Video upload
  const handleVideo = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      toast.loading("Uploading video...", { id: "vid" });
      const res = await uploadApi.video(file);
      setVideo(res.data.url);
      toast.success("Video uploaded", { id: "vid" });
    } catch (err) {
      toast.error(err.message, { id: "vid" });
    }
    e.target.value = "";
  };

  const removeImage = (index) => {
    const newImages = images.filter((_, i) => i !== index);
    if (newImages.length > 0 && !newImages.some((img) => img.isPrimary)) {
      newImages[0].isPrimary = true;
    }
    setImages(newImages);
  };

  const setPrimary = (index) => {
    setImages(images.map((img, i) => ({ ...img, isPrimary: i === index })));
  };

  const addVariant = () => {
    if (!newVariant.sku && !newVariant.price) {
      setVariants([...variants, { ...newVariant, price: Number(newVariant.price) || Number(form.price) || 0, sku: newVariant.sku || `${form.sku}-${newVariant.size}-${newVariant.color}` }]);
      setNewVariant({ size: "M", color: "Black", sku: "", stock: 10, price: "" });
    } else {
      setVariants([...variants, { ...newVariant, price: Number(newVariant.price) || Number(form.price) || 0 }]);
      setNewVariant({ size: "M", color: "Black", sku: "", stock: 10, price: "" });
    }
  };

  const removeVariant = (index) => setVariants(variants.filter((_, i) => i !== index));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.price || !form.categoryId) {
      toast.error("Vui lòng nhập tên, giá và danh mục");
      return;
    }
    setSaving(true);
    try {
      const payload = {
        ...form,
        price: Number(form.price),
        salePrice: form.salePrice ? Number(form.salePrice) : null,
        weight: form.weight ? Number(form.weight) : null,
        images: [
          ...images.map((img) => ({ url: img.url, alt: form.name, isPrimary: img.isPrimary })),
          ...(video ? [{ url: video, isPrimary: false, isVideo: true }] : []),
        ],
        variants: variants.map((v) => ({ ...v, price: Number(v.price), stock: Number(v.stock) })),
      };

      if (isEdit) {
        await productsApi.update(id, payload);
        toast.success("Sản phẩm đã được cập nhật");
      } else {
        await productsApi.create(payload);
        toast.success("Sản phẩm đã được tạo");
      }
      navigate("/admin/products");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex items-center gap-4">
        <Link to="/admin/products" className="rounded-full p-2 hover:bg-noir-100 dark:hover:bg-noir-800">
          <ArrowLeft size={20} />
        </Link>
        <h1 className="font-display text-2xl font-semibold">{isEdit ? "Edit Product" : "Add Product"}</h1>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Images section */}
        <div className="rounded-xl border border-noir-100 bg-white p-6 dark:border-noir-800 dark:bg-noir-900">
          <h2 className="mb-4 font-display text-lg font-semibold">Images & Media</h2>

          {/* Image grid */}
          <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
            {images.map((img, i) => (
              <div key={i} className="group relative aspect-square overflow-hidden rounded-lg border border-noir-200 dark:border-noir-700">
                <img src={img.url} alt="" className="h-full w-full object-cover" />
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-black/50 opacity-0 transition-opacity group-hover:opacity-100">
                  <button type="button" onClick={() => setPrimary(i)} className="rounded-full bg-white px-3 py-1 text-xs font-medium text-noir-950">
                    {img.isPrimary ? "Primary ✓" : "Set Primary"}
                  </button>
                  <button type="button" onClick={() => removeImage(i)} className="rounded-full bg-red-500 px-3 py-1 text-xs text-white">
                    Remove
                  </button>
                </div>
              </div>
            ))}

            {/* Image upload buttons */}
            <button type="button" onClick={() => fileInputRef.current?.click()} className="flex aspect-square flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed border-noir-300 text-noir-500 transition-colors hover:border-accent-400 hover:text-accent-500 dark:border-noir-700">
              <Upload size={24} />
              <span className="text-xs">Upload Images</span>
            </button>
            <input ref={fileInputRef} type="file" accept="image/*" multiple hidden onChange={handleFiles} />

            <button type="button" onClick={openCamera} className="flex aspect-square flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed border-noir-300 text-noir-500 transition-colors hover:border-accent-400 hover:text-accent-500 dark:border-noir-700">
              <Camera size={24} />
              <span className="text-xs">Take Photo</span>
            </button>

            {/* Video upload */}
            <button type="button" onClick={() => videoInputRef.current?.click()} className="flex aspect-square flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed border-noir-300 text-noir-500 transition-colors hover:border-accent-400 hover:text-accent-500 dark:border-noir-700">
              <Video size={24} />
              <span className="text-xs">Upload Video</span>
            </button>
            <input ref={videoInputRef} type="file" accept="video/*" hidden onChange={handleVideo} />
          </div>

          {video && (
            <div className="mt-3 flex items-center gap-3">
              <video src={video} className="h-16 w-24 rounded object-cover" muted />
              <p className="flex-1 truncate text-sm text-noir-500">Product video</p>
              <button type="button" onClick={() => setVideo("")} className="text-red-500">
                <X size={16} />
              </button>
            </div>
          )}
        </div>

        {/* Camera modal */}
        {cameraOpen && (
          <div className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-black/90 p-4">
            <div className="w-full max-w-lg overflow-hidden rounded-2xl bg-noir-950">
              <video ref={cameraRef} className="aspect-video w-full object-cover" muted playsInline />
              <div className="flex justify-center gap-3 p-4">
                <button type="button" onClick={capturePhoto} className="btn-accent">
                  <Camera size={16} /> Capture
                </button>
                <button type="button" onClick={stopCamera} className="btn-outline !border-white !text-white">
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Basic info */}
        <div className="rounded-xl border border-noir-100 bg-white p-6 dark:border-noir-800 dark:bg-noir-900">
          <h2 className="mb-4 font-display text-lg font-semibold">Basic Information</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="label-lux">Product Name *</label>
              <input value={form.name} onChange={(e) => update("name", e.target.value)} className="input-lux" required />
            </div>
            <div>
              <label className="label-lux">Brand</label>
              <select value={form.brandId} onChange={(e) => update("brandId", e.target.value)} className="input-lux">
                <option value="">Select brand</option>
                {brands.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
              </select>
            </div>
            <div>
              <label className="label-lux">Category *</label>
              <select value={form.categoryId} onChange={(e) => update("categoryId", e.target.value)} className="input-lux" required>
                <option value="">Select category</option>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name} ({c.gender})</option>)}
              </select>
            </div>
            <div>
              <label className="label-lux">Collection</label>
              <select value={form.collectionId} onChange={(e) => update("collectionId", e.target.value)} className="input-lux">
                <option value="">None</option>
                {collections.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div>
              <label className="label-lux">Gender</label>
              <select value={form.gender} onChange={(e) => update("gender", e.target.value)} className="input-lux">
                <option value="MEN">Men</option>
                <option value="WOMEN">Women</option>
                <option value="UNISEX">Unisex</option>
              </select>
            </div>
            <div>
              <label className="label-lux">Price (VND) *</label>
              <input type="number" value={form.price} onChange={(e) => update("price", e.target.value)} className="input-lux" required />
            </div>
            <div>
              <label className="label-lux">Sale Price (VND)</label>
              <input type="number" value={form.salePrice} onChange={(e) => update("salePrice", e.target.value)} className="input-lux" />
            </div>
            <div>
              <label className="label-lux">SKU</label>
              <input value={form.sku} onChange={(e) => update("sku", e.target.value)} className="input-lux" />
            </div>
            <div>
              <label className="label-lux">Barcode</label>
              <input value={form.barcode} onChange={(e) => update("barcode", e.target.value)} className="input-lux" />
            </div>
            <div className="sm:col-span-2">
              <label className="label-lux">Short Description</label>
              <textarea value={form.shortDescription} onChange={(e) => update("shortDescription", e.target.value)} className="input-lux min-h-[60px]" />
            </div>
            <div className="sm:col-span-2">
              <label className="label-lux">Description</label>
              <textarea value={form.description} onChange={(e) => update("description", e.target.value)} className="input-lux min-h-[100px]" />
            </div>
            <div>
              <label className="label-lux">Material</label>
              <input value={form.material} onChange={(e) => update("material", e.target.value)} className="input-lux" />
            </div>
            <div>
              <label className="label-lux">Origin</label>
              <input value={form.origin} onChange={(e) => update("origin", e.target.value)} className="input-lux" />
            </div>
            <div className="sm:col-span-2">
              <label className="label-lux">Care Instructions</label>
              <input value={form.careInstructions} onChange={(e) => update("careInstructions", e.target.value)} className="input-lux" />
            </div>
          </div>

          {/* Tags */}
          <div className="mt-4">
            <label className="label-lux">Tags</label>
            <div className="flex gap-2">
              <input value={tagInput} onChange={(e) => setTagInput(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addTag(); } }} placeholder="Add tag and press Enter" className="input-lux flex-1" />
              <button type="button" onClick={addTag} className="btn-outline !px-4 !py-2 !text-xs">Add</button>
            </div>
            {form.tags.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-2">
                {form.tags.map((tag) => (
                  <span key={tag} className="flex items-center gap-1 rounded-full bg-noir-100 px-3 py-1 text-xs dark:bg-noir-800">
                    {tag}
                    <button type="button" onClick={() => removeTag(tag)} className="text-noir-400 hover:text-red-500"><X size={12} /></button>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Toggles */}
          <div className="mt-4 flex flex-wrap gap-6">
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={form.isPublished} onChange={(e) => update("isPublished", e.target.checked)} className="accent-noir-950" />
              Published
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={form.isBestSeller} onChange={(e) => update("isBestSeller", e.target.checked)} className="accent-noir-950" />
              Best Seller
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={form.isNew} onChange={(e) => update("isNew", e.target.checked)} className="accent-noir-950" />
              New
            </label>
          </div>
        </div>

        {/* Variants */}
        <div className="rounded-xl border border-noir-100 bg-white p-6 dark:border-noir-800 dark:bg-noir-900">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold">Variants</h2>
            <button type="button" onClick={addVariant} className="btn-accent !py-2 !text-xs"><Plus size={14} /> Add Variant</button>
          </div>

          {/* New variant form */}
          <div className="mb-4 grid gap-2 rounded-lg bg-noir-50 p-3 sm:grid-cols-6 dark:bg-noir-800">
            <select value={newVariant.size} onChange={(e) => setNewVariant({ ...newVariant, size: e.target.value })} className="input-lux !py-2 text-sm">
              {SIZES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
            <select value={newVariant.color} onChange={(e) => setNewVariant({ ...newVariant, color: e.target.value })} className="input-lux !py-2 text-sm">
              {COLORS.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
            <input placeholder="SKU (optional)" value={newVariant.sku} onChange={(e) => setNewVariant({ ...newVariant, sku: e.target.value })} className="input-lux !py-2 text-sm sm:col-span-2" />
            <input type="number" placeholder="Stock" value={newVariant.stock} onChange={(e) => setNewVariant({ ...newVariant, stock: e.target.value })} className="input-lux !py-2 text-sm" />
            <input type="number" placeholder="Price" value={newVariant.price} onChange={(e) => setNewVariant({ ...newVariant, price: e.target.value })} className="input-lux !py-2 text-sm" />
          </div>

          {/* Variant list */}
          {variants.length > 0 && (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-noir-50 text-left text-xs uppercase text-noir-500 dark:bg-noir-800">
                  <tr>
                    <th className="px-3 py-2">Size</th>
                    <th className="px-3 py-2">Color</th>
                    <th className="px-3 py-2">SKU</th>
                    <th className="px-3 py-2">Stock</th>
                    <th className="px-3 py-2">Price</th>
                    <th className="px-3 py-2"></th>
                  </tr>
                </thead>
                <tbody>
                  {variants.map((v, i) => (
                    <tr key={i} className="border-b border-noir-100 dark:border-noir-800">
                      <td className="px-3 py-2">{v.size}</td>
                      <td className="px-3 py-2">{v.color}</td>
                      <td className="px-3 py-2 font-mono text-xs">{v.sku}</td>
                      <td className="px-3 py-2">{v.stock}</td>
                      <td className="px-3 py-2">{formatPrice2(v.price)}</td>
                      <td className="px-3 py-2">
                        <button type="button" onClick={() => removeVariant(i)} className="text-red-500"><Trash2 size={14} /></button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Submit */}
        <div className="flex gap-3">
          <button type="submit" disabled={saving} className="btn-primary flex-1 !py-4">
            {saving ? "Saving..." : isEdit ? "Update Product" : "Create Product"}
          </button>
          <Link to="/admin/products" className="btn-outline !py-4">Cancel</Link>
        </div>
      </form>
    </div>
  );
}

function formatPrice2(num) {
  return new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND", maximumFractionDigits: 0 }).format(num);
}