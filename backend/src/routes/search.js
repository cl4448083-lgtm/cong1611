import { Router } from "express";
import prisma from "../lib/prisma.js";
import { asyncHandler } from "../utils/helpers.js";

const router = Router();

// Full-text search with auto-complete and popular searches
router.get(
  "/",
  asyncHandler(async (req, res) => {
    const { q, limit = 20 } = req.query;

    if (!q || q.length < 2) {
      return res.json({ success: true, data: [], popular: ["Áo thun đen", "Hoodie", "Áo sơ mi trắng", "Quần jean", "Đầm maxi"] });
    }

    const where = {
      isPublished: true,
      isHidden: false,
      OR: [
        { name: { contains: q, mode: "insensitive" } },
        { description: { contains: q, mode: "insensitive" } },
        { shortDescription: { contains: q, mode: "insensitive" } },
        { material: { contains: q, mode: "insensitive" } },
        { brand: { name: { contains: q, mode: "insensitive" } } },
        { category: { name: { contains: q, mode: "insensitive" } } },
        { tags: { contains: q.toLowerCase() } },
      ],
    };

    const [products, categories, brands, total] = await Promise.all([
      prisma.product.findMany({
        where,
        include: {
          images: { orderBy: { isPrimary: "desc" }, take: 1 },
          brand: true,
          category: true,
        },
        take: Number(limit),
      }),
      prisma.category.findMany({
        where: { name: { contains: q, mode: "insensitive" }, isActive: true },
        take: 5,
      }),
      prisma.brand.findMany({
        where: { name: { contains: q, mode: "insensitive" }, isActive: true },
        take: 5,
      }),
      prisma.product.count({ where }),
    ]);

    // History: save in query param (optional client-side)
    res.json({
      success: true,
      data: {
        products,
        categories,
        brands,
        total,
      },
    });
  })
);

// Auto-complete suggestions
router.get(
  "/suggest",
  asyncHandler(async (req, res) => {
    const { q } = req.query;
    if (!q || q.length < 1) return res.json({ success: true, data: [] });

    const products = await prisma.product.findMany({
      where: {
        isPublished: true,
        isHidden: false,
        OR: [{ name: { contains: q, mode: "insensitive" } }],
      },
      select: {
        id: true,
        name: true,
        slug: true,
        price: true,
        salePrice: true,
        images: { take: 1, orderBy: { isPrimary: "desc" } },
      },
      take: 6,
    });

    res.json({ success: true, data: products });
  })
);

export default router;