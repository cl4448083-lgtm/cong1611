import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { X, ShoppingBag } from "lucide-react";
import { productsApi } from "../lib/api";
import { useStore } from "../context/StoreContext";
import toast from "react-hot-toast";

const LOOKS = [
  {
    id: 1,
    title: "Urban Minimalist",
    image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=1200",
    tagline: "Clean lines. Bold presence.",
  },
  {
    id: 2,
    title: "Evening Elegance",
    image: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=1200",
    tagline: "Sophisticated after dark.",
  },
  {
    id: 3,
    title: "Street Luxe",
    image: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=1200",
    tagline: "Where comfort meets couture.",
  },
  {
    id: 4,
    title: "Classic Tailoring",
    image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=1200",
    tagline: "Timeless. Tailored. You.",
  },
];

export default function Lookbook() {
  const [products, setProducts] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const { addToCart, user } = useStore();

  useEffect(() => {
    productsApi.list({ limit: 8, sort: "newest" })
      .then((res) => setProducts(res.data || []))
      .catch(() => {});
  }, []);

  const handleAddToCart = async (product) => {
    if (!user) {
      toast.error("Vui lòng đăng nhập");
      return;
    }
    const ok = await addToCart(product.id, product.variants?.[0]?.id);
    if (ok) setSelectedProduct(null);
  };

  return (
    <div>
      {/* Hero */}
      <section className="relative h-[60vh] min-h-[400px]">
        <img
          src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1920"
          alt="Lookbook"
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 flex items-center justify-center bg-black/50">
          <div className="text-center text-white">
            <p className="text-sm uppercase tracking-widest3 text-accent-300">Lookbook</p>
            <h1 className="mt-2 font-display text-4xl font-semibold sm:text-6xl">The Editorial</h1>
            <p className="mt-4 text-sm text-white/70">Explore our latest looks, styled for every moment.</p>
          </div>
        </div>
      </section>

      {/* Looks grid */}
      <section className="container-lux py-16">
        <div className="grid gap-8 md:grid-cols-2">
          {LOOKS.map((look, i) => (
            <motion.div
              key={look.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="group relative overflow-hidden"
            >
              <img
                src={look.image}
                alt={look.title}
                className="aspect-[3/4] w-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-6 text-white">
                <p className="text-xs uppercase tracking-widest text-accent-300">{look.tagline}</p>
                <h2 className="mt-1 font-display text-2xl font-semibold">{look.title}</h2>
                <Link to="/shop" className="mt-2 inline-block text-xs uppercase tracking-widest hover:text-accent-300">
                  Shop The Look →
                </Link>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Featured products */}
      <section className="container-lux pb-16">
        <h2 className="mb-8 font-display text-2xl font-semibold">Shop The Editorial</h2>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {products.map((p) => (
            <button
              key={p.id}
              onClick={() => setSelectedProduct(p)}
              className="group relative overflow-hidden bg-noir-100 dark:bg-noir-800"
            >
              <img
                src={p.images?.[0]?.url}
                alt={p.name}
                className="aspect-[3/4] w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                <span className="text-xs font-semibold uppercase tracking-widest text-white">Quick View</span>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Product popup */}
      <AnimatePresence>
        {selectedProduct && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4"
            onClick={() => setSelectedProduct(null)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="w-full max-w-md overflow-hidden rounded-2xl bg-white dark:bg-noir-900"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="relative">
                <img
                  src={selectedProduct.images?.[0]?.url}
                  alt={selectedProduct.name}
                  className="aspect-[4/3] w-full object-cover"
                />
                <button
                  onClick={() => setSelectedProduct(null)}
                  className="absolute right-3 top-3 rounded-full bg-white/80 p-2 text-noir-950 backdrop-blur"
                >
                  <X size={16} />
                </button>
              </div>
              <div className="p-6">
                <p className="text-xs uppercase tracking-widest text-accent-500">
                  {selectedProduct.brand?.name || "Maison Noir"}
                </p>
                <h3 className="mt-1 font-display text-xl font-semibold">{selectedProduct.name}</h3>
                <p className="mt-2 text-lg font-semibold">
                  {formatPrice(selectedProduct.salePrice ?? selectedProduct.price)}
                </p>
                <div className="mt-4 flex gap-2">
                  <button
                    onClick={() => handleAddToCart(selectedProduct)}
                    className="btn-accent flex-1"
                  >
                    <ShoppingBag size={16} /> Add To Cart
                  </button>
                  <Link
                    to={`/product/${selectedProduct.slug}`}
                    className="btn-outline flex-1"
                    onClick={() => setSelectedProduct(null)}
                  >
                    View Details
                  </Link>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function formatPrice(num) {
  return new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(num);
}