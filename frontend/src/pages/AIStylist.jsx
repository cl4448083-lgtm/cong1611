import { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Send, Sparkles } from "lucide-react";
import { aiApi } from "../lib/api";
import ProductCard from "../components/ProductCard";

const SUGGESTIONS = [
  "Gợi ý outfit nam dưới 1 triệu",
  "Tìm áo hoodie đen cho nam",
  "Gợi ý đầm cho nữ dưới 2 triệu",
  "Tìm giày sneaker trắng",
  "Gợi ý outfit công sở nam",
];

export default function AIStylist() {
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const handleSearch = async (text) => {
    const q = text || query;
    if (!q.trim() || loading) return;
    setLoading(true);
    setQuery(text || "");
    try {
      const res = await aiApi.stylist({ query: q });
      setResult(res.data);
    } catch {
      setResult({ response: "Xin lỗi, có lỗi xảy ra. Vui lòng thử lại." });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container-lux py-16">
      <div className="mx-auto max-w-3xl">
        <div className="text-center">
          <p className="section-subtitle">AI Fashion Stylist</p>
          <h1 className="section-title mt-2">Find Your Perfect Style</h1>
          <p className="mx-auto mt-4 max-w-xl text-sm text-noir-500">
            Ask in natural language and our AI stylist will recommend the perfect pieces for you.
          </p>
        </div>

        {/* Search box */}
        <form
          onSubmit={(e) => { e.preventDefault(); handleSearch(); }}
          className="mt-8 flex gap-2"
        >
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder='VD: "Áo hoodie đen dưới 500k"'
            className="input-lux flex-1"
          />
          <button type="submit" disabled={loading} className="btn-accent shrink-0">
            <Send size={16} /> {loading ? "Thinking..." : "Ask AI"}
          </button>
        </form>

        {/* Suggestions */}
        <div className="mt-4 flex flex-wrap gap-2">
          {SUGGESTIONS.map((s) => (
            <button
              key={s}
              onClick={() => handleSearch(s)}
              className="rounded-full border border-noir-200 px-3 py-1.5 text-xs transition-colors hover:border-accent-400 hover:text-accent-500 dark:border-noir-700"
            >
              {s}
            </button>
          ))}
        </div>

        {/* Result */}
        {loading && (
          <div className="mt-8 rounded-lg border border-noir-100 p-6 dark:border-noir-800">
            <div className="flex items-center gap-2 text-sm text-noir-500">
              <Sparkles size={16} className="animate-spin text-accent-400" />
              <span>AI is finding the perfect style for you...</span>
            </div>
          </div>
        )}

        {result && !loading && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-8"
          >
            <div className="rounded-lg border border-noir-100 bg-noir-50 p-6 dark:border-noir-800 dark:bg-noir-900">
              <div className="flex items-center gap-2 text-sm font-medium">
                <Sparkles size={16} className="text-accent-400" />
                <span>AI Stylist</span>
              </div>
              <p className="mt-3 leading-relaxed text-noir-700 dark:text-noir-200">{result.response}</p>
            </div>

            {/* Products */}
            {result.products?.length > 0 && (
              <div className="mt-6">
                <h2 className="mb-4 font-display text-xl font-semibold">Recommended For You</h2>
                <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
                  {result.products.map((p, i) => (
                    <ProductCard key={p.id} product={p} index={i} />
                  ))}
                </div>
              </div>
            )}

            {/* Outfit suggestion */}
            {result.outfit && (
              <div className="mt-8">
                <h2 className="mb-4 font-display text-xl font-semibold">Complete Outfit</h2>
                <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
                  {[
                    { label: "Top", item: result.outfit.top },
                    { label: "Bottom", item: result.outfit.bottom },
                    { label: "Shoes", item: result.outfit.shoes },
                    { label: "Accessory", item: result.outfit.accessory },
                  ].map(({ label, item }) => (
                    <div key={label} className="rounded-lg border border-noir-100 p-3 dark:border-noir-800">
                      {item ? (
                        <Link to={`/product/${item.slug}`}>
                          <img src={item.images?.[0]?.url} alt="" className="aspect-[3/4] w-full object-cover" />
                          <p className="mt-2 text-center text-xs font-medium">{item.name}</p>
                        </Link>
                      ) : (
                        <div className="flex aspect-[3/4] items-center justify-center bg-noir-50 text-sm text-noir-300 dark:bg-noir-800">
                          {label}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        )}
      </div>
    </div>
  );
}