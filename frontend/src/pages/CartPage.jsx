import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Minus, Plus, X, ShoppingBag, Tag, Trash2 } from "lucide-react";
import { useStore } from "../context/StoreContext";
import { cartApi } from "../lib/api";
import toast from "react-hot-toast";
import { formatPrice } from "../components/ProductCard";

export default function CartPage() {
  const { cart, updateCartQty, removeFromCart, toggleSaveItem, refreshCart, user } = useStore();
  const [couponCode, setCouponCode] = useState("");
  const [applying, setApplying] = useState(false);
  const navigate = useNavigate();

  if (!user) {
    return (
      <div className="container-lux py-20 text-center">
        <ShoppingBag size={48} className="mx-auto text-noir-300" />
        <h1 className="mt-4 font-display text-3xl">Your Cart is Empty</h1>
        <p className="mt-2 text-noir-500">Please login to view your cart</p>
        <Link to="/login" className="btn-primary mt-6">Login</Link>
      </div>
    );
  }

  const items = cart.items || [];
  const savedItems = cart.savedItems || [];
  const subtotal = cart.subtotal || 0;
  const discount = cart.discount || 0;
  const shippingFee = subtotal >= 1000000 ? 0 : 30000;
  const total = subtotal - discount + shippingFee;

  const applyCoupon = async () => {
    if (!couponCode.trim()) return;
    setApplying(true);
    try {
      const res = await cartApi.applyCoupon(couponCode);
      toast.success(res.message);
      await refreshCart();
      setCouponCode("");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setApplying(false);
    }
  };

  const removeCoupon = async () => {
    try {
      await cartApi.removeCoupon();
      await refreshCart();
    } catch (err) {
      toast.error(err.message);
    }
  };

  if (items.length === 0 && savedItems.length === 0) {
    return (
      <div className="container-lux py-20 text-center">
        <ShoppingBag size={48} className="mx-auto text-noir-300" />
        <h1 className="mt-4 font-display text-3xl">Your Cart is Empty</h1>
        <p className="mt-2 text-noir-500">Discover our latest collection</p>
        <Link to="/shop" className="btn-primary mt-6">Start Shopping</Link>
      </div>
    );
  }

  return (
    <div className="container-lux py-10">
      <h1 className="mb-8 font-display text-3xl font-semibold">Shopping Cart</h1>

      <div className="grid gap-8 lg:grid-cols-3">
        {/* Cart items */}
        <div className="lg:col-span-2">
          {items.length === 0 ? (
            <p className="py-10 text-center text-noir-500">No items in cart</p>
          ) : (
            <div className="space-y-4">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="flex gap-4 border border-noir-100 p-4 dark:border-noir-800"
                >
                  <Link to={`/product/${item.product.slug}`} className="shrink-0">
                    <img
                      src={item.product.images?.[0]?.url || item.variant?.image}
                      alt=""
                      className="h-28 w-24 object-cover"
                    />
                  </Link>

                  <div className="flex flex-1 flex-col">
                    <div className="flex justify-between">
                      <div>
                        <p className="text-[11px] uppercase tracking-widest text-noir-400">
                          {item.product.brand?.name || "Maison Noir"}
                        </p>
                        <Link to={`/product/${item.product.slug}`} className="font-medium hover:text-accent-500">
                          {item.product.name}
                        </Link>
                        {item.variant?.size && <p className="text-xs text-noir-500">Size: {item.variant.size}</p>}
                        {item.variant?.color && <p className="text-xs text-noir-500">Color: {item.variant.color}</p>}
                      </div>
                      <button
                        onClick={() => removeFromCart(item.id)}
                        className="text-noir-400 transition-colors hover:text-red-500"
                        aria-label="Remove"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>

                    <div className="mt-auto flex items-center justify-between">
                      <div className="flex items-center border border-noir-200 dark:border-noir-700">
                        <button onClick={() => updateCartQty(item.id, item.quantity - 1)} className="p-2 hover:bg-noir-50 dark:hover:bg-noir-800">
                          <Minus size={14} />
                        </button>
                        <span className="w-10 text-center text-sm">{item.quantity}</span>
                        <button onClick={() => updateCartQty(item.id, item.quantity + 1)} className="p-2 hover:bg-noir-50 dark:hover:bg-noir-800">
                          <Plus size={14} />
                        </button>
                      </div>

                      <div className="text-right">
                        <p className="font-semibold">
                          {formatPrice((item.variant?.salePrice ?? item.variant?.price ?? item.product?.salePrice ?? item.product?.price) * item.quantity)}
                        </p>
                        {item.variant?.salePrice && (
                          <p className="text-xs text-noir-400 line-through">{formatPrice(item.variant.price * item.quantity)}</p>
                        )}
                      </div>
                    </div>

                    <button
                      onClick={() => toggleSaveItem(item.id)}
                      className="mt-2 self-start text-xs text-noir-500 hover:text-accent-500"
                    >
                      Save for later
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Saved items */}
          {savedItems.length > 0 && (
            <div className="mt-8">
              <h2 className="mb-4 text-lg font-semibold">Saved for Later</h2>
              <div className="space-y-4">
                {savedItems.map((item) => (
                  <div key={item.id} className="flex gap-4 border border-noir-100 p-4 opacity-70 dark:border-noir-800">
                    <img src={item.product.images?.[0]?.url} alt="" className="h-20 w-16 object-cover" />
                    <div className="flex flex-1 items-center justify-between">
                      <div>
                        <p className="text-sm">{item.product.name}</p>
                        <p className="text-xs text-noir-500">Size: {item.variant?.size || "N/A"} · Color: {item.variant?.color || "N/A"}</p>
                      </div>
                      <button
                        onClick={() => toggleSaveItem(item.id)}
                        className="text-xs uppercase tracking-widest text-accent-500 hover:underline"
                      >
                        Move to Cart
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Summary */}
        <div className="h-fit border border-noir-100 p-6 dark:border-noir-800">
          <h2 className="mb-4 font-display text-xl font-semibold">Order Summary</h2>

          {/* Coupon */}
          <div className="mb-4">
            <div className="flex gap-2">
              <input
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value)}
                placeholder="Coupon code"
                className="input-lux flex-1 !py-2.5 text-sm uppercase"
              />
              <button onClick={applyCoupon} disabled={applying} className="btn-primary !px-4 !py-2 !text-xs">
                Apply
              </button>
            </div>
            {cart.couponCode && (
              <div className="mt-2 flex items-center justify-between rounded bg-accent-50 px-3 py-2 text-xs dark:bg-accent-900/20">
                <span className="flex items-center gap-1 text-accent-600">
                  <Tag size={12} /> {cart.couponCode}
                </span>
                <button onClick={removeCoupon} className="hover:text-red-500">Remove</button>
              </div>
            )}
          </div>

          <div className="space-y-3 border-t border-noir-100 pt-4 text-sm dark:border-noir-800">
            <div className="flex justify-between">
              <span className="text-noir-500">Subtotal</span>
              <span>{formatPrice(subtotal)}</span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-accent-600">
                <span>Discount</span>
                <span>-{formatPrice(discount)}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-noir-500">Shipping</span>
              <span>{shippingFee === 0 ? "Free" : formatPrice(shippingFee)}</span>
            </div>
            <div className="border-t border-noir-100 pt-3 dark:border-noir-800">
              <div className="flex justify-between font-semibold">
                <span>Total</span>
                <span>{formatPrice(subtotal - discount + shippingFee)}</span>
              </div>
              {subtotal > 0 && subtotal < 1000000 && (
                <p className="mt-1 text-xs text-noir-500">
                  Add {formatPrice(1000000 - subtotal)} more for free shipping
                </p>
              )}
            </div>
          </div>

          <Link to="/checkout" className="btn-accent mt-6 w-full !py-4">
            Checkout
          </Link>
          <Link to="/shop" className="btn-outline mt-3 w-full">
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
}