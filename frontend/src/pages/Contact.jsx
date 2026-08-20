import { useState } from "react";
import { Mail, Phone, MapPin, Send } from "lucide-react";
import toast from "react-hot-toast";
import { useStore } from "../context/StoreContext";

export default function Contact() {
  const { settings } = useStore();
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });
  const [sending, setSending] = useState(false);

  const contact = settings.contact || {};

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.message) {
      toast.error("Vui lòng điền đầy đủ thông tin");
      return;
    }
    setSending(true);
    // In production, this would send an email via backend
    setTimeout(() => {
      toast.success("Cảm ơn bạn! Chúng tôi sẽ phản hồi sớm.");
      setForm({ name: "", email: "", subject: "", message: "" });
      setSending(false);
    }, 1000);
  };

  return (
    <div className="container-lux py-16">
      <div className="mx-auto max-w-4xl">
        <div className="text-center">
          <p className="section-subtitle">Contact Us</p>
          <h1 className="section-title mt-2">Get In Touch</h1>
          <p className="mx-auto mt-4 max-w-xl text-sm text-noir-500">
            Have a question about an order, sizing, or our collections? We're here to help.
          </p>
        </div>

        <div className="mt-12 grid gap-8 md:grid-cols-2">
          {/* Contact info */}
          <div className="space-y-6">
            {contact.email && (
              <div className="flex items-center gap-4">
                <div className="rounded-full bg-noir-100 p-3 dark:bg-noir-800">
                  <Mail size={20} className="text-accent-500" />
                </div>
                <div>
                  <p className="text-sm font-medium">Email</p>
                  <a href={`mailto:${contact.email}`} className="text-sm text-noir-500 hover:text-accent-500">
                    {contact.email}
                  </a>
                </div>
              </div>
            )}
            {contact.phone && (
              <div className="flex items-center gap-4">
                <div className="rounded-full bg-noir-100 p-3 dark:bg-noir-800">
                  <Phone size={20} className="text-accent-500" />
                </div>
                <div>
                  <p className="text-sm font-medium">Phone</p>
                  <a href={`tel:${contact.phone}`} className="text-sm text-noir-500 hover:text-accent-500">
                    {contact.phone}
                  </a>
                </div>
              </div>
            )}
            {contact.address && (
              <div className="flex items-center gap-4">
                <div className="rounded-full bg-noir-100 p-3 dark:bg-noir-800">
                  <MapPin size={20} className="text-accent-500" />
                </div>
                <div>
                  <p className="text-sm font-medium">Address</p>
                  <p className="text-sm text-noir-500">{contact.address}</p>
                </div>
              </div>
            )}

            {/* FAQ */}
            <div className="mt-8 rounded-lg border border-noir-100 p-6 dark:border-noir-800">
              <h3 className="font-display text-lg font-semibold">Quick FAQ</h3>
              <div className="mt-4 space-y-3 text-sm">
                <div>
                  <p className="font-medium">How long does shipping take?</p>
                  <p className="text-noir-500">2-5 business days within Vietnam.</p>
                </div>
                <div>
                  <p className="font-medium">What is your return policy?</p>
                  <p className="text-noir-500">30-day return policy on all items.</p>
                </div>
                <div>
                  <p className="font-medium">How do I track my order?</p>
                  <p className="text-noir-500">Check your order status in your account.</p>
                </div>
              </div>
            </div>
          </div>

          {/* Contact form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="label-lux">Name *</label>
              <input
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="input-lux"
                required
              />
            </div>
            <div>
              <label className="label-lux">Email *</label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="input-lux"
                required
              />
            </div>
            <div>
              <label className="label-lux">Subject</label>
              <input
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
                className="input-lux"
              />
            </div>
            <div>
              <label className="label-lux">Message *</label>
              <textarea
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                className="input-lux min-h-[120px]"
                required
              />
            </div>
            <button type="submit" disabled={sending} className="btn-primary w-full">
              <Send size={16} /> {sending ? "Sending..." : "Send Message"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}