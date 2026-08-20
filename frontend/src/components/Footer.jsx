import { Link } from "react-router-dom";
import { Facebook, Instagram, Youtube, Music2, Mail, Phone, MapPin } from "lucide-react";
import { useState } from "react";
import toast from "react-hot-toast";
import { newsletterApi } from "../lib/api";
import { useStore } from "../context/StoreContext";

export default function Footer() {
  const { settings } = useStore();
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const social = settings.social || {};
  const contact = settings.contact || {};

  const handleSubscribe = async (e) => {
    e.preventDefault();
    if (!email) return;
    setSubmitting(true);
    try {
      await newsletterApi.subscribe(email);
      toast.success("Đăng ký nhận tin thành công!");
      setEmail("");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <footer className="bg-noir-950 text-white">
      {/* Newsletter */}
      <div className="border-b border-white/10">
        <div className="container-lux flex flex-col items-center gap-6 py-16 text-center">
          <p className="section-subtitle">Newsletter</p>
          <h3 className="font-display text-3xl font-semibold sm:text-4xl">
            JOIN THE WORLD OF STYLE
          </h3>
          <p className="max-w-xl text-sm text-noir-400">
            Đăng ký nhận ưu đãi đặc biệt, các bộ sưu tập mới và những câu chuyện thời trang độc đáo.
          </p>
          <form onSubmit={handleSubscribe} className="flex w-full max-w-md gap-2">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              className="flex-1 border border-white/20 bg-transparent px-4 py-3 text-sm outline-none transition-colors focus:border-accent-400"
            />
            <button
              type="submit"
              disabled={submitting}
              className="bg-accent-400 px-6 py-3 text-sm font-medium uppercase tracking-widest text-noir-950 transition-colors hover:bg-accent-300 disabled:opacity-50"
            >
              Subscribe
            </button>
          </form>
        </div>
      </div>

      {/* Main footer */}
      <div className="container-lux grid grid-cols-2 gap-8 py-16 md:grid-cols-4 lg:grid-cols-6">
        {/* Brand */}
        <div className="col-span-2">
          <Link to="/" className="font-display text-2xl font-bold uppercase tracking-widest3">
            Maison<span className="text-accent-400">&nbsp;Noir</span>
          </Link>
          <p className="mt-4 text-sm text-noir-400">
            Luxury fashion & style. Khám phá bộ sưu tập mới nhất của chúng tôi.
          </p>

          <div className="mt-6 space-y-2 text-sm text-noir-400">
            {contact.email && (
              <a href={`mailto:${contact.email}`} className="flex items-center gap-2 hover:text-white">
                <Mail size={14} /> {contact.email}
              </a>
            )}
            {contact.phone && (
              <a href={`tel:${contact.phone}`} className="flex items-center gap-2 hover:text-white">
                <Phone size={14} /> {contact.phone}
              </a>
            )}
            {contact.address && (
              <p className="flex items-center gap-2">
                <MapPin size={14} /> {contact.address}
              </p>
            )}
          </div>
        </div>

        {/* Shop */}
        <div>
          <h4 className="mb-4 text-xs font-semibold uppercase tracking-widest2 text-accent-400">Shop</h4>
          <ul className="space-y-2.5 text-sm text-noir-400">
            <li><Link to="/men" className="hover:text-white">Men</Link></li>
            <li><Link to="/women" className="hover:text-white">Women</Link></li>
            <li><Link to="/shop?sort=newest" className="hover:text-white">New Arrivals</Link></li>
            <li><Link to="/shop?sale=true" className="hover:text-white">Sale</Link></li>
            <li><Link to="/lookbook" className="hover:text-white">Lookbook</Link></li>
          </ul>
        </div>

        {/* Help */}
        <div>
          <h4 className="mb-4 text-xs font-semibold uppercase tracking-widest2 text-accent-400">Help</h4>
          <ul className="space-y-2.5 text-sm text-noir-400">
            <li><Link to="/contact" className="hover:text-white">Contact</Link></li>
            <li><Link to="/contact" className="hover:text-white">Shipping</Link></li>
            <li><Link to="/contact" className="hover:text-white">Returns</Link></li>
            <li><Link to="/contact" className="hover:text-white">FAQ</Link></li>
            <li><Link to="/contact" className="hover:text-white">Size Guide</Link></li>
          </ul>
        </div>

        {/* About */}
        <div>
          <h4 className="mb-4 text-xs font-semibold uppercase tracking-widest2 text-accent-400">About</h4>
          <ul className="space-y-2.5 text-sm text-noir-400">
            <li><Link to="/about" className="hover:text-white">About Us</Link></li>
            <li><Link to="/about" className="hover:text-white">Our Story</Link></li>
            <li><Link to="/contact" className="hover:text-white">Careers</Link></li>
          </ul>
        </div>

        {/* Social */}
        <div>
          <h4 className="mb-4 text-xs font-semibold uppercase tracking-widest2 text-accent-400">Social</h4>
          <div className="flex gap-3">
            {social.facebook && (
              <a href={social.facebook} target="_blank" rel="noreferrer" className="rounded-full border border-white/20 p-2.5 transition-colors hover:border-accent-400 hover:text-accent-400">
                <Facebook size={16} />
              </a>
            )}
            {social.instagram && (
              <a href={social.instagram} target="_blank" rel="noreferrer" className="rounded-full border border-white/20 p-2.5 transition-colors hover:border-accent-400 hover:text-accent-400">
                <Instagram size={16} />
              </a>
            )}
            {social.tiktok && (
              <a href={social.tiktok} target="_blank" rel="noreferrer" className="rounded-full border border-white/20 p-2.5 transition-colors hover:border-accent-400 hover:text-accent-400">
                <Music2 size={16} />
              </a>
            )}
            {social.youtube && (
              <a href={social.youtube} target="_blank" rel="noreferrer" className="rounded-full border border-white/20 p-2.5 transition-colors hover:border-accent-400 hover:text-accent-400">
                <Instagram size={16} />
              </a>
            )}
          </div>
        </div>
      </div>

      {/* Bottom */}
      <div className="border-t border-white/10">
        <div className="container-lux flex flex-col items-center justify-between gap-4 py-6 text-xs text-noir-500 sm:flex-row">
          <p>© {new Date().getFullYear()} Maison Noir. All rights reserved.</p>
          <div className="flex items-center gap-3">
            <Link to="/contact" className="hover:text-white">Privacy Policy</Link>
            <span>•</span>
            <Link to="/contact" className="hover:text-white">Terms of Service</Link>
            <span>•</span>
            <Link to="/contact" className="hover:text-white">Return Policy</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}