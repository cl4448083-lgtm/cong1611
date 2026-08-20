import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { CreditCard, Landmark, Banknote, ArrowRight, CheckCircle } from "lucide-react";
import { useStore } from "../context/StoreContext";
import { ordersApi, cartApi } from "../lib/api";
import toast from "react-hot-toast";
import { formatPrice } from "../components/ProductCard";

export default function Checkout() {
  const { user, cart, refreshCart } = useStore();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    fullName: user?.name || "",
    phone: user?.phone || "",
    email: user?.email || "",
    address: "",
    province: "",
    city: "",
    ward: "",
    notes: "",
  });
  const [paymentMethod, setPaymentMethod] = useState("COD");
  const [submitting, setSubmitting] = useState(false);
  const [placedOrder, setPlacedOrder] = useState(null);

  if (!user) {
    return (
      <div className="container-lux py-20 text-center">
        <h1 className="font-display text-3xl">Please Login to Checkout</h1>
        <Link to="/login" className="btn-primary mt-6">Login</Link>
      </div>
    );
  }

  const items = cart.items || [];
  const subtotal = cart.subtotal || 0;
  const discount = cart.discount || 0;
  const shippingFee = subtotal >= 1000000 ? 0 : 30000;

  const updateField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.fullName || !form.phone || !form.address) {
      toast.error("Vui lòng nhập đầy đủ thông tin giao hàng");
      return;
    }

    if (!items.length) {
      toast.error("Giỏ hàng trống");
      return;
    }

    setSubmitting(true);
    try {
      const orderItems = items.map((item) => ({
        productId: item.productId,
        variantId: item.variantId,
        quantity: item.quantity,
      }));

      const res = await ordersApi.create({
        customerName: form.fullName,
        phone: form.phone,
        email: form.email,
        address: form.address,
        province: form.province,
        city: form.city,
        ward: form.ward,
        notes: form.notes,
        paymentMethod,
        shipping: shippingFee,
        items: orderItems,
      });

      await refreshCart();
      setPlacedOrder(res.data);
      toast.success("Đặt hàng thành công!");
      setTimeout(() => navigate(`/account/orders/${res.data.id}`), 1500);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (placedOrder) {
    return (
      <div className="container-lux py-20 text-center">
        <CheckCircle size={64} className="mx-auto text-green-500" />
        <h1 className="mt-4 font-display text-3xl">Order Placed Successfully!</h1>
        <p className="mt-2 text-noir-500">Order number: {placedOrder.orderNumber}</p>
        <Link to="/account/orders" className="btn-primary mt-6">View My Orders</Link>
      </div>
    );
  }

  if (!items.length) {
    return (
      <div className="container-lux py-20 text-center">
        <h1 className="font-display text-3xl">Your Cart is Empty</h1>
        <Link to="/shop" className="btn-primary mt-6">Start Shopping</Link>
      </div>
    );
  }

  return (
    <div className="container-lux py-10">
      <h1 className="mb-8 font-display text-3xl font-semibold">Checkout</h1>

      <form onSubmit={handleSubmit} className="grid gap-8 lg:grid-cols-3">
        {/* Shipping form */}
        <div className="space-y-4 lg:col-span-2">
          <div className="border border-noir-100 p-6 dark:border-noir-800">
            <h2 className="mb-4 font-display text-xl font-semibold">Shipping Information</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label-lux">Họ tên *</label>
                <input
                  value={form.fullName}
                  onChange={(e) => updateField("fullName", e.target.value)}
                  className="input-lux"
                  required
                />
              </div>
              <div>
                <label className="label-lux">Số điện thoại *</label>
                <input
                  value={form.phone}
                  onChange={(e) => updateField("phone", e.target.value)}
                  className="input-lux"
                  required
                />
              </div>
              <div className="sm:col-span-2">
                <label className="label-lux">Email</label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => updateField("email", e.target.value)}
                  className="input-lux"
                  required
                />
              </div>
              <div className="sm:col-span-2">
                <label className="label-lux">Địa chỉ *</label>
                <input
                  value={form.address}
                  onChange={(e) => updateField("address", e.target.value)}
                  className="input-lux"
                  required
                />
              </div>
              <div>
                <label className="label-lux">Tỉnh/Thành phố</label>
                <input
                  value={form.province}
                  onChange={(e) => updateField("province", e.target.value)}
                  className="input-lux"
                />
              </div>
              <div>
                <label className="label-lux">Quận/Huyện</label>
                <input
                  value={form.city}
                  onChange={(e) => updateField("city", e.target.value)}
                  className="input-lux"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="label-lux">Phường/Xã</label>
                <input
                  value={form.ward}
                  onChange={(e) => updateField("ward", e.target.value)}
                  className="input-lux"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="label-lux">Ghi chú</label>
                <textarea
                  value={form.notes}
                  onChange={(e) => updateField("notes", e.target.value)}
                  className="input-lux min-h-[80px]"
                  placeholder="Ghi chú thêm về đơn hàng..."
                />
              </div>
            </div>
          </div>

          {/* Payment methods */}
          <div className="border border-noir-100 p-6 dark:border-noir-800">
            <h2 className="mb-4 font-display text-xl font-semibold">Payment Method</h2>
            <div className="space-y-2">
              {[
                { id: "COD", label: "COD (Thanh toán khi nhận hàng)", icon: Banknote },
                { id: "BANK", label: "Chuyển khoản ngân hàng", icon: Landmark },
                { id: "ONLINE", label: "Thanh toán online (Ví điện tử)", icon: CreditCard },
              ].map((m) => (
                <button
                  type="button"
                  key={m.id}
                  onClick={() => setPaymentMethod(m.id)}
                  className={`flex w-full items-center gap-3 border p-4 text-left transition-all ${
                    paymentMethod === m.id
                      ? "border-noir-950 bg-noir-50 dark:border-white dark:bg-noir-800"
                      : "border-noir-200 hover:border-noir-950 dark:border-noir-700"
                  }`}
                >
                  <m.icon size={20} />
                  <span className="text-sm">{m.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Order summary */}
        <div className="h-fit border border-noir-100 p-6 dark:border-noir-800">
          <h2 className="mb-4 font-display text-xl font-semibold">Order Summary</h2>

          <div className="max-h-64 space-y-3 overflow-y-auto">
            {items.map((item) => (
              <div key={item.id} className="flex items-center gap-3">
                <img
                  src={item.product.images?.[0]?.url}
                  alt=""
                  className="h-14 w-12 object-cover"
                />
                <div className="flex-1">
                  <p className="line-clamp-1 text-sm">{item.product.name}</p>
                  <p className="text-xs text-noir-500">
                    {item.variant?.size && `Size: ${item.variant.size}`}
                    {item.variant?.color && ` · Color: ${item.variant.color}`}
                    {" "}× {item.quantity}
                  </p>
                </div>
                <p className="text-sm font-medium">
                  {formatPrice((item.variant?.salePrice ?? item.variant?.price ?? item.product?.salePrice ?? item.product?.price) * item.quantity)}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-4 space-y-2 border-t border-noir-100 pt-4 text-sm dark:border-noir-800">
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
            <div className="flex justify-between border-t border-noir-100 pt-2 font-semibold dark:border-noir-800">
              <span>Total</span>
              <span>{formatPrice(subtotal - discount + shippingFee)}</span>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="btn-accent mt-6 w-full !py-4"
          >
            {submitting ? "Processing..." : <><span>Place Order</span> <ArrowRight size={16} /></>}
          </button>
          <Link to="/cart" className="btn-outline mt-3 w-full">
            Back to Cart
          </Link>
        </div>
      </form>
    </div>
  );
}