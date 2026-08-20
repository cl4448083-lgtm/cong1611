import { useState } from "react";
import { Link, Outlet, useLocation, Navigate } from "react-router-dom";
import {
  LayoutDashboard, Package, ShoppingCart, Users, Tag, Star, FolderTree,
  Building2, BookOpen, Image, Mail, Settings, LogOut, Menu, X, Home,
} from "lucide-react";
import { useStore } from "../context/StoreContext";

const NAV_ITEMS = [
  { icon: LayoutDashboard, label: "Dashboard", to: "/admin" },
  { icon: Package, label: "Products", to: "/admin/products" },
  { icon: FolderTree, label: "Categories", to: "/admin/categories" },
  { icon: Building2, label: "Brands", to: "/admin/brands" },
  { icon: BookOpen, label: "Collections", to: "/admin/collections" },
  { icon: ShoppingCart, label: "Orders", to: "/admin/orders" },
  { icon: Users, label: "Customers", to: "/admin/customers" },
  { icon: Star, label: "Reviews", to: "/admin/reviews" },
  { icon: Tag, label: "Coupons", to: "/admin/coupons" },
  { icon: Image, label: "Media", to: "/admin/media" },
  { icon: Mail, label: "Newsletter", to: "/admin/newsletter" },
  { icon: Settings, label: "Settings", to: "/admin/settings" },
];

export default function AdminLayout() {
  const { user, logout } = useStore();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();

  if (!user || user.role !== "ADMIN") {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="flex min-h-screen bg-noir-50 dark:bg-noir-950">
      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-40 w-64 transform bg-noir-950 text-white transition-transform duration-300 lg:translate-x-0 ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="flex h-16 items-center justify-between border-b border-white/10 px-6">
          <Link to="/admin" className="font-display text-lg font-bold uppercase tracking-widest">
            Maison<span className="text-accent-400">&nbsp;Admin</span>
          </Link>
          <button onClick={() => setSidebarOpen(false)} className="lg:hidden">
            <X size={20} />
          </button>
        </div>

        <nav className="overflow-y-auto py-4">
          {NAV_ITEMS.map((item) => {
            const active = location.pathname === item.to;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`flex items-center gap-3 px-6 py-3 text-sm transition-colors ${
                  active
                    ? "border-r-2 border-accent-400 bg-white/10 text-accent-300"
                    : "text-noir-400 hover:bg-white/5 hover:text-white"
                }`}
              >
                <item.icon size={18} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-white/10 p-4">
          <div className="flex items-center gap-3 px-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-accent-400 font-bold text-noir-950">
              {user.name?.[0]?.toUpperCase()}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">{user.name}</p>
              <p className="truncate text-xs text-noir-500">Administrator</p>
            </div>
          </div>
          <div className="mt-3 flex gap-2">
            <Link to="/" className="flex flex-1 items-center justify-center gap-1 rounded bg-white/10 px-3 py-2 text-xs hover:bg-white/20">
              <Home size={14} /> Store
            </Link>
            <button onClick={logout} className="flex flex-1 items-center justify-center gap-1 rounded bg-white/10 px-3 py-2 text-xs hover:bg-red-500/20">
              <LogOut size={14} /> Logout
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-30 bg-black/50 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Main content */}
      <div className="flex-1 lg:pl-64">
        {/* Topbar */}
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-noir-200 bg-white px-4 dark:border-noir-800 dark:bg-noir-900 sm:px-6">
          <button onClick={() => setSidebarOpen(true)} className="lg:hidden">
            <Menu size={22} />
          </button>
          <p className="hidden text-sm text-noir-500 sm:block">
            Welcome back, {user.name}
          </p>
          <p className="text-xs text-noir-500">Admin Panel</p>
        </header>

        <main className="p-4 sm:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}