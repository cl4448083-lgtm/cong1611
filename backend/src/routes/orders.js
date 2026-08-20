import { Router } from "express";
import prisma from "../lib/prisma.js";
import { protect } from "../middlewares/auth.js";
import { asyncHandler, generateOrderNumber } from "../utils/helpers.js";

const router = Router();

// Create order (checkout)
router.post(
  "/",
  protect,
  asyncHandler(async (req, res) => {
    const {
      customerName,
      phone,
      email,
      address,
      province,
      city,
      ward,
      notes,
      paymentMethod = "COD",
      shipping, // optional shipping fee override
      items, // [{ productId, variantId, quantity }]
    } = req.body;

    if (!customerName || !phone || !address) {
      return res.status(400).json({ message: "Vui lòng nhập đầy đủ thông tin giao hàng" });
    }

    if (!items || items.length === 0) {
      return res.status(400).json({ message: "Giỏ hàng trống" });
    }

    // Get cart for coupon
    const cart = await prisma.cart.findUnique({
      where: { userId: req.user.id },
      include: { items: { where: { saved: false } } },
    });

    let couponCode = null;
    let discount = 0;

    if (cart?.couponCode) {
      const coupon = await prisma.coupon.findUnique({ where: { code: cart.couponCode } });
      if (coupon && coupon.isActive) {
        const now = new Date();
        if (now >= coupon.startDate && now <= coupon.endDate) {
          couponCode = coupon.code;
          discount = cart.discount;
        }
      }
    }

    // Build order items and validate stock
    let subtotal = 0;
    const orderItemsData = [];

    for (const item of items) {
      const product = await prisma.product.findUnique({
        where: { id: item.productId },
        include: { variants: true, images: { orderBy: { isPrimary: "desc" } } },
      });

      if (!product || !product.isPublished || product.isHidden) {
        return res.status(400).json({ message: "Sản phẩm không tồn tại" });
      }

      let variant = null;
      if (item.variantId) {
        variant = await prisma.productVariant.findUnique({ where: { id: item.variantId } });
        if (!variant || variant.productId !== product.id) {
          return res.status(400).json({ message: `Biến thể không hợp lệ cho ${product.name}` });
        }
      }

      if (variant && variant.stock < item.quantity) {
        return res.status(400).json({
          message: `Sản phẩm ${product.name} (${variant.size}/${variant.color}) chỉ còn ${variant.stock} trong kho`,
        });
      }

      const unitPrice = variant?.salePrice ?? variant?.price ?? product.salePrice ?? product.price;
      subtotal += unitPrice * item.quantity;

      orderItemsData.push({
        productId: product.id,
        variantId: variant?.id || null,
        productName: product.name,
        productImage: product.images.find((img) => img.isPrimary)?.url || product.images[0]?.url || null,
        size: variant?.size || null,
        color: variant?.color || null,
        quantity: item.quantity,
        price: unitPrice,
      });
    }

    // Re-validate coupon min order
    if (couponCode && subtotal > 0) {
      const coupon = await prisma.coupon.findUnique({ where: { code: couponCode } });
      if (coupon && subtotal < coupon.minOrder) {
        discount = 0;
        couponCode = null;
      }
    }

    // Get shipping fee from settings
    const shippingSetting = await prisma.setting.findUnique({ where: { key: "shipping" } });
    let shippingFee = 0;
    if (shippingSetting) {
      try {
        const parsed = JSON.parse(shippingSetting.value);
        if (parsed.fee !== undefined && parsed.fee !== null) shippingFee = Number(parsed.fee);
      } catch {}
    }
    if (shipping !== undefined) shippingFee = Number(shipping);

    // Get tax from settings
    const settingsTax = await prisma.setting.findUnique({ where: { key: "tax" } });
    let tax = 0;
    if (settingsTax) {
      try {
        const parsed = JSON.parse(settingsTax.value);
        if (parsed.rate) tax = (subtotal * Number(parsed.rate)) / 100;
      } catch {}
    }

    const orderNumber = generateOrderNumber();
    const total = subtotal - discount + shippingFee + tax;

    // Create order in transaction
    const order = await prisma.$transaction(async (tx) => {
      // Check stock again within transaction
      for (const item of orderItemsData) {
        if (item.variantId) {
          const variant = await tx.productVariant.findUnique({ where: { id: item.variantId } });
          if (!variant || variant.stock < item.quantity) {
            throw new Error(`Sản phẩm ${item.productName} không đủ hàng`);
          }
        }
      }

      const newOrder = await tx.order.create({
        data: {
          orderNumber,
          userId: req.user.id,
          customerName,
          phone,
          email,
          address,
          province,
          city,
          ward,
          notes,
          subtotal,
          discount,
          shippingFee,
          tax,
          total,
          paymentMethod,
          couponCode,
          items: { create: orderItemsData },
          payments: {
            create: {
              method: paymentMethod,
              amount: total,
              status: "PENDING",
            },
          },
        },
        include: { items: true, payments: true },
      });

      // Deduct stock & increment sold count
      for (const item of orderItemsData) {
        if (item.variantId) {
          await tx.productVariant.update({
            where: { id: item.variantId },
            data: { stock: { decrement: item.quantity } },
          });
        }
        await tx.product.update({
          where: { id: item.productId },
          data: { soldCount: { increment: item.quantity } },
        });
      }

      // Clear cart (only purchased items)
      const purchasedIds = orderItemsData.map((i) => i.productId);
      const cartForUser = await tx.cart.findUnique({ where: { userId: req.user.id } });
      if (cartForUser) {
        await tx.cartItem.deleteMany({
          where: { cartId: cartForUser.id, productId: { in: purchasedIds }, saved: false },
        });

        await tx.cart.update({
          where: { id: cartForUser.id },
          data: { couponCode: null, discount: 0 },
        });
      }

      // Increment coupon usage
      if (couponCode) {
        await tx.coupon.update({
          where: { code: couponCode },
          data: { usedCount: { increment: 1 } },
        });
      }

      // Notify user
      await tx.notification.create({
        data: {
          userId: req.user.id,
          type: "ORDER",
          title: "Đơn hàng đã được tạo",
          message: `Đơn hàng ${orderNumber} đã được đặt thành công. Cảm ơn bạn đã mua sắm tại Maison Noir!`,
          link: `/account/orders/${newOrder.id}`,
        },
      });

      // Notify admins
      const admins = await tx.user.findMany({ where: { role: "ADMIN" } });
      for (const admin of admins) {
        await tx.notification.create({
          data: {
            userId: admin.id,
            isAdmin: true,
            type: "ORDER",
            title: "Đơn hàng mới",
            message: `Khách hàng ${customerName} vừa đặt đơn ${orderNumber} trị giá ${total.toLocaleString("vi-VN")}đ`,
            link: `/admin/orders/${newOrder.id}`,
          },
        });
      }

      return newOrder;
    });

    res.status(201).json({
      success: true,
      message: "Đặt hàng thành công",
      data: order,
    });
  })
);

// Get my orders
router.get(
  "/my-orders",
  protect,
  asyncHandler(async (req, res) => {
    const orders = await prisma.order.findMany({
      where: { userId: req.user.id },
      include: {
        items: { include: { product: { include: { images: true } } } },
      },
      orderBy: { createdAt: "desc" },
    });

    res.json({ success: true, data: orders });
  })
);

// Get order by id (owner or admin)
router.get(
  "/:id",
  protect,
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    const order = await prisma.order.findUnique({
      where: { id },
      include: {
        items: { include: { product: { include: { images: true } } } },
        payments: true,
        user: { select: { id: true, name: true, email: true, phone: true } },
      },
    });

    if (!order) {
      return res.status(404).json({ message: "Đơn hàng không tồn tại" });
    }

    const isAdmin = req.user.role === "ADMIN";
    if (order.userId !== req.user.id && !isAdmin) {
      return res.status(403).json({ message: "Bạn không có quyền xem đơn hàng này" });
    }

    res.json({ success: true, data: order });
  })
);

// Cancel order (user)
router.post(
  "/:id/cancel",
  protect,
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { reason } = req.body;

    const order = await prisma.order.findUnique({
      where: { id },
      include: { items: true },
    });

    if (!order) return res.status(404).json({ message: "Đơn hàng không tồn tại" });

    if (order.userId !== req.user.id && req.user.role !== "ADMIN") {
      return res.status(403).json({ message: "Bạn không có quyền" });
    }

    if (!["PENDING", "CONFIRMED"].includes(order.status)) {
      return res.status(400).json({ message: `Không thể hủy đơn hàng trạng thái ${order.status}` });
    }

    await prisma.$transaction(async (tx) => {
      await tx.order.update({
        where: { id },
        data: { status: "CANCELLED", cancelledReason: reason || null },
      });

      // Restore stock
      for (const item of order.items) {
        if (item.variantId) {
          await tx.productVariant.update({
            where: { id: item.variantId },
            data: { stock: { increment: item.quantity } },
          });
        }
      }

      await tx.notification.create({
        data: {
          userId: order.userId,
          type: "ORDER",
          title: "Đơn hàng đã hủy",
          message: `Đơn ${order.orderNumber} đã được hủy.`,
          link: `/account/orders/${order.id}`,
        },
      });
    });

    res.json({ success: true, message: "Đã hủy đơn hàng" });
  })
);

// Track order (public by order number)
router.post(
  "/track",
  asyncHandler(async (req, res) => {
    const { email, orderNumber } = req.body;
    if (!email || !orderNumber) {
      return res.status(400).json({ message: "Vui lòng nhập email và mã đơn hàng" });
    }

    const order = await prisma.order.findFirst({
      where: { email, orderNumber },
      include: { items: true, payments: true },
    });

    if (!order) {
      return res.status(404).json({ message: "Không tìm thấy đơn hàng" });
    }

    res.json({ success: true, data: order });
  })
);

export default router;