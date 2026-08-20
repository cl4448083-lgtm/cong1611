import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, Play, Star } from "lucide-react";
import { productsApi } from "../lib/api";
import { useStore } from "../context/StoreContext";
import ProductCard from "../components/ProductCard";

const HERO_VIDEO = "https://videos.pexels.com/video-files/5636504/5636504-hd_1920_1080_30fps.mp4";
const HERO_FALLBACK = "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1920";

export default function Home() {
  const { settings } = useStore();
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [newArrivals, setNewArrivals] = useState([]);
  const [bestSellers, setBestSellers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [featured, arrivals, best] = await Promise.all([
          productsApi.list({ sort: "newest", limit: 8 }),
          productsApi.list({ sort: "newest", limit: 4, isNew: "true" }),
          productsApi.list({ sort: "best-seller", limit: 4 }),
        ]);
        setFeaturedProducts(featured.data || []);
        setNewArrivals(arrivals.data || []);
        setBestSellers(best.data || []);
      } catch (err) {
        console.warn("Failed to load home data", err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const heroVideo = settings.hero?.videoUrl || HERO_VIDEO;
  const heroImage = settings.hero?.image || HERO_FALLBACK;

  return (
    <div>
      {/* ===== HERO ===== */}
      <section className="relative h-screen">
        {/* Background video with fallback */}
        <div className="absolute inset-0 overflow-hidden">
          <video
            className="h-full w-full object-cover"
            autoPlay
            muted
            loop
            playsInline
            poster={heroImage}
            onError={(e) => {
              // Fallback to image if video fails
              e.target.style.display = "none";
            }}
          >
            <source src={heroVideo} type="video/mp4" />
          </video>
          {/* Image fallback layer */}
          <img
            src={heroImage}
            alt="Maison Noir"
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/40 to-black/70" />
        </div>

        {/* Hero content */}
        <div className="container-lux relative z-10 flex h-full flex-col items-center justify-center text-center text-white">
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="mb-4 text-sm uppercase tracking-widest3 text-accent-300"
          >
            {settings.hero?.subtitle || "NEW COLLECTION 2026"}
          </motion.p>

          <motion.h1
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.4 }}
            className="font-display text-5xl font-semibold uppercase leading-tight tracking-wide sm:text-6xl md:text-7xl lg:text-8xl"
          >
            {settings.hero?.title?.split(" ").map((word, i) => (
              <span key={i} className="text-reveal">
                <span className="mr-4">{word}</span>
              </span>
            ))}
          </motion.h1>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 1.2 }}
            className="mt-6 max-w-xl text-sm text-white/70 sm:text-base"
          >
            Khám phá bộ sưu tập thời trang cao cấp được thiết kế cho những người dám định nghĩa phong cách riêng của mình.
          </motion.p>

          {/* CTA Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 1.5 }}
            className="mt-10 flex flex-wrap items-center justify-center gap-4"
          >
            <Link to="/men" className="btn-primary !bg-white !text-noir-950 hover:!bg-accent-400">
              Shop Men
            </Link>
            <Link to="/women" className="btn-outline !border-white !text-white hover:!bg-white hover:!text-noir-950">
              Shop Women
            </Link>
            <Link to="/collection/new-season-2026" className="group flex items-center gap-2 text-sm uppercase tracking-widest hover:text-accent-300">
              Explore Collection
              <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
            </Link>
          </motion.div>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-8 left-1/2 z-10 -translate-x-1/2">
          <div className="flex h-12 w-8 items-start justify-center rounded-full border-2 border-white/40 p-2">
            <div className="h-2 w-1 animate-bounce rounded-full bg-white" />
          </div>
        </div>
      </section>

      {/* ===== CATEGORY TILES ===== */}
      <section className="container-lux py-20">
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {[
            { img: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600", title: "T-Shirts", link: "/men" },
            { img: "https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=600", title: "Dresses", link: "/women" },
            { img: "https://images.unsplash.com/photo-1542272604-787c3835535d?w=600", title: "Denim", link: "/shop?category=jeans" },
            { img: "https://images.unsplash.com/photo-1549298916-b41d501d3772?w=600", title: "Shoes", link: "/shop" },
          ].map((cat, i) => (
            <motion.div
              key={cat.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              className="group relative aspect-[3/4] overflow-hidden bg-noir-900"
            >
              <Link to={cat.link}>
                <img
                  src={cat.img}
                  alt={cat.title}
                  loading="lazy"
                  className="h-full w-full object-cover opacity-80 transition-all duration-500 group-hover:scale-105 group-hover:opacity-100"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-4">
                  <h3 className="font-display text-lg font-semibold text-white">{cat.title}</h3>
                  <p className="mt-1 text-xs uppercase tracking-widest text-white/60 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                    Shop Now →
                  </p>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ===== FEATURED PRODUCTS ===== */}
      <section className="container-lux py-20">
        <div className="mb-10 text-center">
          <p className="section-subtitle">Featured</p>
          <h2 className="section-title mt-2">New Season Picks</h2>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 gap-6 md:grid-cols-4">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="skeleton aspect-[3/4]" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-6 md:grid-cols-3 lg:grid-cols-4">
            {featuredProducts.map((p, i) => (
              <ProductCard key={p.id} product={p} index={i} />
            ))}
          </div>
        )}
      </section>

      {/* ===== PARALLAX BANNER ===== */}
      <section className="parallax relative py-32 text-center text-white" style={{ backgroundImage: "url(https://images.unsplash.com/photo-1483985988355-763728e1935b?w=1920)" }}>
        <div className="absolute inset-0 bg-black/50" />
        <div className="container-lux relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <p className="section-subtitle">Luxury Edition</p>
            <h2 className="section-title mt-4 font-display text-4xl sm:text-5xl">
              ELEVATE YOUR EVERYDAY
            </h2>
            <Link to="/collection/luxury-edition" className="btn-accent mt-8 inline-flex">
              Discover Now
            </Link>
          </motion.div>
        </div>
      </section>

      {/* ===== BEST SELLERS ===== */}
      <section className="container-lux py-20">
        <div className="mb-10 text-center">
          <p className="section-subtitle">Most Loved</p>
          <h2 className="section-title mt-2">Best Sellers</h2>
        </div>
        <div className="grid grid-cols-2 gap-6 md:grid-cols-4">
          {bestSellers.map((p, i) => (
            <ProductCard key={p.id} product={p} index={i} />
          ))}
        </div>
      </section>

      {/* ===== INSTAGRAM / SOCIAL ===== */}
      <section className="container-lux py-20">
        <div className="mb-10 text-center">
          <p className="section-subtitle">Follow Us</p>
          <h2 className="section-title mt-2">FOLLOW OUR STYLE</h2>
          <p className="mt-2 text-sm text-noir-500">@maisonnoir</p>
        </div>
        <div className="grid grid-cols-3 gap-2 md:grid-cols-6">
          {[
            "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=400",
            "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=400",
            "https://images.unsplash.com/photo-1445205170230-053b83016050?w=400",
            "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400",
            "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400",
            "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400",
          ].map((img, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="group relative aspect-square overflow-hidden"
            >
              <img src={img} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110" />
              <div className="absolute inset-0 flex items-center justify-center bg-black/60 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                <p className="text-xs font-semibold uppercase tracking-widest text-white">View</p>
              </div>
            </motion.div>
          ))}
        </div>
      </section>
    </div>
  );
}