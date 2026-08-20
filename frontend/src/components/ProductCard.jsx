import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Heart, ShoppingBag, Eye, Star } from "lucide-react";
import { useState } from "react";
import { useStore } from "../context/StoreContext";

export default function ProductCard({ product, index = 0 }) {
  const { toggleWishlist, isWishlisted, addToCart, user } = useStore();
  const [hovered, setHovered] = useState(false);
  const navigate = useNavigate();

  const wishlisted = isWishlisted(product.id);
  const price = product.salePrice ?? product.price;
  const discount = product.salePrice
    ? Math.round(((product.price - product.salePrice) / product.price) * 100)
    : 0;

  const productImage = product.images?.find((img) => img.isPrimary)?.url || product.images?.[0]?.url;
  const hoverImage = product.images?.find((img) => !img.isPrimary)?.url || productImage;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay: (index % 4) * 0.1 }}
      className="group relative"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Image */}
      <div className="relative aspect-[3/4] overflow-hidden bg-noir-100 dark:bg-noir-800">
        <Link to={`/product/${product.slug}`}>
          <img
            src={productImage}
            alt={product.name}
            loading="lazy"
            className="img-zoom h-full w-full object-cover"
          />
          {/* Hover image swap */}
          {hoverImage && hoverImage !== productImage && (
            <img
              src={hoverImage}
              alt=""
              loading="lazy"
              className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${
                hovered ? "opacity-100" : "opacity-0"
              }`}
            />
          )}
        </Link>

        {/* Badges */}
        <div className="absolute left-3 top-3 flex flex-col gap-2">
          {product.isNew && (
            <span className="bg-noir-950 px-2 py-1 text-[10px] font-semibold uppercase tracking-widest text-white">
              New
            </span>
          )}
          {discount > 0 && (
            <span className="bg-accent-400 px-2 py-1 text-[10px] font-semibold uppercase tracking-widest text-noir-950">
              -{discount}%
            </span>
          )}
          {product.isBestSeller && (
            <span className="bg-beige-400 px-2 py-1 text-[10px] font-semibold uppercase tracking-widest text-white">
              Best Seller
            </span>
          )}
        </div>

        {/* Quick actions */}
        <div
          className={`absolute right-3 top-3 flex flex-col gap-2 transition-all duration-300 ${
            hovered ? "translate-x-0 opacity-100" : "translate-x-4 opacity-0"
          }`}
        >
          <button
            onClick={() => toggleWishlist(product.id)}
            className="rounded-full bg-white p-2.5 shadow-lg transition-colors hover:bg-noir-950 hover:text-white dark:bg-noir-800 dark:hover:bg-noir-700"
            aria-label="Wishlist"
          >
            <Heart size={16} className={wishlisted ? "fill-accent-400 text-accent-400" : ""} />
          </button>
          <button
            onClick={() => navigate(`/product/${product.slug}`)}
            className="rounded-full bg-white p-2.5 shadow-lg transition-colors hover:bg-noir-950 hover:text-white dark:bg-noir-800 dark:hover:bg-noir-700"
            aria-label="Quick View"
          >
            <Eye size={16} />
          </button>
        </div>

        {/* Add to cart button */}
        <button
          onClick={() => {
            if (!user) {
              navigate("/login");
              return;
            }
            addToCart(product.id, product.variants?.[0]?.id);
          }}
          className={`absolute inset-x-0 bottom-0 flex items-center justify-center gap-2 bg-noir-950 py-3 text-xs font-semibold uppercase tracking-widest text-white transition-all duration-300 hover:bg-accent-400 hover:text-noir-950 dark:bg-white dark:text-noir-950 dark:hover:bg-accent-400 dark:hover:text-noir-950 ${
            hovered ? "translate-y-0" : "translate-y-full"
          }`}
        >
          <ShoppingBag size={14} /> Add To Cart
        </button>
      </div>

      {/* Info */}
      <div className="pt-4">
        <p className="text-[11px] uppercase tracking-widest text-noir-400">
          {product.brand?.name || "Maison Noir"}
        </p>
        <Link
          to={`/product/${product.slug}`}
          className="mt-1 block text-sm font-medium transition-colors hover:text-accent-500"
        >
          {product.name}
        </Link>

        {/* Rating */}
        {(product.rating || 0) > 0 && (
          <div className="mt-1 flex items-center gap-1">
            <div className="flex">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  size={12}
                  className={i < Math.round(product.rating || 0) ? "fill-accent-400 text-accent-400" : "text-noir-300 dark:text-noir-600"}
                />
              ))}
            </div>
            <span className="text-[11px] text-noir-400">
              ({product.ratingCount || 0})
            </span>
          </div>
        )}

        <div className="mt-1.5 flex items-baseline gap-2">
          <span className="text-sm font-semibold text-noir-950 dark:text-white">
            {formatPrice(price)}
          </span>
          {product.salePrice && (
            <span className="text-xs text-noir-400 line-through">
              {formatPrice(product.price)}
            </span>
          )}
        </div>

        {product.totalStock <= 3 && product.totalStock > 0 && (
          <p className="mt-1 text-[11px] text-orange-500">Only {product.totalStock} left</p>
        )}
        {product.totalStock <= 0 && (
          <p className="mt-1 text-[11px] font-semibold uppercase text-red-500">Sold Out</p>
        )}
      </div>
    </motion.div>
  );
}

export function formatPrice(num) {
  return new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(num);
}