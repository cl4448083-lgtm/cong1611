import { Router } from "express";
import prisma from "../lib/prisma.js";
import { protect, adminOnly } from "../middlewares/auth.js";
import { asyncHandler, slugify } from "../utils/helpers.js";

const router = Router();

// Public: list all categories
router.get(
  "/",
  asyncHandler(async (req, res) => {
    const { gender } = req.query;
    const where = { isActive: true };
    if (gender) where.gender = gender.toUpperCase();

    const categories = await prisma.category.findMany({
      where,
      include: {
        _count: { select: { products: true } },
        children: { include: { _count: { select: { products: true } } } },
      },
      orderBy: { name: "asc" },
    });

    res.json({ success: true, data: categories });
  })
);

// Get single category with products
router.get(
  "/:id",
  asyncHandler(async (req, res) => {
    const category = await prisma.category.findUnique({
      where: { id: req.params.id },
      include: {
        products: {
          where: { isPublished: true, isHidden: false },
          include: { images: true, variants: true, brand: true },
          take: 12,
        },
        children: true,
      },
    });

    if (!category) return res.status(404).json({ message: "Danh mục không tồn tại" });
    res.json({ success: true, data: category });
  })
);

// Admin: Create category
router.post(
  "/",
  protect,
  adminOnly,
  asyncHandler(async (req, res) => {
    const { name, gender, image, description, parentId } = req.body;
    const baseSlug = slugify(name);
    let slug = baseSlug;
    let counter = 1;
    while (await prisma.category.findUnique({ where: { slug } })) {
      slug = `${baseSlug}-${counter}`;
      counter++;
    }

    const category = await prisma.category.create({
      data: { name, slug, gender: gender || "UNISEX", image, description, parentId },
    });

    res.status(201).json({ success: true, data: category });
  })
);

// Admin: Update category
router.put(
  "/:id",
  protect,
  adminOnly,
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { name, gender, image, description, parentId, isActive } = req.body;

    const data = {};
    if (name) {
      data.name = name;
      data.slug = slugify(name);
    }
    if (gender !== undefined) data.gender = gender;
    if (image !== undefined) data.image = image;
    if (description !== undefined) data.description = description;
    if (parentId !== undefined) data.parentId = parentId;
    if (isActive !== undefined) data.isActive = isActive;

    const category = await prisma.category.update({ where: { id }, data });
    res.json({ success: true, data: category });
  })
);

// Admin: Delete category
router.delete(
  "/:id",
  protect,
  adminOnly,
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    const products = await prisma.product.count({ where: { categoryId: id } });
    if (products > 0) {
      return res.status(400).json({ message: `Không thể xóa danh mục có ${products} sản phẩm. Hãy chuyển sản phẩm sang danh mục khác trước.` });
    }
    await prisma.category.delete({ where: { id } });
    res.json({ success: true, message: "Danh mục đã được xóa" });
  })
);

export default router;