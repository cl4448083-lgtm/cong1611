import { Router } from "express";
import prisma from "../lib/prisma.js";
import { protect, adminOnly } from "../middlewares/auth.js";
import { asyncHandler } from "../utils/helpers.js";

const router = Router();

// All admin routes require admin role
router.use(protect, adminOnly);

// ===== ORDERS =====

// List all orders with filters
router.get(
  "/orders",
  asyncHandler(async (req, res) => {
    const { page = 1, limit = 20, status, search } = req.query;

    const where = {};
    if (status) where.status = status;
    if (search) {
      where.OR = [
        { orderNumber: { contains: search, mode: "insensitive" } },
        { customerName: { contains: search, mode: "insensitive" } },
        { phone: { contains: search } },
        { email: { contains: search, mode: "insensitive" } },
      ];
    }

    const [orders, total] = await Promise.all([
      prisma.order.findMany({
        where,
        include: {
          items: { include: { product: { select: { name: true, images: { take: 1 } } } } },
          user: { select: { name: true, email: true } },
        },
        orderBy: { createdAt: "desc" },
        skip: (Number(page) - 1) * Number(limit),
        take: Number(limit),
      }),
      prisma.order.count({ where }),
    ]);

    res.json({
      success: true,
      data: orders,
      pagination: { page: Number(page), limit: Number(limit), total },
    });
  })
);

// Get order detail
router.get(
  "/orders/:id",
  asyncHandler(async (req, res) => {
    const order = await prisma.order.findUnique({
      where: { id: req.params.id },
      include: {
        items: { include: { product: { include: { images: true } } } },
        payments: true,
        user: { select: { id: true, name: true, email: true, phone: true } },
      },
    });

    if (!order) return res.status(404).json({ message: "Đơn hàng không tồn tại" });
    res.json({ success: true, data: order });
  })
);

// Update order status
router.patch(
  "/orders/:id/status",
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { status, cancelledReason } = req.body;

    const validStatuses = ["PENDING", "CONFIRMED", "PROCESSING", "SHIPPING", "DELIVERED", "CANCELLED", "REFUNDED"];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: "Trạng thái không hợp lệ" });
    }

    const order = await prisma.order.findUnique({ where: { id } });
    if (!order) return res.status(404).json({ message: "Đơn hàng không tồn tại" });

    const updated = await prisma.order.update({
      where: { id },
      data: {
        status,
        cancelledReason: status === "CANCELLED" ? cancelledReason || null : undefined,
        deliveryDate: status === "DELIVERED" ? new Date() : undefined,
      },
    });

    // Notify user
    const statusMessages = {
      CONFIRMED: "Đơn hàng của bạn đã được xác nhận",
      PROCESSING: "Đơn hàng của bạn đang được xử lý",
      SHIPPING: "Đơn hàng của bạn đang được giao",
      DELIVERED: "Đơn hàng của bạn đã được giao thành công",
      CANCELLED: "Đơn hàng của bạn đã bị hủy",
      REFUNDED: "Đơn hàng của bạn đã được hoàn tiền",
    };

    if (statusMessages[status]) {
      await prisma.notification.create({
        data: {
          userId: order.userId,
          type: "ORDER",
          title: "Cập nhật đơn hàng",
          message: `${statusMessages[status]} ${order.orderNumber}`,
          link: `/account/orders/${order.id}`,
        },
      });
    }

    res.json({ success: true, data: updated, message: "Đã cập nhật trạng thái đơn hàng" });
  })
);

// Update payment status
router.patch(
  "/orders/:id/payment",
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { paymentStatus } = req.body;

    const validStatuses = ["UNPAID", "PAID", "REFUNDED"];
    if (!validStatuses.includes(paymentStatus)) {
      return res.status(400).json({ message: "Trạng thái thanh toán không hợp lệ" });
    }

    const order = await prisma.order.update({
      where: { id },
      data: { paymentStatus },
    });

    // Update payment record
    await prisma.payment.updateMany({
      where: { orderId: id },
      data: {
        status: paymentStatus,
        paidAt: paymentStatus === "PAID" ? new Date() : undefined,
      },
    });

    res.json({ success: true, data: order, message: "Đã cập nhật trạng thái thanh toán" });
  })
);

// ===== CUSTOMERS =====

// List customers
router.get(
  "/customers",
  asyncHandler(async (req, res) => {
    const { page = 1, limit = 20, search } = req.query;

    const where = { role: "USER" };
    if (search) {
      where.OR = [
        { name: { contains: search, mode: "insensitive" } },
        { email: { contains: search, mode: "insensitive" } },
        { phone: { contains: search } },
      ];
    }

    const [customers, total] = await Promise.all([
      prisma.user.findMany({
        where,
        select: {
          id: true,
          name: true,
          email: true,
          phone: true,
          avatar: true,
          isActive: true,
          createdAt: true,
          lastLogin: true,
          _count: { select: { orders: true } },
        },
        orderBy: { createdAt: "desc" },
        skip: (Number(page) - 1) * Number(limit),
        take: Number(limit),
      }),
      prisma.user.count({ where }),
    ]);

    // Add total spent for each customer
    const result = [];
    for (const customer of customers) {
      const spent = await prisma.order.aggregate({
        where: {
          userId: customer.id,
          status: { in: ["DELIVERED", "SHIPPING", "PROCESSING", "CONFIRMED"] },
        },
        _sum: { total: true },
      });
      result.push({ ...customer, totalSpent: spent._sum.total || 0 });
    }

    res.json({
      success: true,
      data: result,
      pagination: { page: Number(page), limit: Number(limit), total },
    });
  })
);

// Customer detail
router.get(
  "/customers/:id",
  asyncHandler(async (req, res) => {
    const customer = await prisma.user.findUnique({
      where: { id: req.params.id },
      include: {
        addresses: true,
        orders: {
          include: { items: true },
          orderBy: { createdAt: "desc" },
        },
        reviews: { include: { product: { select: { name: true } } } },
      },
    });

    if (!customer) return res.status(404).json({ message: "Khách hàng không tồn tại" });

    const { password, resetToken, resetTokenExp, ...safeCustomer } = customer;

    const spent = await prisma.order.aggregate({
      where: {
        userId: customer.id,
        status: { in: ["DELIVERED", "SHIPPING", "PROCESSING", "CONFIRMED"] },
      },
      _sum: { total: true },
    });

    res.json({
      success: true,
      data: { ...safeCustomer, totalSpent: spent._sum.total || 0 },
    });
  })
);

// Toggle customer active status
router.patch(
  "/customers/:id/toggle",
  asyncHandler(async (req, res) => {
    const customer = await prisma.user.findUnique({ where: { id: req.params.id } });
    if (!customer) return res.status(404).json({ message: "Khách hàng không tồn tại" });

    const updated = await prisma.user.update({
      where: { id: customer.id },
      data: { isActive: !customer.isActive },
    });

    res.json({
      success: true,
      data: updated,
      message: updated.isActive ? "Đã kích hoạt tài khoản" : "Đã khóa tài khoản",
    });
  })
);

// ===== REVIEWS =====

// List all reviews
router.get(
  "/reviews",
  asyncHandler(async (req, res) => {
    const { page = 1, limit = 20, isActive } = req.query;

    const where = {};
    if (isActive !== undefined) where.isActive = isActive === "true";

    const [reviews, total] = await Promise.all([
      prisma.review.findMany({
        where,
        include: {
          user: { select: { name: true, email: true, avatar: true } },
          product: { select: { id: true, name: true, images: { take: 1 } } },
        },
        orderBy: { createdAt: "desc" },
        skip: (Number(page) - 1) * Number(limit),
        take: Number(limit),
      }),
      prisma.review.count({ where }),
    ]);

    res.json({
      success: true,
      data: reviews,
      pagination: { page: Number(page), limit: Number(limit), total },
    });
  })
);

// Toggle review visibility
router.patch(
  "/reviews/:id/toggle",
  asyncHandler(async (req, res) => {
    const review = await prisma.review.findUnique({ where: { id: req.params.id } });
    if (!review) return res.status(404).json({ message: "Đánh giá không tồn tại" });

    const updated = await prisma.review.update({
      where: { id: review.id },
      data: { isActive: !review.isActive },
    });

    res.json({
      success: true,
      data: updated,
      message: updated.isActive ? "Đã hiển thị đánh giá" : "Đã ẩn đánh giá",
    });
  })
);

// Delete review
router.delete(
  "/reviews/:id",
  asyncHandler(async (req, res) => {
    const review = await prisma.review.findUnique({ where: { id: req.params.id } });
    if (!review) return res.status(404).json({ message: "Đánh giá không tồn tại" });

    await prisma.review.delete({ where: { id: review.id } });
    res.json({ success: true, message: "Đã xóa đánh giá" });
  })
);

// ===== PRODUCTS (admin view) =====

// List all products including hidden
router.get(
  "/products",
  asyncHandler(async (req, res) => {
    const { page = 1, limit = 20, search, status } = req.query;

    const where = {};
    if (search) {
      where.OR = [
        { name: { contains: search, mode: "insensitive" } },
        { sku: { contains: search, mode: "insensitive" } },
      ];
    }
    if (status === "published") where.isPublished = true;
    if (status === "draft") where.isPublished = false;
    if (status === "hidden") where.isHidden = true;

    const [products, total] = await Promise.all([
      prisma.product.findMany({
        where,
        include: {
          images: { orderBy: { isPrimary: "desc" } },
          variants: true,
          brand: true,
          category: true,
          _count: { select: { orderItems: true } },
        },
        orderBy: { createdAt: "desc" },
        skip: (Number(page) - 1) * Number(limit),
        take: Number(limit),
      }),
      prisma.product.count({ where }),
    ]);

    res.json({
      success: true,
      data: products,
      pagination: { page: Number(page), limit: Number(limit), total },
    });
  })
);

// ===== COUPONS =====

// List all coupons
router.get(
  "/coupons",
  asyncHandler(async (req, res) => {
    const coupons = await prisma.coupon.findMany({
      orderBy: { createdAt: "desc" },
    });
    res.json({ success: true, data: coupons });
  })
);

// ===== NEWSLETTER =====

// List newsletter subscribers
router.get(
  "/newsletter",
  asyncHandler(async (req, res) => {
    const subscribers = await prisma.newsletter.findMany({
      orderBy: { createdAt: "desc" },
    });
    res.json({ success: true, data: subscribers });
  })
);

// ===== MEDIA =====

// List all media
router.get(
  "/media",
  asyncHandler(async (req, res) => {
    const media = await prisma.productImage.findMany({
      orderBy: { createdAt: "desc" },
      take: 100,
    });
    res.json({ success: true, data: media });
  })
);

export default router;