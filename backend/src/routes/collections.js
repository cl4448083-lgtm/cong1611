import { Router } from "express";
import prisma from "../lib/prisma.js";
import { protect, adminOnly } from "../middlewares/auth.js";
import { asyncHandler, slugify } from "../utils/helpers.js";

const router = Router();

// Public: List collections
router.get(
  "/",
  asyncHandler(async (req, res) => {
    const collections = await prisma.collection.findMany({
      where: { isActive: true },
      include: { _count: { select: { products: true } } },
      orderBy: { createdAt: "desc" },
    });
    res.json({ success: true, data: collections });
  })
);

// Public: Get collection with products
router.get(
  "/:slug",
  asyncHandler(async (req, res) => {
    const collection = await prisma.collection.findUnique({
      where: { slug: req.params.slug },
      include: {
        products: {
          where: { isPublished: true, isHidden: false },
          include: { images: true, variants: true, brand: true },
        },
      },
    });

    if (!collection) return res.status(404).json({ message: "Bộ sưu tập không tồn tại" });
    res.json({ success: true, data: collection });
  })
);

// Admin: Create collection
router.post(
  "/",
  protect,
  adminOnly,
  asyncHandler(async (req, res) => {
    const { name, description, bannerImage, videoUrl, productIds = [] } = req.body;
    const slug = slugify(name);

    const collection = await prisma.collection.create({
      data: {
        name,
        slug,
        description,
        bannerImage,
        videoUrl,
        products: {
          create: productIds.map((id, i) => ({ productId: id, sortOrder: i })),
        },
      },
      include: { _count: { select: { products: true } } },
    });

    res.status(201).json({ success: true, data: collection });
  })
);

// Admin: Update collection
router.put(
  "/:id",
  protect,
  adminOnly,
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { name, description, bannerImage, videoUrl, isActive, productIds } = req.body;

    const data = {};
    if (name) {
      data.name = name;
      data.slug = slugify(name);
    }
    if (description !== undefined) data.description = description;
    if (bannerImage !== undefined) data.bannerImage = bannerImage;
    if (videoUrl !== undefined) data.videoUrl = videoUrl;
    if (isActive !== undefined) data.isActive = isActive;

    // Replace products if provided
    if (productIds) {
      await prisma.collectionProduct.deleteMany({ where: { collectionId: id } });
      data.products = {
        create: productIds.map((pid, i) => ({ productId: pid, sortOrder: i })),
      };
    }

    const collection = await prisma.collection.update({
      where: { id },
      data,
      include: { products: { include: { product: { include: { images: true } } } } },
    });

    res.json({ success: true, data: collection });
  })
);

// Admin: Delete collection
router.delete(
  "/:id",
  protect,
  adminOnly,
  asyncHandler(async (req, res) => {
    await prisma.collection.delete({ where: { id: req.params.id } });
    res.json({ success: true, message: "Bộ sưu tập đã được xóa" });
  })
);

export default router;