import { Router } from "express";
import prisma from "../lib/prisma.js";
import { protect, adminOnly } from "../middlewares/auth.js";
import { asyncHandler } from "../utils/helpers.js";

const router = Router();

// Public: Subscribe to newsletter
router.post(
  "/subscribe",
  asyncHandler(async (req, res) => {
    const { email } = req.body;

    if (!email || !email.includes("@")) {
      return res.status(400).json({ message: "Email không hợp lệ" });
    }

    const normalized = email.toLowerCase().trim();
    const existing = await prisma.newsletter.findUnique({ where: { email: normalized } });

    if (existing) {
      return res.json({ success: true, message: "Email đã đăng ký nhận tin" });
    }

    await prisma.newsletter.create({ data: { email: normalized } });

    res.status(201).json({
      success: true,
      message: "Đăng ký nhận tin thành công. Cảm ơn bạn!",
    });
  })
);

// Admin: List subscribers
router.get(
  "/subscribers",
  protect,
  adminOnly,
  asyncHandler(async (req, res) => {
    const { page = 1, limit = 50 } = req.query;
    const subscribers = await prisma.newsletter.findMany({
      orderBy: { createdAt: "desc" },
      skip: (Number(page) - 1) * Number(limit),
      take: Number(limit),
    });
    const total = await prisma.newsletter.count();

    res.json({
      success: true,
      data: subscribers,
      pagination: { page: Number(page), limit: Number(limit), total },
    });
  })
);

// Admin: Delete subscriber
router.delete(
  "/:id",
  protect,
  adminOnly,
  asyncHandler(async (req, res) => {
    await prisma.newsletter.delete({ where: { id: req.params.id } });
    res.json({ success: true, message: "Đã xóa email đăng ký" });
  })
);

export default router;