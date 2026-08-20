import { Router } from "express";
import prisma from "../lib/prisma.js";
import { protect, adminOnly } from "../middlewares/auth.js";
import { asyncHandler } from "../utils/helpers.js";

const router = Router();

// Get my notifications
router.get(
  "/",
  protect,
  asyncHandler(async (req, res) => {
    const { page = 1, limit = 20 } = req.query;

    const where = { userId: req.user.id };
    const [notifications, total, unreadCount] = await Promise.all([
      prisma.notification.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: (Number(page) - 1) * Number(limit),
        take: Number(limit),
      }),
      prisma.notification.count({ where }),
      prisma.notification.count({ where: { ...where, isRead: false } }),
    ]);

    res.json({
      success: true,
      data: notifications,
      unreadCount,
      pagination: { page: Number(page), limit: Number(limit), total },
    });
  })
);

// Mark as read
router.patch(
  "/:id/read",
  protect,
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    const notification = await prisma.notification.findUnique({ where: { id } });

    if (!notification || notification.userId !== req.user.id) {
      return res.status(404).json({ message: "Thông báo không tồn tại" });
    }

    await prisma.notification.update({
      where: { id },
      data: { isRead: true },
    });

    res.json({ success: true, message: "Đã đánh dấu đã đọc" });
  })
);

// Mark all as read
router.patch(
  "/read-all",
  protect,
  asyncHandler(async (req, res) => {
    await prisma.notification.updateMany({
      where: { userId: req.user.id, isRead: false },
      data: { isRead: true },
    });

    res.json({ success: true, message: "Đã đánh dấu tất cả là đã đọc" });
  })
);

// Delete notification
router.delete(
  "/:id",
  protect,
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    const notification = await prisma.notification.findUnique({ where: { id } });

    if (!notification || notification.userId !== req.user.id) {
      return res.status(404).json({ message: "Thông báo không tồn tại" });
    }

    await prisma.notification.delete({ where: { id } });
    res.json({ success: true, message: "Đã xóa thông báo" });
  })
);

// Admin: Get admin notifications
router.get(
  "/admin",
  protect,
  adminOnly,
  asyncHandler(async (req, res) => {
    const { page = 1, limit = 20 } = req.query;

    const where = { isAdmin: true };
    const [notifications, total, unreadCount] = await Promise.all([
      prisma.notification.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: (Number(page) - 1) * Number(limit),
        take: Number(limit),
      }),
      prisma.notification.count({ where }),
      prisma.notification.count({ where: { ...where, isRead: false } }),
    ]);

    res.json({
      success: true,
      data: notifications,
      unreadCount,
      pagination: { page: Number(page), limit: Number(limit), total },
    });
  })
);

export default router;