import { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Heart, ShoppingBag, Star, Minus, Plus, Truck, RefreshCw, ShieldCheck, ZoomIn, ChevronRight } from "lucide-react";
import { productsApi, reviewsApi, usersApi } from "../lib/api";
import toast from "react-hot-toast";
import { useStore } from "../context/StoreContext";
import ProductCard from "../components/ProductCard";

export default function ProductDetail() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { addToCart, toggleWishlist, isWishlisted, user } = useStore();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedSize, setSelectedSize] = useState("");
  const [selectedColor, setSelectedColor] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [activeProductId, setActiveProductId] = useState(null);
  const [reviewData, setReviewData] = useState(null);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const res = await productsApi.getBySlug(slug);
        setProduct(res.data);
        setActiveProductId(res.data.id);
        if (res.data.reviews) setReviewData(res.data.reviews);

        // Record recently viewed (if logged in)
        if (user) {
          try { await usersApi.addRecentlyViewed(res.data.id); } catch {}
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [slug, user]);

  useEffect(() => {
    window.scrollTo(0, 0);
    setSelectedImage(0);
    setSelectedSize("");
    setSelectedColor("");
    setQuantity(1);
  }, [slug]);

  if (loading) {
    return (
      <div className="container-lux py-10">
        <div className="grid gap-8 md:grid-cols-2">
          <div className="skeleton aspect-[3/4]" />
          <div className="space-y-4">
            <div className="skeleton h-8 w-2/3" />
            <div className="skeleton h-6 w-1/3" />
            <div className="skeleton h-20 w-full" />
            <div className="skeleton h-12 w-full" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="container-lux py-20 text-center">
        <h1 className="font-display text-3xl">Product not found</h1>
        <Link to="/shop" className="btn-outline mt-6">Back to Shop</Link>
      </div>
    );
  }

  const images = product.images?.filter((img) => !img.isVideo) || [];
  const videos = product.images?.filter((img) => img.isVideo) || [];
  const variants = product.variants || [];
  const sizes = [...new Set(variants.map((v) => v.size))];
  const colors = [...new Set(variants.map((v) => v.color))];

  const currentVariant = variants.find(
    (v) => v.size === selectedSize && v.color === selectedColor
  );

  const price = currentVariant?.salePrice ?? currentVariant?.price ?? product.salePrice ?? product.price;
  const originalPrice = currentVariant?.price ?? product.price;
  const discount = originalPrice > price ? Math.round(((originalPrice - price) / originalPrice) * 100) : 0;
  const stock = currentVariant?.stock ?? 0;

  const wishlisted = isWishlisted(product.id);

  const handleAddToCart = async () => {
    if (!user) {
      navigate("/login");
      return;
    }
    if (!selectedSize) {
      toast.error("Vui lòng chọn size");
      return;
    }
    if (!selectedColor) {
      toast.error("Vui lòng chọn màu");
      return;
    }
    const ok = await addToCart(product.id, currentVariant?.id, quantity);
  };

  const handleBuyNow = async () => {
    if (!user) {
      navigate("/login");
      return;
    }
    const ok = await handleAddToCart();
    if (ok) navigate("/checkout");
  };

  return (
    <div className="container-lux py-10">
      {/* Breadcrumb */}
      <nav className="mb-6 flex items-center gap-2 text-xs text-noir-500">
        <Link to="/" className="hover:text-accent-500">Home</Link>
        <ChevronRight size={14} />
        <Link to={`/${product.gender?.toLowerCase() === "men" ? "men" : "women"}`} className="hover:text-accent-500">
          {product.gender === "MEN" ? "Men" : "Women"}
        </Link>
        <ChevronRight size={14} />
        <span className="text-noir-950 dark:text-white">{product.name}</span>
      </nav>

      <div className="grid gap-8 lg:grid-cols-2">
        {/* Gallery */}
        <div>
          <div className="relative overflow-hidden bg-noir-100 dark:bg-noir-800">
            <img
              src={images[selectedImage]?.url || images[0]?.url}
              alt={product.name}
              className="aspect-[3/4] w-full object-cover"
            />
            {discount > 0 && (
              <span className="absolute left-4 top-4 bg-accent-400 px-3 py-1 text-xs font-semibold uppercase tracking-widest text-noir-950">
                -{discount}%
              </span>
            )}
            {/* Zoom hint */}
            <div className="absolute right-4 top-4 rounded-full bg-white/80 p-2 text-noir-500 backdrop-blur">
              <ZoomIn size={16} />
            </div>
          </div>

          {/* Thumbnails */}
          <div className="mt-4 flex gap-3">
            {images.slice(0, 5).map((img, i) => (
              <button
                key={i}
                onClick={() => setSelectedImage(i)}
                className={`w-20 overflow-hidden border-2 transition-all ${
                  selectedImage === i ? "border-accent-400" : "border-transparent opacity-60 hover:opacity-100"
                }`}
              >
                <img src={img.url} alt="" className="aspect-square object-cover" />
              </button>
            ))}
          </div>
        </div>

        {/* Info */}
        <div>
          <p className="text-xs uppercase tracking-widest text-accent-500">{product.brand?.name || "Maison Noir"}</p>
          <h1 className="mt-2 font-display text-3xl font-semibold">{product.name}</h1>

          {/* Rating */}
          {(product.rating || 0) > 0 && (
            <div className="mt-2 flex items-center gap-2">
              <div className="flex">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} size={14} className={i < Math.round(product.rating) ? "fill-accent-400 text-accent-400" : "text-noir-300"} />
                ))}
              </div>
              <span className="text-sm text-noir-500">
                {product.rating?.toFixed(1)} ({product.ratingCount || 0} reviews)
              </span>
            </div>
          )}

          {/* Price */}
          <div className="mt-4 flex items-baseline gap-3">
            <span className="text-2xl font-semibold">{formatPrice(price)}</span>
            {discount > 0 && (
              <span className="text-lg text-noir-400 line-through">{formatPrice(originalPrice)}</span>
            )}
          </div>

          {/* Description */}
          <p className="mt-4 text-sm leading-relaxed text-noir-600 dark:text-noir-300">
            {product.shortDescription || product.description}
          </p>

          {/* Size selection */}
          {sizes.length > 0 && (
            <div className="mt-6">
              <div className="mb-2 flex justify-between">
                <p className="label-lux !mb-0">Size</p>
                <button className="text-xs text-accent-500 hover:underline">Size Guide</button>
              </div>
              <div className="flex flex-wrap gap-2">
                {sizes.map((s) => (
                  <button
                    key={s}
                    onClick={() => setSelectedSize(s)}
                    className={`h-11 w-11 border text-sm transition-all ${
                      selectedSize === s
                        ? "border-noir-950 bg-noir-950 text-white dark:border-white dark:bg-white dark:text-noir-950"
                        : "border-noir-200 hover:border-noir-950 dark:border-noir-700"
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Color selection */}
          {colors.length > 0 && (
            <div className="mt-6">
              <p className="label-lux !mb-2">Color: {selectedColor || "Select"}</p>
              <div className="flex flex-wrap gap-2">
                {colors.map((c) => (
                  <button
                    key={c}
                    onClick={() => setSelectedColor(c)}
                    className={`flex h-9 items-center gap-2 border px-3 text-sm transition-all ${
                      selectedColor === c
                        ? "border-noir-950 bg-noir-950 text-white dark:border-white dark:bg-white dark:text-noir-950"
                        : "border-noir-200 hover:border-noir-950 dark:border-noir-700"
                    }`}
                  >
                    <span
                      className="h-4 w-4 rounded-full border border-black/10"
                      style={{ backgroundColor: colorHex(c) }}
                    />
                    {c}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Stock */}
          <div className="mt-4">
            {stock <= 3 && stock > 0 && <p className="text-sm font-medium text-orange-500">Only {stock} left in stock</p>}
            {stock <= 0 && <p className="text-sm font-semibold text-red-500">SOLD OUT</p>}
          </div>

          {/* Quantity + Add */}
          <div className="mt-6 flex flex-wrap items-center gap-4">
            <div className="flex items-center border border-noir-200 dark:border-noir-700">
              <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="p-3 hover:bg-noir-50 dark:hover:bg-noir-800">
                <Minus size={16} />
              </button>
              <span className="w-12 text-center">{quantity}</span>
              <button onClick={() => setQuantity(Math.min(stock || 10, quantity + 1))} className="p-3 hover:bg-noir-50 dark:hover:bg-noir-800">
                <Plus size={16} />
              </button>
            </div>

            <button onClick={handleAddToCart} disabled={stock <= 0} className="btn-primary flex-1 !py-4 lg:flex-none">
              <ShoppingBag size={16} /> Add To Cart
            </button>

            <button
              onClick={handleBuyNow}
              disabled={stock <= 0}
              className="btn-accent flex-1 !py-4 lg:flex-none"
            >
              Buy Now
            </button>

            <button
              onClick={() => toggleWishlist(product.id)}
              className={`rounded-full border p-4 transition-colors ${
                wishlisted ? "border-accent-400 bg-accent-400" : "border-noir-200 hover:border-accent-400 dark:border-noir-700"
              }`}
              aria-label="Wishlist"
            >
              <Heart size={16} className={wishlisted ? "fill-noir-950 text-noir-950" : ""} />
            </button>
          </div>

          {/* Guarantees */}
          <div className="mt-8 space-y-3 border-t border-noir-100 pt-6 dark:border-noir-800">
            <div className="flex items-center gap-3 text-sm">
              <Truck size={16} className="text-accent-500" />
              <span>Free shipping on orders over 1.000.000₫</span>
            </div>
            <div className="flex items-center gap-3 text-sm">
              <ShieldCheck size={16} className="text-accent-500" />
              <span>Authentic products, 30-day return policy</span>
            </div>
            <div className="flex items-center gap-3 text-sm">
              <RefreshCw size={16} className="text-accent-500" />
              <span>Easy size exchange within 14 days</span>
            </div>
          </div>

          {/* Product details */}
          <div className="mt-8 border-t border-noir-100 pt-6 dark:border-noir-800">
            <h3 className="mb-3 text-sm font-semibold uppercase tracking-widest">Product Details</h3>
            <div className="grid grid-cols-2 gap-2 text-sm">
              <p className="text-noir-500">SKU</p>
              <p>{product.sku || "N/A"}</p>
              <p className="text-noir-500">Material</p>
              <p>{product.material || "N/A"}</p>
              <p className="text-noir-500">Origin</p>
              <p>{product.origin || "N/A"}</p>
              <p className="text-noir-500">Care</p>
              <p>{product.careInstructions || "N/A"}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Full description */}
      <div className="mt-16 border-t border-noir-100 pt-8 dark:border-noir-800">
        <div className="max-w-3xl">
          <h2 className="font-display text-2xl font-semibold">Description</h2>
          <p className="mt-4 leading-relaxed text-noir-600 dark:text-noir-300">
            {product.description || product.shortDescription}
          </p>
        </div>
      </div>

      {/* Related products */}
      <div className="mt-16">
        <h2 className="mb-8 font-display text-2xl font-semibold">You May Also Like</h2>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {(product.related || []).slice(0, 4).map((p, i) => (
            <ProductCard key={p.id} product={p} index={i} />
          ))}
        </div>
      </div>
    </div>
  );
}

function formatPrice(num) {
  return new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(num);
}

function colorHex(name) {
  const map = {
    Black: "#000000", White: "#FFFFFF", Beige: "#F5F5DC", Blue: "#0000FF",
    Red: "#FF0000", Brown: "#8B4513", Gray: "#808080", Green: "#008000",
  };
  return map[name] || "#999";
}