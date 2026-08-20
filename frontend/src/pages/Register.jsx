import { useState } from "react";
import { Link, useNavigate, Navigate } from "react-router-dom";
import { Eye, EyeOff, ArrowRight } from "lucide-react";
import { useStore } from "../context/StoreContext";
import toast from "react-hot-toast";

export default function Register() {
  const { register, user } = useStore();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  if (user) {
    return <Navigate to="/" replace />;
  }

  const update = (field, value) => setForm((prev) => ({ ...prev, [field]: value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.password) {
      toast.error("Vui lòng điền đầy đủ thông tin");
      return;
    }
    if (form.password.length < 6) {
      toast.error("Mật khẩu phải có ít nhất 6 ký tự");
      return;
    }
    if (form.password !== form.confirmPassword) {
      toast.error("Mật khẩu xác nhận không khớp");
      return;
    }
    setLoading(true);
    try {
      await register(form);
      navigate("/");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-noir-50 px-4 py-10 dark:bg-noir-950">
      <div className="w-full max-w-md">
        <Link to="/" className="mb-8 block text-center">
          <span className="font-display text-3xl font-bold uppercase tracking-widest3">
            Maison<span className="text-accent-400">&nbsp;Noir</span>
          </span>
        </Link>

        <div className="rounded-2xl bg-white p-8 shadow-2xl dark:bg-noir-900">
          <h1 className="font-display text-2xl font-semibold">Create Account</h1>
          <p className="mt-1 text-sm text-noir-500">Join the Maison Noir community</p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="label-lux">Họ tên *</label>
              <input
                value={form.name}
                onChange={(e) => update("name", e.target.value)}
                className="input-lux"
                placeholder="Nguyễn Văn A"
                required
              />
            </div>

            <div>
              <label className="label-lux">Email *</label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => update("email", e.target.value)}
                className="input-lux"
                placeholder="you@email.com"
                required
              />
            </div>

            <div>
              <label className="label-lux">Số điện thoại</label>
              <input
                value={form.phone}
                onChange={(e) => update("phone", e.target.value)}
                className="input-lux"
                placeholder="0900000000"
              />
            </div>

            <div>
              <label className="label-lux">Password *</label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={form.password}
                  onChange={(e) => update("password", e.target.value)}
                  className="input-lux pr-10"
                  placeholder="••••••••"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-noir-400"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <div>
              <label className="label-lux">Confirm Password *</label>
              <input
                type={showPassword ? "text" : "password"}
                value={form.confirmPassword}
                onChange={(e) => update("confirmPassword", e.target.value)}
                className="input-lux"
                placeholder="••••••••"
                required
              />
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full !py-4">
              {loading ? "Creating..." : <><span>Register</span> <ArrowRight size={16} /></>}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-noir-500">
            Already have an account?{" "}
            <Link to="/login" className="font-medium text-accent-500 hover:underline">
              Login
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}