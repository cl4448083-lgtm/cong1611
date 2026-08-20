import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { collectionsApi } from "../lib/api";
import ProductCard from "../components/ProductCard";

export default function CollectionPage() {
  const { slug } = useParams();
  const [collection, setCollection] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const res = await collectionsApi.get(slug);
        setCollection(res.data);
      } catch {
        setCollection(null);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [slug]);

  if (loading) {
    return (
      <div className="container-lux py-10">
        <div className="skeleton h-[400px] w-full" />
        <div className="mt-8 grid grid-cols-2 gap-6 md:grid-cols-4">
          {[...Array(8)].map((_, i) => <div key={i} className="skeleton aspect-[3/4]" />)}
        </div>
      </div>
    );
  }

  if (!collection) {
    return (
      <div className="container-lux py-20 text-center">
        <h1 className="font-display text-3xl">Collection not found</h1>
        <Link to="/" className="btn-outline mt-6">Back to Home</Link>
      </div>
    );
  }

  return (
    <div>
      {/* Banner */}
      <div className="relative h-[50vh] min-h-[400px] overflow-hidden">
        <img
          src={collection.bannerImage || "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1920"}
          alt={collection.name}
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 flex items-center justify-center bg-black/50">
          <div className="text-center text-white">
            <p className="text-sm uppercase tracking-widest3 text-accent-300">Collection</p>
            <h1 className="mt-2 font-display text-4xl font-semibold sm:text-5xl">{collection.name}</h1>
            {collection.description && (
              <p className="mx-auto mt-4 max-w-xl text-sm text-white/70">{collection.description}</p>
            )}
          </div>
        </div>
      </div>

      {/* Products */}
      <div className="container-lux py-16">
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4 md:gap-6">
          {(collection.products || []).map((item, i) => (
            <ProductCard key={item.id} product={item} index={i} />
          ))}
        </div>
        {(!collection.products || collection.products.length === 0) && (
          <p className="py-20 text-center text-noir-500">No products in this collection yet</p>
        )}
      </div>
    </div>
  );
}
