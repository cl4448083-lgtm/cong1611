import { Router } from "express";
import prisma from "../lib/prisma.js";
import { protect } from "../middlewares/auth.js";
import { asyncHandler } from "../utils/helpers.js";

const router = Router();

// Get user profile with addresses, orders, wishlist
router.get(
  "/profile",
  protect,
  asyncHandler(async (req, res) => {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      include: {
        addresses: true,
        _count: { select: { orders: true, reviews: true } },
      },
    });

    const { password, resetToken, resetTokenExp, ...safeUser } = user;
    res.json({ success: true, data: safeUser });
  })
);

// Update profile
router.put(
  "/profile",
  protect,
  asyncHandler(async (req, res) => {
    const { name, phone, avatar, bio } = req.body;

    const user = await prisma.user.update({
      where: { id: req.user.id },
      data: {
        name: name || undefined,
        phone: phone || undefined,
        avatar: avatar || undefined,
        bio: bio || undefined,
      },
    });

    const { password, resetToken, resetTokenExp, ...safeUser } = user;
    res.json({ success: true, data: safeUser, message: "Hồ sơ đã được cập nhật" });
  })
);

// Addresses
router.get(
  "/addresses",
  protect,
  asyncHandler(async (req, res) => {
    const addresses = await prisma.address.findMany({
      where: { userId: req.user.id },
      orderBy: { isDefault: "desc" },
    });
    res.json({ success: true, data: addresses });
  })
);

router.post(
  "/addresses",
  protect,
  asyncHandler(async (req, res) => {
    const { fullName, phone, address, province, district, ward, isDefault } = req.body;

    if (!fullName || !phone || !address) {
      return res.status(400).json({ message: "Vui lòng nhập đầy đủ thông tin địa chỉ" });
    }

    // If setting as default, unset others
    if (isDefault) {
      await prisma.address.updateMany({
        where: { userId: req.user.id },
        data: { isDefault: false },
      });
    }

    const addr = await prisma.address.create({
      data: {
        userId: req.user.id,
        fullName,
        phone,
        address,
        province,
        district,
        ward,
        isDefault: isDefault || false,
      },
    });

    res.status(201).json({ success: true, data: addr });
  })
);

router.put(
  "/addresses/:id",
  protect,
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { fullName, phone, address, province, district, ward, isDefault } = req.body;

    const existing = await prisma.address.findUnique({ where: { id } });
    if (!existing || existing.userId !== req.user.id) {
      return res.status(404).json({ message: "Địa chỉ không tồn tại" });
    }

    if (isDefault) {
      await prisma.address.updateMany({
        where: { userId: req.user.id },
        data: { isDefault: false },
      });
    }

    const addr = await prisma.address.update({
      where: { id },
      data: {
        fullName: fullName || undefined,
        phone: phone || undefined,
        address: address || undefined,
        province: province || undefined,
        district: district || undefined,
        ward: ward || undefined,
        isDefault: isDefault !== undefined ? isDefault : undefined,
      },
    });

    res.json({ success: true, data: addr });
  })
);

router.delete(
  "/addresses/:id",
  protect,
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    const existing = await prisma.address.findUnique({ where: { id } });
    if (!existing || existing.userId !== req.user.id) {
      return res.status(404).json({ message: "Địa chỉ không tồn tại" });
    }

    await prisma.address.delete({ where: { id } });
    res.json({ success: true, message: "Đã xóa địa chỉ" });
  })
);

// Recently viewed
router.get(
  "/recently-viewed",
  protect,
  asyncHandler(async (req, res) => {
    const items = await prisma.recentlyViewed.findMany({
      where: { userId: req.user.id },
      include: {
        product: {
          include: { images: true, variants: true, brand: true },
        },
      },
      orderBy: { viewedAt: "desc" },
      take: 12,
    });

    res.json({ success: true, data: items });
  })
);

// Add recently viewed
router.post(
  "/recently-viewed",
  protect,
  asyncHandler(async (req, res) => {
    const { productId } = req.body;
    if (!productId) return res.status(400).json({ message: "Thiếu productId" });

    const product = await prisma.product.findUnique({ where: { id: productId } });
    if (!product) return res.status(404).json({ message: "Sản phẩm không tồn tại" });

    await prisma.recentlyViewed.upsert({
      where: { userId_productId: { userId: req.user.id, productId } },
      update: { viewedAt: new Date() },
      create: { userId: req.user.id, productId },
    });

    res.json({ success: true, message: "Đã lưu lịch sử xem" });
  })
);

// Clear recently viewed
router.delete(
  "/recently-viewed",
  protect,
  asyncHandler(async (req, res) => {
    await prisma.recentlyViewed.deleteMany({ where: { userId: req.user.id } });
    res.json({ success: true, message: "Đã xóa lịch sử xem" });
  })
);

export default router;