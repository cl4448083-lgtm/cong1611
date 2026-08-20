import { useState, useEffect, useRef } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Search, User, Heart, ShoppingBag, Menu, X, Moon, Sun, ChevronDown } from "lucide-react";
import { useStore } from "../context/StoreContext";
import { searchApi } from "../lib/api";

export default function Header() {
  const { cart, user, logout, darkMode, setDarkMode, settings, isAuthenticated } = useStore();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const searchRef = useRef(null);

  const itemCount = cart?.itemCount || 0;

  const navLinks = [
    { label: "HOME", path: "/" },
    { label: "MEN", path: "/men" },
    { label: "WOMEN", path: "/women" },
    { label: "NEW ARRIVALS", path: "/shop?sort=newest" },
    { label: "COLLECTION", path: "/collection/new-season-2026" },
    { label: "SALE", path: "/shop?sale=true" },
    { label: "ABOUT", path: "/about" },
  ];

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setSearchOpen(false);
  }, [location.pathname]);

  // Close search on outside click
  useEffect(() => {
    const handleClick = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener("click", handleClick);
    return () => document.removeEventListener("click", handleClick);
  }, []);

  // Debounced search suggestions
  useEffect(() => {
    if (searchQuery.length < 2) {
      setSuggestions([]);
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const res = await searchApi.suggest(searchQuery);
        setSuggestions(res.data || []);
        setShowSuggestions(true);
      } catch {
        setSuggestions([]);
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchOpen(false);
      setSearchQuery("");
    }
  };

  const transparent = !scrolled && location.pathname === "/";

  return (
    <>
      {/* Announcement bar */}
      <div className="fixed inset-x-0 top-0 z-50 bg-noir-950 py-2 text-center text-[11px] uppercase tracking-widest2 text-white dark:bg-accent-400 dark:text-noir-950">
        Free shipping on orders over 1.000.000₫ — New Season 2026 is here
      </div>

      <header
        className={`fixed inset-x-0 top-8 z-50 transition-all duration-500 ${
          scrolled
            ? "glass shadow-lg"
            : transparent
            ? "bg-transparent"
            : "bg-white shadow-sm dark:bg-noir-950"
        }`}
      >
        <div className="container-lux flex h-16 items-center justify-between gap-4">
          {/* Mobile hamburger */}
          <button
            className="lg:hidden"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Menu"
          >
            {mobileOpen ? <X size={24} /> : <Menu size={24} />}
          </button>

          {/* Left nav (desktop) */}
          <nav className="hidden flex-1 items-center gap-6 lg:flex">
            {navLinks.slice(0, 3).map((link) => (
              <Link
                key={link.label}
                to={link.path}
                className="text-xs font-medium uppercase tracking-widest transition-colors hover:text-accent-500"
              >
                {link.label}
              </Link>
            ))}

            {/* Collections dropdown */}
            <div className="group relative">
              <button className="flex items-center gap-1 text-xs font-medium uppercase tracking-widest transition-colors hover:text-accent-500">
                Collections <ChevronDown size={14} />
              </button>
              <div className="invisible absolute left-1/2 top-full z-50 -translate-x-1/2 pt-4 opacity-0 transition-all duration-300 group-hover:visible group-hover:opacity-100">
                <div className="w-56 rounded-lg border border-noir-200 bg-white p-2 shadow-xl dark:border-noir-800 dark:bg-noir-900">
                  {["New Season 2026", "Urban Collection", "Luxury Edition", "Essentials"].map((c) => (
                    <Link
                      key={c}
                      to={`/collection/${c.toLowerCase().replace(/\s+/g, "-")}`}
                      className="block rounded-md px-4 py-2.5 text-sm uppercase tracking-wider transition-colors hover:bg-noir-50 dark:hover:bg-noir-800"
                    >
                      {c}
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </nav>

          {/* Logo center */}
          <Link to="/" className="shrink-0 text-center">
            <span className="font-display text-xl font-bold uppercase tracking-widest3 sm:text-2xl">
              Maison<span className="text-accent-400">&nbsp;Noir</span>
            </span>
          </Link>

          {/* Right icons */}
          <div className="flex flex-1 items-center justify-end gap-1 sm:gap-3">
            {/* Search */}
            <div className="relative" ref={searchRef}>
              <button
                onClick={() => setSearchOpen(!searchOpen)}
                className="rounded-full p-2 transition-colors hover:bg-white/10"
                aria-label="Search"
              >
                <Search size={20} />
              </button>

              <AnimatePresence>
                {searchOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.2 }}
                    className="absolute right-0 top-full mt-3 w-[300px] sm:w-[400px]"
                  >
                    <form onSubmit={handleSearch} className="relative">
                      <input
                        autoFocus
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search products..."
                        className="input-lux pr-10 shadow-xl"
                      />
                      <button type="submit" className="absolute right-3 top-1/2 -translate-y-1/2">
                        <Search size={18} />
                      </button>
                    </form>

                    {showSuggestions && suggestions.length > 0 && (
                      <div className="mt-2 max-h-80 overflow-auto rounded-lg border border-gray-200 bg-white shadow-xl dark:border-noir-800 dark:bg-noir-950">
                        {suggestions.slice(0, 6).map((p) => (
                          <Link
                            key={p.id}
                            to={`/product/${p.slug}`}
                            onClick={() => { setSearchOpen(false); setSearchQuery(""); }}
                            className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-noir-50 dark:hover:bg-noir-800"
                          >
                            <img src={p.images?.[0]?.url} alt="" className="h-12 w-12 object-cover" />
                            <div>
                              <p className="text-sm font-medium">{p.name}</p>
                              <p className="text-xs text-noir-500">
                                {formatPrice(p.salePrice ?? p.price)}
                              </p>
                            </div>
                          </Link>
                        ))}
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Dark mode toggle */}
            <button
              onClick={() => setDarkMode(!darkMode)}
              className="hidden rounded-full p-2 transition-colors hover:bg-white/10 sm:block"
              aria-label="Toggle theme"
            >
              {darkMode ? <Sun size={20} /> : <Moon size={20} />}
            </button>

            {/* Account */}
            {isAuthenticated ? (
              <div className="relative">
                <button
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  className="rounded-full p-2 transition-colors hover:bg-white/10"
                  aria-label="Account"
                >
                  <User size={20} />
                </button>
                <AnimatePresence>
                  {userMenuOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="absolute right-0 top-full mt-2 w-56 rounded-lg border border-gray-200 bg-white py-2 shadow-xl dark:border-noir-800 dark:bg-noir-950"
                    >
                      <div className="border-b px-4 py-3 pb-2">
                        <p className="text-sm font-medium">{user?.name}</p>
                        <p className="text-xs text-noir-500">{user?.email}</p>
                      </div>
                      {user?.role === "ADMIN" && (
                        <Link to="/admin" className="block px-4 py-2.5 text-sm hover:bg-noir-50 dark:hover:bg-noir-800">
                          Admin Dashboard
                        </Link>
                      )}
                      <Link to="/account" className="block px-4 py-2.5 text-sm hover:bg-noir-50 dark:hover:bg-noir-800">
                        My Account
                      </Link>
                      <Link to="/account/orders" className="block px-4 py-2.5 text-sm hover:bg-noir-50 dark:hover:bg-noir-800">
                        My Orders
                      </Link>
                      <button
                        onClick={logout}
                        className="block w-full px-4 py-2.5 text-left text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20"
                      >
                        Logout
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <Link to="/login" className="rounded-full p-2 transition-colors hover:bg-white/10" aria-label="Login">
                <User size={20} />
              </Link>
            )}

            {/* Wishlist */}
            <Link to="/wishlist" className="rounded-full p-2 transition-colors hover:bg-white/10" aria-label="Wishlist">
              <Heart size={20} />
            </Link>

            {/* Cart */}
            <Link to="/cart" className="relative rounded-full p-2 transition-colors hover:bg-white/10" aria-label="Cart">
              <ShoppingBag size={20} />
              {itemCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-accent-400 text-[10px] font-bold text-noir-950">
                  {itemCount}
                </span>
              )}
            </Link>
          </div>
        </div>

        {/* Mobile menu */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.nav
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="overflow-hidden border-t border-white/10 bg-white dark:bg-noir-950 lg:hidden"
            >
              <div className="container-lux flex flex-col py-4">
                {navLinks.map((link) => (
                  <Link
                    key={link.label}
                    to={link.path}
                    className="border-b border-noir-100 py-3 text-sm font-medium uppercase tracking-widest dark:border-noir-800"
                  >
                    {link.label}
                  </Link>
                ))}
              </div>
            </motion.nav>
          )}
        </AnimatePresence>
      </header>
    </>
  );
}

function formatPrice(num) {
  return new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(num);
}