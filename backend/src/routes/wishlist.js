import { Router } from "express";
import prisma from "../lib/prisma.js";
import { protect } from "../middlewares/auth.js";
import { asyncHandler } from "../utils/helpers.js";

const router = Router();

// Get wishlist
router.get(
  "/",
  protect,
  asyncHandler(async (req, res) => {
    let wishlist = await prisma.wishlist.findUnique({
      where: { userId: req.user.id },
      include: {
        items: {
          include: {
            product: {
              include: { images: true, variants: true, brand: true },
            },
            variant: true,
          },
          orderBy: { createdAt: "desc" },
        },
      },
    });

    if (!wishlist) {
      wishlist = await prisma.wishlist.create({
        data: { userId: req.user.id },
        include: { items: true },
      });
    }

    res.json({ success: true, data: wishlist });
  })
);

// Add to wishlist
router.post(
  "/add",
  protect,
  asyncHandler(async (req, res) => {
    const { productId, variantId } = req.body;

    if (!productId) {
      return res.status(400).json({ message: "Thiếu productId" });
    }

    const product = await prisma.product.findUnique({ where: { id: productId } });
    if (!product) {
      return res.status(404).json({ message: "Sản phẩm không tồn tại" });
    }

    let wishlist = await prisma.wishlist.findUnique({ where: { userId: req.user.id } });
    if (!wishlist) {
      wishlist = await prisma.wishlist.create({ data: { userId: req.user.id } });
    }

    // Check if already exists
    const existing = await prisma.wishlistItem.findFirst({
      where: { wishlistId: wishlist.id, productId },
    });

    if (existing) {
      return res.json({ success: true, message: "Sản phẩm đã có trong danh sách yêu thích" });
    }

    await prisma.wishlistItem.create({
      data: { wishlistId: wishlist.id, productId, variantId },
    });

    res.status(201).json({ success: true, message: "Đã thêm vào danh sách yêu thích" });
  })
);

// Remove from wishlist
router.delete(
  "/item/:itemId",
  protect,
  asyncHandler(async (req, res) => {
    const { itemId } = req.params;
    const item = await prisma.wishlistItem.findUnique({ where: { id: itemId } });

    if (!item) {
      return res.status(404).json({ message: "Sản phẩm không có trong danh sách yêu thích" });
    }

    await prisma.wishlistItem.delete({ where: { id: itemId } });
    res.json({ success: true, message: "Đã xóa khỏi danh sách yêu thích" });
  })
);

// Remove by productId
router.delete(
  "/product/:productId",
  protect,
  asyncHandler(async (req, res) => {
    const { productId } = req.params;
    const wishlist = await prisma.wishlist.findUnique({ where: { userId: req.user.id } });

    if (wishlist) {
      await prisma.wishlistItem.deleteMany({
        where: { wishlistId: wishlist.id, productId },
      });
    }

    res.json({ success: true, message: "Đã xóa khỏi danh sách yêu thích" });
  })
);

// Move wishlist item to cart
router.post(
  "/move-to-cart/:itemId",
  protect,
  asyncHandler(async (req, res) => {
    const { itemId } = req.params;
    const item = await prisma.wishlistItem.findUnique({
      where: { id: itemId },
      include: { product: true, variant: true },
    });

    if (!item) {
      return res.status(404).json({ message: "Sản phẩm không có trong danh sách yêu thích" });
    }

    let cart = await prisma.cart.findUnique({ where: { userId: req.user.id } });
    if (!cart) {
      cart = await prisma.cart.create({ data: { userId: req.user.id } });
    }

    // Check if already in cart
    const existing = await prisma.cartItem.findFirst({
      where: { cartId: cart.id, productId: item.productId, variantId: item.variantId || null },
    });

    if (existing) {
      await prisma.cartItem.update({
        where: { id: existing.id },
        data: { quantity: existing.quantity + 1 },
      });
    } else {
      await prisma.cartItem.create({
        data: {
          cartId: cart.id,
          productId: item.productId,
          variantId: item.variantId,
          quantity: 1,
        },
      });
    }

    // Remove from wishlist
    await prisma.wishlistItem.delete({ where: { id: itemId } });

    res.json({ success: true, message: "Đã chuyển sản phẩm sang giỏ hàng" });
  })
);

// Clear wishlist
router.delete(
  "/clear",
  protect,
  asyncHandler(async (req, res) => {
    const wishlist = await prisma.wishlist.findUnique({ where: { userId: req.user.id } });
    if (wishlist) {
      await prisma.wishlistItem.deleteMany({ where: { wishlistId: wishlist.id } });
    }
    res.json({ success: true, message: "Đã xóa toàn bộ danh sách yêu thích" });
  })
);

export default router;