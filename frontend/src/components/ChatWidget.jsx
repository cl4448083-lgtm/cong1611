import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { MessageCircle, X, Send, Sparkles } from "lucide-react";
import { aiApi } from "../lib/api";
import { useNavigate } from "react-router-dom";

const QUICK_QUERIES = [
  "Gợi ý outfit nam dưới 1 triệu",
  "Tìm áo hoodie đen",
  "Gợi ý đầm cho nữ",
  "Tìm giày sneaker trắng",
];

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([
    { role: "ai", text: "Xin chào! Tôi là trợ lý thời trang của Maison Noir. Tôi có thể giúp bạn tìm sản phẩm hoặc gợi ý outfit. Bạn cần gì?" },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSend = async (text) => {
    const message = text || input;
    if (!message.trim() || loading) return;

    setMessages((prev) => [...prev, { role: "user", text: message }]);
    setInput("");
    setLoading(true);

    try {
      const res = await aiApi.stylist({ query: message });
      setMessages((prev) => [...prev, { role: "ai", text: res.data.response }]);

      // If products found, show them as chips
      if (res.data.products?.length > 0) {
        setMessages((prev) => [...prev, { role: "products", products: res.data.products }]);
      }
    } catch {
      setMessages((prev) => [...prev, { role: "ai", text: "Xin lỗi, có lỗi xảy ra. Vui lòng thử lại." }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Floating button */}
      <button
        onClick={() => setOpen(!open)}
        className="fixed bottom-6 right-6 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-noir-950 text-white shadow-2xl transition-all hover:scale-105 dark:bg-accent-400 dark:text-noir-950"
        aria-label="Chat"
      >
        {open ? <X size={22} /> : <MessageCircle size={22} />}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="fixed bottom-24 right-6 z-50 flex h-[500px] w-[380px] max-w-[calc(100vw-3rem)] flex-col overflow-hidden rounded-2xl bg-white shadow-2xl dark:bg-noir-900"
          >
            {/* Header */}
            <div className="flex items-center gap-3 bg-noir-950 px-4 py-3 text-white">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-accent-400 text-noir-950">
                <Sparkles size={18} />
              </div>
              <div>
                <p className="text-sm font-semibold">AI Fashion Stylist</p>
                <p className="text-xs text-noir-400">Online</p>
              </div>
            </div>

            {/* Quick questions */}
            <div className="flex flex-wrap gap-2 px-4 py-3">
              {QUICK_QUERIES.map((q) => (
                <button
                  key={q}
                  onClick={() => handleSend(q)}
                  className="rounded-full border border-noir-200 px-3 py-1.5 text-xs transition-colors hover:border-accent-400 hover:text-accent-500 dark:border-noir-700"
                >
                  {q}
                </button>
              ))}
            </div>

            {/* Messages */}
            <div className="flex-1 space-y-3 overflow-y-auto px-4 py-3">
              {messages.map((msg, i) => (
                <div key={i}>
                  {msg.role === "ai" && (
                    <div className="max-w-[85%] rounded-2xl rounded-tl-sm bg-noir-100 px-3 py-2 text-sm dark:bg-noir-800">
                      {msg.text}
                    </div>
                  )}
                  {msg.role === "user" && (
                    <div className="ml-auto max-w-[85%] rounded-2xl rounded-tr-sm bg-accent-400 px-3 py-2 text-sm text-noir-950">
                      {msg.text}
                    </div>
                  )}
                  {msg.role === "products" && (
                    <div className="space-y-2">
                      {msg.products.slice(0, 3).map((p) => (
                        <button
                          key={p.id}
                          onClick={() => navigate(`/product/${p.slug}`)}
                          className="flex w-full items-center gap-3 rounded-lg border border-noir-100 p-2 text-left hover:border-accent-400 dark:border-noir-700"
                        >
                          <img
                            src={p.images?.[0]?.url}
                            alt=""
                            className="h-12 w-12 rounded object-cover"
                          />
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium">{p.name}</p>
                            <p className="text-xs text-accent-500">
                              {formatPrice(p.salePrice ?? p.price)}
                            </p>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ))}
              {loading && (
                <div className="flex gap-1 px-4">
                  <span className="h-2 w-2 animate-bounce rounded-full bg-noir-400" />
                  <span className="h-2 w-2 animate-bounce rounded-full bg-noir-400 [animation-delay:0.2s]" />
                  <span className="h-2 w-2 animate-bounce rounded-full bg-noir-400 [animation-delay:0.4s]" />
                </div>
              )}
            </div>

            {/* Input */}
            <form
              onSubmit={(e) => { e.preventDefault(); handleSend(); }}
              className="border-t border-noir-100 p-3 dark:border-noir-800"
            >
              <div className="flex gap-2">
                <input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask anything about fashion..."
                  className="input-lux flex-1"
                />
                <button
                  type="submit"
                  className="shrink-0 rounded-lg bg-noir-950 px-4 text-white transition-colors hover:bg-noir-800 dark:bg-accent-400 dark:text-noir-950 dark:hover:bg-accent-300"
                >
                  <Send size={16} />
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

function formatPrice(num) {
  return new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(num);
}