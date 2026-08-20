import { createContext, useContext, useState, useEffect, useCallback } from "react";
import toast from "react-hot-toast";
import { cartApi, authApi, wishlistApi, settingsApi } from "../lib/api";

const StoreContext = createContext();

export function StoreProvider({ children }) {
  const [user, setUser] = useState(null);
  const [tokenState, setTokenState] = useState(() => localStorage.getItem("mn_token"));
  const [cart, setCart] = useState({ items: [], savedItems: [], subtotal: 0, itemCount: 0 });
  const [wishlist, setWishlist] = useState([]);
  const [settings, setSettings] = useState({
    brand: { name: "Maison Noir", tagline: "Luxury Fashion & Style" },
    hero: { title: "DEFINE YOUR STYLE", subtitle: "NEW COLLECTION 2026" },
    shipping: { fee: 0, freeShippingAbove: 0 },
    currency: "VND",
  });
  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem("mn_dark");
    return saved ? saved === "true" : true;
  });
  const [loading, setLoading] = useState(true);

  // Fetch settings on mount
  useEffect(() => {
    const loadSettings = async () => {
      try {
        const res = await settingsApi.public();
        if (res.data) setSettings(res.data);
      } catch (err) {
        console.warn("Failed to load settings", err);
      }
    };
    loadSettings();
  }, []);

  // Handle token state
  useEffect(() => {
    if (tokenState) {
      localStorage.setItem("mn_token", tokenState);
    } else {
      localStorage.removeItem("mn_token");
    }
  }, [tokenState]);

  // Load user data when token changes
  useEffect(() => {
    const loadUser = async () => {
      if (!tokenState) {
        setUser(null);
        setLoading(false);
        return;
      }
      try {
        const res = await authApi.me();
        setUser(res.user);
      } catch (err) {
        setTokenState(null);
        setUser(null);
      } finally {
        setLoading(false);
      }
    };
    loadUser();
  }, [tokenState]);

  // Load cart & wishlist when user changes
  useEffect(() => {
    if (!user) {
      setCart({ items: [], savedItems: [], subtotal: 0, itemCount: 0 });
      setWishlist([]);
      return;
    }

    const loadData = async () => {
      try {
        const [cartRes, wishlistRes] = await Promise.all([
          cartApi.get(),
          wishlistApi.get(),
        ]);
        setCart(cartRes.data);
        setWishlist(wishlistRes.data.items || []);
      } catch (err) {
        console.warn("Failed to load cart", err);
      }
    };
    loadData();
  }, [user]);

  // Dark mode
  useEffect(() => {
    document.documentElement.classList.toggle("dark", darkMode);
    localStorage.setItem("mn_dark", String(darkMode));
  }, [darkMode]);

  const setToken = useCallback((newToken) => {
    setTokenState(newToken);
  }, []);

  const login = useCallback(async (email, password) => {
    const res = await authApi.login({ email, password });
    setToken(res.token);
    setUser(res.user);
    toast.success("Đăng nhập thành công");
    return res.user;
  }, []);

  const register = useCallback(async (data) => {
    const res = await authApi.register(data);
    setToken(res.token);
    setUser(res.user);
    toast.success("Đăng ký thành công");
    return res.user;
  }, []);

  const logout = useCallback(() => {
    setToken(null);
    setUser(null);
    setCart({ items: [], savedItems: [], subtotal: 0, itemCount: 0 });
    setWishlist([]);
    toast.success("Đã đăng xuất");
  }, []);

  const refreshCart = useCallback(async () => {
    if (!user) return;
    try {
      const res = await cartApi.get();
      setCart(res.data);
    } catch (err) {
      console.warn("Failed to refresh cart", err);
    }
  }, [user]);

  const refreshWishlist = useCallback(async () => {
    if (!user) return;
    try {
      const res = await wishlistApi.get();
      setWishlist(res.data.items || []);
    } catch (err) {
      console.warn("Failed to refresh wishlist", err);
    }
  }, [user]);

  const addToCart = useCallback(
    async (productId, variantId, quantity = 1) => {
      if (!user) {
        toast.error("Vui lòng đăng nhập để thêm vào giỏ hàng");
        return false;
      }
      try {
        const res = await cartApi.add({ productId, variantId, quantity });
        setCart(res.data);
        toast.success("Đã thêm vào giỏ hàng");
        return true;
      } catch (err) {
        toast.error(err.message);
        return false;
      }
    },
    [user]
  );

  const updateCartQty = useCallback(
    async (itemId, quantity) => {
      try {
        const res = await cartApi.updateQty(itemId, quantity);
        setCart(res.data);
      } catch (err) {
        toast.error(err.message);
      }
    },
    []
  );

  const removeFromCart = useCallback(
    async (itemId) => {
      try {
        const res = await cartApi.remove(itemId);
        setCart(res.data);
        toast.success("Đã xóa khỏi giỏ hàng");
      } catch (err) {
        toast.error(err.message);
      }
    },
    []
  );

  const toggleSaveItem = useCallback(
    async (itemId) => {
      try {
        const res = await cartApi.toggleSave(itemId);
        setCart(res.data);
      } catch (err) {
        toast.error(err.message);
      }
    },
    []
  );

  const toggleWishlist = useCallback(
    async (productId) => {
      if (!user) {
        toast.error("Vui lòng đăng nhập");
        return;
      }
      try {
        const exists = wishlist.some((item) => item.productId === productId);
        if (exists) {
          await wishlistApi.removeByProduct(productId);
          toast.success("Đã xóa khỏi danh sách yêu thích");
        } else {
          await wishlistApi.add({ productId });
          toast.success("Đã thêm vào danh sách yêu thích");
        }
        await refreshWishlist();
      } catch (err) {
        toast.error(err.message);
      }
    },
    [user, wishlist, refreshWishlist]
  );

  const isWishlisted = useCallback(
    (productId) => wishlist.some((item) => item.productId === productId),
    [wishlist]
  );

  const value = {
    user,
    setUser,
    token: tokenState,
    setToken,
    isAuthenticated: !!user,
    isAdmin: user?.role === "ADMIN",
    login,
    register,
    logout,
    cart,
    setCart,
    refreshCart,
    updateCartQty,
    removeFromCart,
    toggleSaveItem,
    addToCart,
    wishlist,
    refreshWishlist,
    toggleWishlist,
    isWishlisted,
    settings,
    setSettings,
    darkMode,
    setDarkMode,
    loading,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const context = useContext(StoreContext);
  if (!context) {
    throw new Error("useStore must be used within StoreProvider");
  }
  return context;
}