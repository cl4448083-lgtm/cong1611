import { Router } from "express";
import prisma from "../lib/prisma.js";
import { protect } from "../middlewares/auth.js";
import { asyncHandler } from "../utils/helpers.js";

const router = Router();

// Helper to get or create cart with full data
const getCart = async (userId) => {
  let cart = await prisma.cart.findUnique({
    where: { userId },
    include: {
      items: {
        include: {
          product: { include: { images: true, variants: true, brand: true } },
          variant: true,
        },
      },
    },
  });

  if (!cart) {
    cart = await prisma.cart.create({
      data: { userId },
      include: {
        items: {
          include: {
            product: { include: { images: true, variants: true, brand: true } },
            variant: true,
          },
        },
      },
    });
  }

  return cart;
};

// Calculate cart totals
const calcTotals = (items) => {
  let subtotal = 0;
  let originalSubtotal = 0;
  let itemCount = 0;

  for (const item of items) {
    const price = item.variant?.salePrice ?? item.variant?.price ?? item.product?.salePrice ?? item.product?.price ?? 0;
    const original = item.variant?.price ?? item.product?.price ?? 0;
    subtotal += price * item.quantity;
    originalSubtotal += original * item.quantity;
    itemCount += item.quantity;
  }

  return { subtotal, originalSubtotal, itemCount };
};

// Build response cart shape
const buildCartResponse = async (userId) => {
  const cartData = await getCart(userId);
  const activeItems = cartData.items.filter((i) => !i.saved);
  const savedItems = cartData.items.filter((i) => i.saved);
  const totals = calcTotals(activeItems);

  const discount = cartData.couponCode ? cartData.discount : 0;

  return {
    id: cartData.id,
    userId: cartData.userId,
    couponCode: cartData.couponCode,
    discount,
    items: activeItems,
    savedItems,
    ...totals,
  };
};

// Get cart
router.get(
  "/",
  protect,
  asyncHandler(async (req, res) => {
    const data = await buildCartResponse(req.user.id);
    res.json({ success: true, data });
  })
);

// Add to cart
router.post(
  "/add",
  protect,
  asyncHandler(async (req, res) => {
    const { productId, variantId, quantity = 1 } = req.body;

    if (!productId) {
      return res.status(400).json({ message: "Thiếu productId" });
    }

    const product = await prisma.product.findUnique({
      where: { id: productId },
      include: { variants: true },
    });

    if (!product || !product.isPublished || product.isHidden) {
      return res.status(404).json({ message: "Sản phẩm không tồn tại" });
    }

    let variant = null;
    if (variantId) {
      variant = product.variants.find((v) => v.id === variantId);
      if (!variant || !variant.isActive) {
        return res.status(404).json({ message: "Biến thể sản phẩm không tồn tại" });
      }
    }

    // Auto-pick first available variant if none specified
    if (!variant && product.variants.length > 0) {
      variant = product.variants.find((v) => v.isActive && v.stock > 0) || null;
      if (!variant) {
        return res.status(400).json({ message: "Sản phẩm này đã hết hàng" });
      }
    }

    if (variant && variant.stock < quantity) {
      return res.status(400).json({ message: `Số lượng không đủ. Còn ${variant.stock} sản phẩm` });
    }

    let cart = await prisma.cart.findUnique({ where: { userId: req.user.id } });
    if (!cart) {
      cart = await prisma.cart.create({ data: { userId: req.user.id } });
    }

    const existing = await prisma.cartItem.findFirst({
      where: {
        cartId: cart.id,
        productId,
        variantId: variant?.id || null,
        saved: false,
      },
    });

    let cartItem;
    if (existing) {
      const newQty = existing.quantity + quantity;
      if (variant && newQty > variant.stock) {
        return res.status(400).json({ message: `Số lượng chỉ đủ ${variant.stock} sản phẩm` });
      }
      cartItem = await prisma.cartItem.update({
        where: { id: existing.id },
        data: { quantity: newQty },
        include: { product: { include: { images: true } }, variant: true },
      });
    } else {
      cartItem = await prisma.cartItem.create({
        data: {
          cartId: cart.id,
          productId,
          variantId: variant?.id || null,
          quantity,
        },
        include: { product: { include: { images: true } }, variant: true },
      });
    }

    if (cart.couponCode) {
      await applyCouponToCart(cart.id, cart.couponCode);
    }

    const data = await buildCartResponse(req.user.id);

    res.status(201).json({
      success: true,
      message: "Đã thêm vào giỏ hàng",
      data,
      item: cartItem,
    });
  })
);

// Update quantity
router.put(
  "/item/:itemId",
  protect,
  asyncHandler(async (req, res) => {
    const { itemId } = req.params;
    const { quantity } = req.body;

    const item = await prisma.cartItem.findUnique({
      where: { id: itemId },
      include: { variant: true },
    });

    if (!item) {
      return res.status(404).json({ message: "Sản phẩm không có trong giỏ" });
    }

    if (quantity < 1) {
      return res.status(400).json({ message: "Số lượng phải lớn hơn 0" });
    }

    const maxStock = item.variant?.stock ?? 99;
    if (quantity > maxStock) {
      return res.status(400).json({ message: `Chỉ còn ${maxStock} sản phẩm trong kho` });
    }

    await prisma.cartItem.update({
      where: { id: itemId },
      data: { quantity: Number(quantity) },
    });

    // Recalculate coupon
    const cart = await prisma.cart.findUnique({ where: { id: item.cartId } });
    if (cart?.couponCode) {
      await applyCouponToCart(cart.id, cart.couponCode);
    }

    const data = await buildCartResponse(req.user.id);

    res.json({
      success: true,
      message: "Đã cập nhật số lượng",
      data,
    });
  })
);

// Remove item
router.delete(
  "/item/:itemId",
  protect,
  asyncHandler(async (req, res) => {
    const { itemId } = req.params;
    const item = await prisma.cartItem.findUnique({ where: { id: itemId } });

    if (!item) {
      return res.status(404).json({ message: "Sản phẩm không có trong giỏ" });
    }

    await prisma.cartItem.delete({ where: { id: itemId } });

    const cart = await prisma.cart.findUnique({ where: { id: item.cartId } });
    if (cart?.couponCode) {
      await applyCouponToCart(cart.id, cart.couponCode);
    }

    const data = await buildCartResponse(req.user.id);

    res.json({
      success: true,
      message: "Đã xóa sản phẩm khỏi giỏ",
      data,
    });
  })
);

// Toggle save item (move between cart & saved)
router.post(
  "/item/:itemId/save",
  protect,
  asyncHandler(async (req, res) => {
    const { itemId } = req.params;
    const item = await prisma.cartItem.findUnique({ where: { id: itemId } });

    if (!item) {
      return res.status(404).json({ message: "Sản phẩm không có trong giỏ" });
    }

    await prisma.cartItem.update({
      where: { id: itemId },
      data: { saved: !item.saved },
    });

    const cart = await prisma.cart.findUnique({ where: { id: item.cartId } });
    if (cart?.couponCode) {
      await applyCouponToCart(cart.id, cart.couponCode);
    }

    const data = await buildCartResponse(req.user.id);

    res.json({
      success: true,
      message: item.saved ? "Đã chuyển về giỏ hàng" : "Đã lưu sản phẩm",
      data,
    });
  })
);

// Clear active cart items
router.delete(
  "/clear",
  protect,
  asyncHandler(async (req, res) => {
    await prisma.cartItem.deleteMany({
      where: { cart: { userId: req.user.id }, saved: false },
    });

    res.json({ success: true, message: "Đã xóa toàn bộ giỏ hàng" });
  })
);

// Apply coupon
router.post(
  "/apply-coupon",
  protect,
  asyncHandler(async (req, res) => {
    const { code } = req.body;

    if (!code) {
      return res.status(400).json({ message: "Nhập mã giảm giá" });
    }

    const cartData = await getCart(req.user.id);
    const totals = calcTotals(cartData.items.filter((i) => !i.saved));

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

    if (totals.subtotal < coupon.minOrder) {
      return res.status(400).json({
        message: `Đơn tối thiểu ${formatPrice(coupon.minOrder)} để sử dụng mã này`,
      });
    }

    let discount = 0;
    if (coupon.type === "PERCENT") {
      discount = (totals.subtotal * coupon.value) / 100;
      if (coupon.maxDiscount && discount > coupon.maxDiscount) {
        discount = coupon.maxDiscount;
      }
    } else {
      discount = coupon.value;
    }

    discount = Math.min(discount, totals.subtotal);

    await prisma.cart.update({
      where: { id: cartData.id },
      data: { couponCode: coupon.code, discount },
    });

    res.json({
      success: true,
      message: `Đã áp dụng mã ${coupon.code}`,
      discount,
      coupon: {
        code: coupon.code,
        description: coupon.description,
      },
    });
  })
);

// Remove coupon
router.delete(
  "/coupon",
  protect,
  asyncHandler(async (req, res) => {
    const cart = await prisma.cart.findUnique({ where: { userId: req.user.id } });
    if (!cart) {
      return res.status(404).json({ message: "Giỏ hàng không tồn tại" });
    }

    await prisma.cart.update({
      where: { id: cart.id },
      data: { couponCode: null, discount: 0 },
    });

    res.json({ success: true, message: "Đã xóa mã giảm giá" });
  })
);

// Recalculate coupon discount based on current cart contents
async function applyCouponToCart(cartId, code) {
  const coupon = await prisma.coupon.findUnique({ where: { code } });
  if (!coupon || !coupon.isActive) return;

  const cart = await prisma.cart.findUnique({
    where: { id: cartId },
    include: {
      items: {
        include: { product: true, variant: true },
        where: { saved: false },
      },
    },
  });

  if (!cart) return;
  const totals = calcTotals(cart.items);
  let discount = 0;

  if (coupon.type === "PERCENT") {
    discount = (totals.subtotal * coupon.value) / 100;
    if (coupon.maxDiscount && discount > coupon.maxDiscount) discount = coupon.maxDiscount;
  } else {
    discount = coupon.value;
  }
  discount = Math.min(discount, totals.subtotal);

  await prisma.cart.update({
    where: { id: cartId },
    data: { discount },
  });
}

function formatPrice(num) {
  return new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(num);
}

export default router;