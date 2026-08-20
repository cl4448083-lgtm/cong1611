import { Link, Navigate } from "react-router-dom";
import { Heart, ShoppingBag, Trash2 } from "lucide-react";
import { useState } from "react";
import { useStore } from "../../context/StoreContext";
import { wishlistApi } from "../../lib/api";
import toast from "react-hot-toast";
import { formatPrice } from "../../components/ProductCard";

export default function AccountWishlist() {
  const { user, wishlist, refreshWishlist, toggleWishlist } = useStore();
  const [moving, setMoving] = useState(null);

  if (!user) return <Navigate to="/login" replace />;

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

  if (!wishlist || wishlist.length === 0) {
    return (
      <div className="container-lux py-20 text-center">
        <Heart size={48} className="mx-auto text-noir-300" />
        <p className="mt-4 font-display text-xl">Your wishlist is empty</p>
        <Link to="/shop" className="btn-primary mt-6">Start Shopping</Link>
      </div>
    );
  }

  return (
    <div className="container-lux py-10">
      <h1 className="mb-8 font-display text-3xl font-semibold">My Wishlist</h1>
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
        {wishlist.map((item) => (
          <div key={item.id} className="group border border-noir-100 p-3 dark:border-noir-800">
            <Link to={`/product/${item.product.slug}`}>
              <img src={item.product.images?.[0]?.url} alt="" className="aspect-[3/4] w-full object-cover" />
              <p className="mt-2 line-clamp-1 text-sm font-medium">{item.product.name}</p>
              <p className="text-sm font-semibold">{formatPrice(item.product.salePrice ?? item.product.price)}</p>
            </Link>
            <div className="mt-2 flex gap-2">
              <button onClick={() => moveToCart(item.id)} disabled={moving === item.id} className="btn-accent flex-1 !px-2 !py-1.5 !text-[11px]">
                <ShoppingBag size={12} /> {moving === item.id ? "..." : "Add to Cart"}
              </button>
              <button onClick={() => toggleWishlist(item.productId)} className="rounded border border-noir-200 p-1.5 text-noir-400 hover:text-red-500 dark:border-noir-700">
                <Trash2 size={14} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}