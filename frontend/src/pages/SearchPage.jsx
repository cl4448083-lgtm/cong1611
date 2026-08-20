import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { searchApi } from "../lib/api";
import ProductCard from "../components/ProductCard";

export default function SearchPage() {
  const [searchParams] = useSearchParams();
  const q = searchParams.get("q") || "";
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      if (!q) {
        setResults(null);
        setLoading(false);
        return;
      }
      setLoading(true);
      try {
        const res = await searchApi.search(q);
        setResults(res.data);
      } catch {
        setResults(null);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [q]);

  return (
    <div className="container-lux py-10">
      <h1 className="font-display text-3xl font-semibold">
        Search Results for "{q}"
      </h1>
      <p className="mt-2 text-sm text-noir-500">
        {results?.total || 0} products found
      </p>

      {loading ? (
        <div className="mt-8 grid grid-cols-2 gap-6 md:grid-cols-4">
          {[...Array(8)].map((_, i) => <div key={i} className="skeleton aspect-[3/4]" />)}
        </div>
      ) : results?.products?.length > 0 ? (
        <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4 md:gap-6">
          {results.products.map((p, i) => (
            <ProductCard key={p.id} product={p} index={i} />
          ))}
        </div>
      ) : (
        <div className="py-20 text-center">
          <p className="font-display text-2xl">No results found</p>
          <p className="mt-2 text-sm text-noir-500">Try different keywords</p>
        </div>
      )}
    </div>
  );
}