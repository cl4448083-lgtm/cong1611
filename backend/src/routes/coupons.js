import { Router } from "express";
import prisma from "../lib/prisma.js";
import { protect, adminOnly } from "../middlewares/auth.js";
import { asyncHandler } from "../utils/helpers.js";

const router = Router();

// Public: verify coupon
router.post(
  "/verify",
  asyncHandler(async (req, res) => {
    const { code, subtotal } = req.body;
    if (!code) return res.status(400).json({ message: "Thiếu mã giảm giá" });

    const coupon = await prisma.coupon.findUnique({
      where: { code: code.toUpperCase().trim() },
    });

    if (!coupon || !coupon.isActive) {
      return res.status(404).json({ message: "Mã giảm giá không tồn tại" });
    }

    const now = new Date();
    if (now < coupon.startDate || now > coupon.endDate) {
      return res.status(400).json({ message: "Mã giảm giá đã hết hạn" });
    }

    if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) {
      return res.status(400).json({ message: "Mã giảm giá đã hết lượt sử dụng" });
    }

    if (subtotal && subtotal < coupon.minOrder) {
      return res.status(400).json({
        message: `Đơn tối thiểu ${coupon.minOrder.toLocaleString("vi-VN")}đ để sử dụng mã này`,
      });
    }

    let discount = 0;
    if (coupon.type === "PERCENT") {
      discount = (subtotal * coupon.value) / 100;
      if (coupon.maxDiscount && discount > coupon.maxDiscount) discount = coupon.maxDiscount;
    } else {
      discount = coupon.value;
    }
    discount = Math.min(discount, subtotal || Infinity);

    res.json({
      success: true,
      data: { ...coupon, calculatedDiscount: discount },
    });
  })
);

// Public: list active coupons
router.get(
  "/active",
  asyncHandler(async (req, res) => {
    const now = new Date();
    const coupons = await prisma.coupon.findMany({
      where: {
        isActive: true,
        startDate: { lte: now },
        endDate: { gte: now },
      },
      orderBy: { createdAt: "desc" },
      take: 10,
    });

    res.json({ success: true, data: coupons });
  })
);

// Admin: List all coupons
router.get(
  "/",
  protect,
  adminOnly,
  asyncHandler(async (req, res) => {
    const coupons = await prisma.coupon.findMany({
      orderBy: { createdAt: "desc" },
    });
    res.json({ success: true, data: coupons });
  })
);

// Admin: Create coupon
router.post(
  "/",
  protect,
  adminOnly,
  asyncHandler(async (req, res) => {
    const {
      code,
      description,
      type,
      value,
      minOrder,
      maxDiscount,
      startDate,
      endDate,
      usageLimit,
      perUserLimit,
      isActive,
    } = req.body;

    const coupon = await prisma.coupon.create({
      data: {
        code: code.toUpperCase().trim(),
        description,
        type: type || "PERCENT",
        value: Number(value),
        minOrder: Number(minOrder) || 0,
        maxDiscount: maxDiscount ? Number(maxDiscount) : null,
        startDate: new Date(startDate || Date.now()),
        endDate: new Date(endDate || Date.now() + 30 * 24 * 60 * 60 * 1000),
        usageLimit: usageLimit ? Number(usageLimit) : null,
        perUserLimit: Number(perUserLimit) || 1,
        isActive: isActive ?? true,
      },
    });

    res.status(201).json({ success: true, data: coupon });
  })
);

// Admin: Update coupon
router.put(
  "/:id",
  protect,
  adminOnly,
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    const {
      code,
      description,
      type,
      value,
      minOrder,
      maxDiscount,
      startDate,
      endDate,
      usageLimit,
      perUserLimit,
      isActive,
    } = req.body;

    const data = {};
    if (code) data.code = code.toUpperCase().trim();
    if (description !== undefined) data.description = description;
    if (type) data.type = type;
    if (value !== undefined) data.value = Number(value);
    if (minOrder !== undefined) data.minOrder = Number(minOrder);
    if (maxDiscount !== undefined) data.maxDiscount = maxDiscount ? Number(maxDiscount) : null;
    if (startDate) data.startDate = new Date(startDate);
    if (endDate) data.endDate = new Date(endDate);
    if (usageLimit !== undefined) data.usageLimit = usageLimit ? Number(usageLimit) : null;
    if (perUserLimit !== undefined) data.perUserLimit = Number(perUserLimit);
    if (isActive !== undefined) data.isActive = isActive;

    const coupon = await prisma.coupon.update({ where: { id }, data });
    res.json({ success: true, data: coupon });
  })
);

// Admin: Delete coupon
router.delete(
  "/:id",
  protect,
  adminOnly,
  asyncHandler(async (req, res) => {
    await prisma.coupon.delete({ where: { id: req.params.id } });
    res.json({ success: true, message: "Mã giảm giá đã được xóa" });
  })
);

export default router;