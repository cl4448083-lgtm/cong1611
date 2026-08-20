import { useEffect, useState } from "react";
import { useSearchParams, useParams } from "react-router-dom";
import { SlidersHorizontal, X, ChevronLeft, ChevronRight } from "lucide-react";
import { productsApi, categoriesApi, brandsApi } from "../lib/api";
import ProductCard from "../components/ProductCard";

const PRICE_RANGES = [
  { label: "Dưới 500k", min: 0, max: 500000 },
  { label: "500k - 1tr", min: 500000, max: 1000000 },
  { label: "1tr - 2tr", min: 1000000, max: 2000000 },
  { label: "2tr - 5tr", min: 2000000, max: 5000000 },
  { label: "Trên 5tr", min: 5000000, max: null },
];

const SORTS = [
  { value: "newest", label: "Mới nhất" },
  { value: "price-asc", label: "Giá thấp → cao" },
  { value: "price-desc", label: "Giá cao → thấp" },
  { value: "best-seller", label: "Bán chạy" },
  { value: "rating", label: "Đánh giá cao" },
];

export default function Shop({ gender: genderProp }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const { slug } = useParams();

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [showFilters, setShowFilters] = useState(false);

  const page = Number(searchParams.get("page")) || 1;
  const sort = searchParams.get("sort") || "newest";
  const categorySlug = searchParams.get("category") || slug || "";
  const brandId = searchParams.get("brand") || "";
  const size = searchParams.get("size") || "";
  const color = searchParams.get("color") || "";
  const priceRange = searchParams.get("price") || "";
  const rating = searchParams.get("rating") || "";
  const sale = searchParams.get("sale") === "true";
  const gender = searchParams.get("gender") || genderProp || "";

  useEffect(() => {
    Promise.all([categoriesApi.list(), brandsApi.list()])
      .then(([catRes, brandRes]) => {
        setCategories(catRes.data || []);
        setBrands(brandRes.data || []);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const params = { page, limit: 12, sort };
        if (gender) params.gender = gender;
        if (categorySlug) params.category = categorySlug;
        if (brandId) params.brand = brandId;
        if (size) params.size = size;
        if (color) params.color = color;
        if (sale) params.sale = "true";
        if (rating) params.rating = rating;

        if (priceRange) {
          const range = PRICE_RANGES[Number(priceRange)];
          if (range) {
            if (range.min) params.minPrice = range.min;
            if (range.max) params.maxPrice = range.max;
          }
        }

        const res = await productsApi.list(params);
        setProducts(res.data || []);
        setTotal(res.pagination?.total || 0);
        setTotalPages(res.pagination?.totalPages || 1);
      } catch (err) {
        console.warn("Failed to load products", err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [page, sort, gender, categorySlug, brandId, size, color, sale, rating, priceRange]);

  const updateParams = (key, value) => {
    const params = new URLSearchParams(searchParams);
    if (value) {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    params.delete("page");
    setSearchParams(params);
  };

  const clearFilters = () => setSearchParams({});

  const hasFilters = categorySlug || brandId || size || color || sale || rating || priceRange || gender;

  return (
    <div className="container-lux py-10">
      {/* Header */}
      <div className="mb-8 flex flex-col gap-4 border-b border-noir-100 pb-6 dark:border-noir-800 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-3xl font-semibold">
            {gender === "MEN" ? "MEN's Collection" : gender === "WOMEN" ? "WOMEN's Collection" : "All Products"}
          </h1>
          <p className="mt-1 text-sm text-noir-500">{total} products found</p>
        </div>

        <div className="flex items-center gap-3">
          <select
            value={sort}
            onChange={(e) => updateParams("sort", e.target.value)}
            className="input-lux w-auto text-sm"
          >
            {SORTS.map((s) => (
              <option key={s.value} value={s.value}>{s.label}</option>
            ))}
          </select>

          <button onClick={() => setShowFilters(!showFilters)} className="btn-outline lg:hidden">
            <SlidersHorizontal size={16} />
            Filters
          </button>
        </div>
      </div>

      {/* Active filters */}
      {hasFilters && (
        <div className="mb-6 flex flex-wrap items-center gap-2">
          <span className="text-xs uppercase tracking-widest text-noir-400">Filters:</span>
          {gender && (
            <button onClick={() => updateParams("gender", "")} className="flex items-center gap-1 rounded-full bg-noir-100 px-3 py-1 text-xs dark:bg-noir-800">
              {gender === "MEN" ? "Men" : "Women"} <X size={12} />
            </button>
          )}
          {categorySlug && (
            <button onClick={() => updateParams("category", "")} className="flex items-center gap-1 rounded-full bg-noir-100 px-3 py-1 text-xs dark:bg-noir-800">
              {categorySlug} <X size={12} />
            </button>
          )}
          {sale && (
            <button onClick={() => updateParams("sale", "")} className="flex items-center gap-1 rounded-full bg-accent-100 px-3 py-1 text-xs">
              Sale <X size={12} />
            </button>
          )}
          <button onClick={clearFilters} className="text-xs uppercase tracking-widest text-accent-500 hover:underline">
            Clear all
          </button>
        </div>
      )}

      <div className="flex gap-8">
        {/* Sidebar filters */}
        <aside className={`${showFilters ? "block" : "hidden"} w-64 shrink-0 lg:block`}>
          <div className="mb-8">
            <h3 className="mb-3 text-xs font-semibold uppercase tracking-widest text-noir-500">Categories</h3>
            <div className="space-y-2">
              {categories
                .filter((c) => !gender || c.gender === gender || c.gender === "UNISEX")
                .map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => updateParams("category", cat.slug)}
                    className={`block w-full text-left text-sm transition-colors hover:text-accent-500 ${
                      categorySlug === cat.slug ? "font-semibold text-accent-500" : ""
                    }`}
                  >
                    {cat.name}
                    <span className="ml-2 text-xs text-noir-400">({cat._count?.products || 0})</span>
                  </button>
                ))}
            </div>
          </div>

          <div className="mb-8">
            <h3 className="mb-3 text-xs font-semibold uppercase tracking-widest text-noir-500">Brands</h3>
            <div className="space-y-2">
              {brands.map((b) => (
                <button
                  key={b.id}
                  onClick={() => updateParams("brand", b.id)}
                  className={`block w-full text-left text-sm transition-colors ${
                    brandId === b.id ? "font-semibold text-accent-500" : ""
                  }`}
                >
                  {b.name}
                </button>
              ))}
            </div>
          </div>

          <div className="mb-8">
            <h3 className="mb-3 text-xs font-semibold uppercase tracking-widest text-noir-500">Size</h3>
            <div className="flex flex-wrap gap-2">
              {["S", "M", "L", "XL", "XXL"].map((s) => (
                <button
                  key={s}
                  onClick={() => updateParams("size", size === s ? "" : s)}
                  className={`h-9 w-9 border text-xs transition-colors ${
                    size === s
                      ? "border-noir-950 bg-noir-950 text-white dark:border-white dark:bg-white dark:text-noir-950"
                      : "border-noir-200 hover:border-noir-950 dark:border-noir-700"
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div className="mb-8">
            <h3 className="mb-3 text-xs font-semibold uppercase tracking-widest text-noir-500">Color</h3>
            <div className="flex flex-wrap gap-2">
              {["Black", "White", "Beige", "Blue", "Red", "Brown", "Gray"].map((c) => (
                <button
                  key={c}
                  onClick={() => updateParams("color", color === c ? "" : c)}
                  className={`h-8 w-8 rounded-full border-2 transition-all ${
                    color === c ? "border-accent-400 ring-2 ring-accent-400" : "border-noir-200 dark:border-noir-700"
                  }`}
                  style={{ backgroundColor: c.toLowerCase() }}
                  title={c}
                />
              ))}
            </div>
          </div>

          <div className="mb-8">
            <h3 className="mb-3 text-xs font-semibold uppercase tracking-widest text-noir-500">Price</h3>
            <div className="space-y-2">
              {PRICE_RANGES.map((p, i) => (
                <button
                  key={i}
                  onClick={() => updateParams("price", priceRange === String(i) ? "" : String(i))}
                  className={`block w-full text-left text-sm transition-colors ${
                    priceRange === String(i) ? "font-semibold text-accent-500" : ""
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <h3 className="mb-3 text-xs font-semibold uppercase tracking-widest text-noir-500">Rating</h3>
            <div className="space-y-2">
              {[4, 3].map((r) => (
                <button
                  key={r}
                  onClick={() => updateParams("rating", rating === String(r) ? "" : String(r))}
                  className={`block w-full text-left text-sm transition-colors ${
                    rating === String(r) ? "font-semibold text-accent-500" : ""
                  }`}
                >
                  {r}★ & up
                </button>
              ))}
            </div>
          </div>
        </aside>

        {/* Products */}
        <div className="flex-1">
          {loading ? (
            <div className="grid grid-cols-2 gap-6 md:grid-cols-3">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="skeleton aspect-[3/4]" />
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="py-20 text-center">
              <p className="font-display text-2xl">No products found</p>
              <p className="mt-2 text-sm text-noir-500">Try adjusting your filters</p>
              <button onClick={clearFilters} className="btn-outline mt-6">
                Clear Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-4 md:grid-cols-3 md:gap-6">
              {products.map((p, i) => (
                <ProductCard key={p.id} product={p} index={i} />
              ))}
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="mt-12 flex items-center justify-center gap-2">
              <button
                onClick={() => setSearchParams({ ...Object.fromEntries(searchParams), page: Math.max(1, page - 1) })}
                disabled={page <= 1}
                className="rounded-full border border-noir-200 p-2 transition-colors hover:border-noir-950 disabled:opacity-40 dark:border-noir-700"
              >
                <ChevronLeft size={16} />
              </button>
              {[...Array(totalPages)].slice(0, 7).map((_, i) => (
                <button
                  key={i}
                  onClick={() => setSearchParams({ ...Object.fromEntries(searchParams), page: i + 1 })}
                  className={`h-10 w-10 rounded-full text-sm transition-all ${
                    page === i + 1
                      ? "bg-noir-950 text-white dark:bg-white dark:text-noir-950"
                      : "border border-noir-200 hover:border-noir-950 dark:border-noir-700"
                  }`}
                >
                  {i + 1}
                </button>
              ))}
              <button
                onClick={() => setSearchParams({ ...Object.fromEntries(searchParams), page: Math.min(totalPages, page + 1) })}
                disabled={page >= totalPages}
                className="rounded-full border border-noir-200 p-2 transition-colors hover:border-noir-950 disabled:opacity-40 dark:border-noir-700"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}