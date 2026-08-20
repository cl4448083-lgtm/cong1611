import { Link } from "react-router-dom";
import { Heart, ShoppingBag, Trash2 } from "lucide-react";
import { useState } from "react";
import { useStore } from "../context/StoreContext";
import { wishlistApi } from "../lib/api";
import toast from "react-hot-toast";
import { formatPrice } from "../components/ProductCard";

export default function WishlistPage() {
  const { wishlist, refreshWishlist, addToCart, toggleWishlist, user } = useStore();
  const [moving, setMoving] = useState(null);

  if (!user) {
    return (
      <div className="container-lux py-20 text-center">
        <Heart size={48} className="mx-auto text-noir-300" />
        <h1 className="mt-4 font-display text-3xl">Please Login to View Wishlist</h1>
        <Link to="/login" className="btn-primary mt-6">Login</Link>
      </div>
    );
  }

  if (!wishlist || wishlist.length === 0) {
    return (
      <div className="container-lux py-20 text-center">
        <Heart size={48} className="mx-auto text-noir-300" />
        <h1 className="mt-4 font-display text-3xl">Your Wishlist is Empty</h1>
        <p className="mt-2 text-noir-500">Save items you love to your wishlist</p>
        <Link to="/shop" className="btn-primary mt-6">Start Shopping</Link>
      </div>
    );
  }

  const moveToCart = async (itemId) => {
    setMoving(itemId);
    try {
      await wishlistApi.moveToCart(itemId);
      toast.success("Đã chuyển sang giỏ hàng");
      await refreshWishlist();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setMoving(null);
    }
  };

  return (
    <div className="container-lux py-10">
      <h1 className="mb-8 font-display text-3xl font-semibold">My Wishlist</h1>
      <div className="grid grid-cols-2 gap-6 md:grid-cols-3 lg:grid-cols-4">
        {wishlist.map((item) => (
          <div key={item.id} className="group relative border border-noir-100 p-4 dark:border-noir-800">
            <Link to={`/product/${item.product.slug}`}>
              <div className="relative overflow-hidden bg-noir-100 dark:bg-noir-800">
                <img
                  src={item.product.images?.[0]?.url}
                  alt={item.product.name}
                  className="aspect-[3/4] w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                {item.product.salePrice && (
                  <span className="absolute left-2 top-2 bg-accent-400 px-2 py-0.5 text-[10px] font-semibold text-noir-950">
                    -{Math.round(((item.product.price - item.product.salePrice) / item.product.price) * 100)}%
                  </span>
                )}
              </div>

              <div className="pt-3">
                <p className="text-[11px] uppercase tracking-widest text-noir-400">
                  {item.product.brand?.name || "Maison Noir"}
                </p>
                <Link to={`/product/${item.product.slug}`} className="mt-1 block text-sm font-medium hover:text-accent-500">
                  {item.product.name}
                </Link>
                <p className="mt-1 text-sm font-semibold">
                  {formatPrice(item.product.salePrice ?? item.product.price)}
                </p>
              </div>
            </Link>

            {/* Actions */}
            <div className="mt-3 flex gap-2">
              <button
                onClick={() => moveToCart(item.id)}
                disabled={moving === item.id}
                className="btn-accent flex-1 !px-3 !py-2 !text-xs"
              >
                <ShoppingBag size={12} /> {moving === item.id ? "Moving..." : "Add to Cart"}
              </button>
              <button
                onClick={() => toggleWishlist(item.productId)}
                className="rounded border border-noir-200 p-2 text-noir-400 transition-colors hover:border-red-500 hover:text-red-500 dark:border-noir-700"
                aria-label="Remove from wishlist"
              >
                <Trash2 size={14} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}