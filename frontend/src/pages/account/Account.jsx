import { Link, Navigate } from "react-router-dom";
import { User, Package, MapPin, Heart, Star, LogOut } from "lucide-react";
import { useStore } from "../../context/StoreContext";

export default function Account() {
  const { user, logout } = useStore();

  if (!user) return <Navigate to="/login" replace />;

  const menuItems = [
    { icon: User, label: "Profile", desc: "Manage your personal information", to: "/account" },
    { icon: Package, label: "My Orders", desc: "Track and manage your orders", to: "/account/orders" },
    { icon: MapPin, label: "Addresses", desc: "Manage your shipping addresses", to: "/account/addresses" },
    { icon: Heart, label: "Wishlist", desc: "View your saved items", to: "/account/wishlist" },
    { icon: Star, label: "Reviews", desc: "Your product reviews", to: "/account/reviews" },
  ];

  return (
    <div className="container-lux py-10">
      <h1 className="mb-8 font-display text-3xl font-semibold">My Account</h1>

      <div className="grid gap-6 md:grid-cols-3">
        {/* Profile card */}
        <div className="rounded-lg border border-noir-100 p-6 dark:border-noir-800">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-noir-950 text-xl font-bold text-white dark:bg-accent-400 dark:text-noir-950">
              {user.name?.[0]?.toUpperCase() || "U"}
            </div>
            <div>
              <p className="font-semibold">{user.name}</p>
              <p className="text-sm text-noir-500">{user.email}</p>
            </div>
          </div>
          <button onClick={logout} className="btn-outline mt-6 w-full !py-2.5 !text-xs">
            <LogOut size={14} /> Logout
          </button>
        </div>

        {/* Menu */}
        <div className="space-y-3 md:col-span-2">
          {menuItems.map((item) => (
            <Link
              key={item.label}
              to={item.to}
              className="flex items-center gap-4 rounded-lg border border-noir-100 p-4 transition-colors hover:border-accent-400 dark:border-noir-800"
            >
              <div className="rounded-full bg-noir-100 p-3 dark:bg-noir-800">
                <item.icon size={20} className="text-accent-500" />
              </div>
              <div>
                <p className="font-medium">{item.label}</p>
                <p className="text-sm text-noir-500">{item.desc}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}