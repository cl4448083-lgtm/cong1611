import { Routes, Route, Navigate } from "react-router-dom";
import { useStore } from "./context/StoreContext";

// Layouts
import StoreLayout from "./layouts/StoreLayout";
import AdminLayout from "./layouts/AdminLayout";

// Public pages
import Home from "./pages/Home";
import Shop from "./pages/Shop";
import ProductDetail from "./pages/ProductDetail";
import CartPage from "./pages/CartPage";
import Checkout from "./pages/Checkout";
import Login from "./pages/Login";
import Register from "./pages/Register";
import WishlistPage from "./pages/WishlistPage";
import CollectionPage from "./pages/CollectionPage";
import SearchPage from "./pages/SearchPage";
import About from "./pages/About";
import Contact from "./pages/Contact";
import NotFound from "./pages/NotFound";

// User pages
import Account from "./pages/account/Account";
import AccountOrders from "./pages/account/AccountOrders";
import OrderDetail from "./pages/account/OrderDetail";
import AccountAddresses from "./pages/account/AccountAddresses";
import AccountWishlist from "./pages/account/AccountWishlist";
import AccountReviews from "./pages/account/AccountReviews";

// Admin pages
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminProducts from "./pages/admin/AdminProducts";
import AdminProductForm from "./pages/admin/AdminProductForm";
import AdminOrders from "./pages/admin/AdminOrders";
import AdminOrderDetail from "./pages/admin/AdminOrderDetail";
import AdminCustomers from "./pages/admin/AdminCustomers";
import AdminCustomerDetail from "./pages/admin/AdminCustomerDetail";
import AdminCoupons from "./pages/admin/AdminCoupons";
import AdminReviews from "./pages/admin/AdminReviews";
import AdminCategories from "./pages/admin/AdminCategories";
import AdminBrands from "./pages/admin/AdminBrands";
import AdminCollections from "./pages/admin/AdminCollections";
import AdminMedia from "./pages/admin/AdminMedia";
import AdminNewsletter from "./pages/admin/AdminNewsletter";
import AdminSettings from "./pages/admin/AdminSettings";

// AI pages
import AIStylist from "./pages/AIStylist";
import Lookbook from "./pages/Lookbook";

// Loading screen
import LoadingScreen from "./components/LoadingScreen";

function App() {
  const { loading, user } = useStore();

  if (loading) return <LoadingScreen />;

  return (
    <Routes>
      {/* Storefront */}
      <Route element={<StoreLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/shop" element={<Shop />} />
        <Route path="/men" element={<Shop gender="MEN" />} />
        <Route path="/women" element={<Shop gender="WOMEN" />} />
        <Route path="/category/:slug" element={<Shop />} />
        <Route path="/collection/:slug" element={<CollectionPage />} />
        <Route path="/product/:slug" element={<ProductDetail />} />
        <Route path="/search" element={<SearchPage />} />
        <Route path="/wishlist" element={<WishlistPage />} />
        <Route path="/cart" element={<CartPage />} />
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/lookbook" element={<Lookbook />} />
        <Route path="/ai-stylist" element={<AIStylist />} />
      </Route>

      {/* Auth */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* User account */}
      <Route path="/account" element={<Account />} />
      <Route path="/account/orders" element={<AccountOrders />} />
      <Route path="/account/orders/:id" element={<OrderDetail />} />
      <Route path="/account/addresses" element={<AccountAddresses />} />
      <Route path="/account/wishlist" element={<AccountWishlist />} />
      <Route path="/account/reviews" element={<AccountReviews />} />

      {/* Admin */}
      {user?.role === "ADMIN" ? (
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<AdminDashboard />} />
          <Route path="products" element={<AdminProducts />} />
          <Route path="products/new" element={<AdminProductForm />} />
          <Route path="products/:id/edit" element={<AdminProductForm />} />
          <Route path="orders" element={<AdminOrders />} />
          <Route path="orders/:id" element={<AdminOrderDetail />} />
          <Route path="customers" element={<AdminCustomers />} />
          <Route path="customers/:id" element={<AdminCustomerDetail />} />
          <Route path="coupons" element={<AdminCoupons />} />
          <Route path="reviews" element={<AdminReviews />} />
          <Route path="categories" element={<AdminCategories />} />
          <Route path="brands" element={<AdminBrands />} />
          <Route path="collections" element={<AdminCollections />} />
          <Route path="media" element={<AdminMedia />} />
          <Route path="newsletter" element={<AdminNewsletter />} />
          <Route path="settings" element={<AdminSettings />} />
        </Route>
      ) : (
        <Route path="/admin/*" element={<Navigate to="/login" replace />} />
      )}

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default App;