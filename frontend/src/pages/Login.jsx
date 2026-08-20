import { useState } from "react";
import { Link, useNavigate, Navigate } from "react-router-dom";
import { Eye, EyeOff, ArrowRight } from "lucide-react";
import { useStore } from "../context/StoreContext";
import toast from "react-hot-toast";

export default function Login() {
  const { login, user } = useStore();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  if (user) {
    return <Navigate to={user.role === "ADMIN" ? "/admin" : "/account"} replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error("Vui lòng nhập email và mật khẩu");
      return;
    }
    setLoading(true);
    try {
      const res = await login(email, password);
      if (res?.role === "ADMIN") {
        navigate("/admin");
      } else {
        navigate("/");
      }
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-noir-50 px-4 dark:bg-noir-950">
      <div className="w-full max-w-md">
        <Link to="/" className="mb-8 block text-center">
          <span className="font-display text-3xl font-bold uppercase tracking-widest3">
            Maison<span className="text-accent-400">&nbsp;Noir</span>
          </span>
        </Link>

        <div className="rounded-2xl bg-white p-8 shadow-2xl dark:bg-noir-900">
          <h1 className="font-display text-2xl font-semibold">Welcome Back</h1>
          <p className="mt-1 text-sm text-noir-500">Login to your account</p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="label-lux">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="input-lux"
                placeholder="you@email.com"
                required
              />
            </div>

            <div>
              <label className="label-lux">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="input-lux pr-10"
                  placeholder="••••••••"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-noir-400 hover:text-noir-600"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between text-sm">
              <label className="flex items-center gap-2">
                <input type="checkbox" className="accent-noir-950" />
                <span className="text-noir-600 dark:text-noir-300">Remember me</span>
              </label>
              <Link to="/forgot-password" className="text-accent-500 hover:underline">
                Forgot password?
              </Link>
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full !py-4">
              {loading ? "Loading..." : <><span>Login</span> <ArrowRight size={16} /></>}
            </button>
          </form>

          {/* Demo accounts */}
          <div className="mt-6 rounded-lg bg-noir-50 p-4 text-xs dark:bg-noir-800">
            <p className="font-semibold uppercase tracking-widest text-noir-500">Demo Accounts</p>
            <p className="mt-2">👤 User: demo@example.com / Demo123456</p>
            <p>👑 Admin: admin@example.com / Admin123456</p>
          </div>

          <p className="mt-6 text-center text-sm text-noir-500">
            Don't have an account?{" "}
            <Link to="/register" className="font-medium text-accent-500 hover:underline">
              Register
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}