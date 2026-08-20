import { nanoid } from "nanoid";

export const generateOrderNumber = () => {
  const now = new Date();
  const y = now.getFullYear().toString().slice(-2);
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  const rand = nanoid(6).toUpperCase();
  return `MN-${y}${m}${d}-${rand}`;
};

export const generateSKU = (prefix = "MN") => {
  return `${prefix}-${nanoid(8).toUpperCase()}`;
};

export const slugify = (text) => {
  return text
    .toString()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
};

export const formatCurrency = (amount) => {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0,
  }).format(amount);
};

export const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

export const paginate = (page = 1, pageSize = 20) => {
  const p = Math.max(1, parseInt(page) || 1);
  const ps = Math.min(100, Math.max(1, parseInt(pageSize) || 20));
  return { page: p, pageSize: ps, skip: (p - 1) * ps, take: ps };
};

export function getProductCard(product) {
  if (!product) return null;
  const images = (product.images || []).sort((a, b) => a.sortOrder - b.sortOrder);
  const variants = product.variants || [];
  const totalStock = variants.reduce((sum, v) => sum + v.stock, 0);
  const price = product.salePrice ?? product.price;
  const originalPrice = product.price;
  const discountPercent = product.salePrice ? Math.round((1 - product.salePrice / product.price) * 100) : 0;

  return {
    id: product.id,
    name: product.name,
    slug: product.slug,
    brand: product.brand?.name || null,
    price: price,
    originalPrice: originalPrice,
    discountPercent,
    rating: product.rating || 0,
    ratingCount: product.ratingCount || 0,
    soldCount: product.soldCount || 0,
    isNew: product.isNew,
    isBestSeller: product.isBestSeller,
    isActive: product.isActive,
    totalStock,
    lowStock: totalStock > 0 && totalStock <= 3,
    soldOut: totalStock <= 0,
    image: images.find((i) => i.isPrimary)?.url || images[0]?.url || null,
    hoverImage: images.find((i) => !i.isPrimary && !i.isVideo)?.url || images[0]?.url || null,
    images: images.filter((i) => !i.isVideo).map((i) => i.url),
    colors: [...new Set(variants.map((v) => ({ name: v.color, code: v.colorCode })))].slice(0, 4),
    sizes: [...new Set(variants.map((v) => v.size))],
    slugUrl: `/product/${product.slug}`,
  };
}