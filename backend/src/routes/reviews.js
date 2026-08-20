import { Router } from "express";
import prisma from "../lib/prisma.js";
import { protect, adminOnly } from "../middlewares/auth.js";
import { asyncHandler } from "../utils/helpers.js";

const router = Router();

// Public: Get reviews for a product
router.get(
  "/product/:productId",
  asyncHandler(async (req, res) => {
    const { productId } = req.params;
    const { page = 1, limit = 10 } = req.query;

    const reviews = await prisma.review.findMany({
      where: { productId, isActive: true },
      include: {
        user: { select: { id: true, name: true, avatar: true } },
      },
      orderBy: { createdAt: "desc" },
      skip: (Number(page) - 1) * Number(limit),
      take: Number(limit),
    });

    const total = await prisma.review.count({ where: { productId, isActive: true } });

    // Aggregate ratings
    const ratingAgg = await prisma.review.aggregate({
      where: { productId, isActive: true },
      _avg: { rating: true },
      _count: true,
    });

    // Rating distribution
    const distribution = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    const allRatings = await prisma.review.findMany({
      where: { productId, isActive: true },
      select: { rating: true },
    });
    allRatings.forEach((r) => {
      distribution[r.rating] = (distribution[r.rating] || 0) + 1;
    });

    res.json({
      success: true,
      data: reviews,
      pagination: { page: Number(page), limit: Number(limit), total },
      summary: {
        average: ratingAgg._avg.rating || 0,
        total: ratingAgg._count,
        distribution,
      },
    });
  })
);

// User: Create review (must have purchased product)
router.post(
  "/",
  protect,
  asyncHandler(async (req, res) => {
    const { productId, rating, title, comment, images = [] } = req.body;

    if (!productId || !rating || !comment) {
      return res.status(400).json({ message: "Vui lòng nhập đầy đủ đánh giá" });
    }

    if (rating < 1 || rating > 5) {
      return res.status(400).json({ message: "Đánh giá phải từ 1-5 sao" });
    }

    // Check if product exists
    const product = await prisma.product.findUnique({ where: { id: productId } });
    if (!product) {
      return res.status(404).json({ message: "Sản phẩm không tồn tại" });
    }

    // Check if user already reviewed
    const existing = await prisma.review.findUnique({
      where: { userId_productId: { userId: req.user.id, productId } },
    });
    if (existing) {
      return res.status(400).json({ message: "Bạn đã đánh giá sản phẩm này rồi" });
    }

    // Check if user has purchased this product
    const order = await prisma.order.findFirst({
      where: {
        userId: req.user.id,
        status: { in: ["DELIVERED", "SHIPPING"] },
        items: { some: { productId } },
      },
    });

    const review = await prisma.review.create({
      data: {
        userId: req.user.id,
        productId,
        orderId: order?.id || null,
        rating,
        title,
        comment,
        images: JSON.stringify(images),
        isVerified: !!order,
      },
      include: { user: { select: { name: true, avatar: true } } },
    });

    // Update product rating
    await updateProductRating(productId);

    res.status(201).json({ success: true, data: review, message: "Cảm ơn bạn đã đánh giá!" });
  })
);

// User: Update own review
router.put(
  "/:id",
  protect,
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { rating, title, comment, images } = req.body;

    const review = await prisma.review.findUnique({ where: { id } });
    if (!review) return res.status(404).json({ message: "Đánh giá không tồn tại" });

    if (review.userId !== req.user.id) {
      return res.status(403).json({ message: "Bạn không có quyền sửa đánh giá này" });
    }

    const data = {};
    if (rating) data.rating = Number(rating);
    if (title !== undefined) data.title = title;
    if (comment !== undefined) data.comment = comment;
    if (images !== undefined) data.images = JSON.stringify(images);

    const updated = await prisma.review.update({
      where: { id },
      data,
      include: { user: { select: { name: true, avatar: true } } },
    });

    await updateProductRating(review.productId);

    res.json({ success: true, data: updated, message: "Đánh giá đã được cập nhật" });
  })
);

// User: Delete own review
router.delete(
  "/:id",
  protect,
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    const review = await prisma.review.findUnique({ where: { id } });
    if (!review) return res.status(404).json({ message: "Đánh giá không tồn tại" });

    if (review.userId !== req.user.id && req.user.role !== "ADMIN") {
      return res.status(403).json({ message: "Bạn không có quyền xóa đánh giá này" });
    }

    await prisma.review.delete({ where: { id } });
    await updateProductRating(review.productId);

    res.json({ success: true, message: "Đánh giá đã được xóa" });
  })
);

// Admin: Toggle review visibility
router.patch(
  "/:id/toggle",
  protect,
  adminOnly,
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    const review = await prisma.review.findUnique({ where: { id } });
    if (!review) return res.status(404).json({ message: "Đánh giá không tồn tại" });

    const updated = await prisma.review.update({
      where: { id },
      data: { isActive: !review.isActive },
    });

    res.json({
      success: true,
      data: updated,
      message: updated.isActive ? "Đã hiển thị đánh giá" : "Đã ẩn đánh giá",
    });
  })
);

async function updateProductRating(productId) {
  const agg = await prisma.review.aggregate({
    where: { productId, isActive: true },
    _avg: { rating: true },
    _count: true,
  });

  await prisma.product.update({
    where: { id: productId },
    data: {
      rating: agg._avg.rating || 0,
      ratingCount: agg._count,
    },
  });
}

export default router;