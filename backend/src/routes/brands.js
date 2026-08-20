import { Router } from "express";
import prisma from "../lib/prisma.js";
import { protect, adminOnly } from "../middlewares/auth.js";
import { asyncHandler, slugify } from "../utils/helpers.js";

const router = Router();

// Public: List brands
router.get(
  "/",
  asyncHandler(async (req, res) => {
    const brands = await prisma.brand.findMany({
      where: { isActive: true },
      include: { _count: { select: { products: true } } },
      orderBy: { name: "asc" },
    });
    res.json({ success: true, data: brands });
  })
);

// Get brand by id
router.get(
  "/:id",
  asyncHandler(async (req, res) => {
    const brand = await prisma.brand.findUnique({
      where: { id: req.params.id },
      include: {
        products: {
          where: { isPublished: true, isHidden: false },
          include: { images: true, variants: true },
        },
      },
    });
    if (!brand) return res.status(404).json({ message: "Thương hiệu không tồn tại" });
    res.json({ success: true, data: brand });
  })
);

// Admin: Create brand
router.post(
  "/",
  protect,
  adminOnly,
  asyncHandler(async (req, res) => {
    const { name, description, logo } = req.body;
    const slug = slugify(name);
    const brand = await prisma.brand.create({
      data: { name, slug, description, logo },
    });
    res.status(201).json({ success: true, data: brand });
  })
);

// Admin: Update brand
router.put(
  "/:id",
  protect,
  adminOnly,
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { name, description, logo, isActive } = req.body;

    const data = {};
    if (name) {
      data.name = name;
      data.slug = slugify(name);
    }
    if (description !== undefined) data.description = description;
    if (logo !== undefined) data.logo = logo;
    if (isActive !== undefined) data.isActive = isActive;

    const brand = await prisma.brand.update({ where: { id }, data });
    res.json({ success: true, data: brand });
  })
);

// Admin: Delete brand
router.delete(
  "/:id",
  protect,
  adminOnly,
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    const products = await prisma.product.count({ where: { brandId: id } });
    if (products > 0) {
      return res.status(400).json({ message: `Không thể xóa thương hiệu có ${products} sản phẩm` });
    }
    await prisma.brand.delete({ where: { id } });
    res.json({ success: true, message: "Thương hiệu đã được xóa" });
  })
);

export default router;