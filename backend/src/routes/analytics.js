import { Router } from "express";
import prisma from "../lib/prisma.js";
import { protect, adminOnly } from "../middlewares/auth.js";
import { asyncHandler } from "../utils/helpers.js";

const router = Router();

// Helper: Get date range based on filter
function getDateRange(filter) {
  const now = new Date();
  const start = new Date(now);

  switch (filter) {
    case "today":
      start.setHours(0, 0, 0, 0);
      break;
    case "7days":
      start.setDate(now.getDate() - 7);
      break;
    case "30days":
      start.setDate(now.getDate() - 30);
      break;
    case "month":
      start.setDate(1);
      start.setHours(0, 0, 0, 0);
      break;
    case "year":
      start.setMonth(0, 1);
      start.setHours(0, 0, 0, 0);
      break;
    default:
      start.setDate(now.getDate() - 30);
  }

  return { start, end: now };
}

// Admin: Get dashboard analytics
router.get(
  "/dashboard",
  protect,
  adminOnly,
  asyncHandler(async (req, res) => {
    const filter = req.query.filter || "30days";
    const { start, end } = getDateRange(filter);

    // Total revenue (delivered orders)
    const revenueAgg = await prisma.order.aggregate({
      where: {
        status: { in: ["DELIVERED", "SHIPPING", "PROCESSING", "CONFIRMED"] },
        createdAt: { gte: start, lte: end },
      },
      _sum: { total: true },
    });

    // Today's revenue
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const todayRevenue = await prisma.order.aggregate({
      where: {
        status: { in: ["DELIVERED", "SHIPPING", "PROCESSING", "CONFIRMED"] },
        createdAt: { gte: todayStart },
      },
      _sum: { total: true },
    });

    // This month revenue
    const monthStart = new Date();
    monthStart.setDate(1);
    monthStart.setHours(0, 0, 0, 0);
    const monthRevenue = await prisma.order.aggregate({
      where: {
        status: { in: ["DELIVERED", "SHIPPING", "PROCESSING", "CONFIRMED"] },
        createdAt: { gte: monthStart },
      },
      _sum: { total: true },
    });

    // Orders count
    const totalOrders = await prisma.order.count();
    const newOrders = await prisma.order.count({
      where: { status: "PENDING", createdAt: { gte: start, lte: end } },
    });

    // Customers
    const totalCustomers = await prisma.user.count();
    const newCustomers = await prisma.user.count({
      where: { createdAt: { gte: start, lte: end } },
    });

    // Products
    const totalProducts = await prisma.product.count();
    const lowStockProducts = await prisma.productVariant.count({
      where: { stock: { lte: 5 } },
    });

    // Best sellers
    const bestSellers = await prisma.orderItem.groupBy({
      by: ["productId"],
      _sum: { quantity: true },
      orderBy: { _sum: { quantity: "desc" } },
      take: 5,
    });

    const bestSellerProducts = [];
    for (const item of bestSellers) {
      const product = await prisma.product.findUnique({
        where: { id: item.productId },
        select: { id: true, name: true, price: true, salePrice: true, images: { take: 1 } },
      });
      if (product) {
        bestSellerProducts.push({
          ...product,
          totalSold: item._sum.quantity,
        });
      }
    }

    // Revenue chart data (last 7 days)
    const revenueChart = [];
    for (let i = 6; i >= 0; i--) {
      const day = new Date();
      day.setDate(day.getDate() - i);
      day.setHours(0, 0, 0, 0);
      const dayEnd = new Date(day);
      dayEnd.setHours(23, 59, 59, 999);

      const dayRevenue = await prisma.order.aggregate({
        where: {
          status: { in: ["DELIVERED", "SHIPPING", "PROCESSING", "CONFIRMED"] },
          createdAt: { gte: day, lte: dayEnd },
        },
        _sum: { total: true },
      });

      const dayOrders = await prisma.order.count({
        where: { createdAt: { gte: day, lte: dayEnd } },
      });

      revenueChart.push({
        date: day.toISOString().split("T")[0],
        revenue: dayRevenue._sum.total || 0,
        orders: dayOrders,
      });
    }

    // Category sales
    const categorySales = await prisma.orderItem.groupBy({
      by: ["productId"],
      _sum: { quantity: true },
    });

    const categoryMap = {};
    for (const item of categorySales) {
      const product = await prisma.product.findUnique({
        where: { id: item.productId },
        select: { categoryId: true },
      });
      if (product) {
        const category = await prisma.category.findUnique({
          where: { id: product.categoryId },
          select: { name: true },
        });
        if (category) {
          categoryMap[category.name] = (categoryMap[category.name] || 0) + (item._sum.quantity || 0);
        }
      }
    }

    // Average order value
    const avgOrderValue = totalOrders > 0 ? (revenueAgg._sum.total || 0) / totalOrders : 0;

    res.json({
      success: true,
      data: {
        revenue: revenueAgg._sum.total || 0,
        todayRevenue: todayRevenue._sum.total || 0,
        monthRevenue: monthRevenue._sum.total || 0,
        totalOrders,
        newOrders,
        totalCustomers,
        newCustomers,
        totalProducts,
        lowStockProducts,
        avgOrderValue,
        bestSellers: bestSellerProducts,
        revenueChart,
        categorySales: categoryMap,
      },
    });
  })
);

// Admin: Get sales by category
router.get(
  "/categories",
  protect,
  adminOnly,
  asyncHandler(async (req, res) => {
    const categories = await prisma.category.findMany({
      include: {
        _count: { select: { products: true } },
      },
    });

    const result = [];
    for (const category of categories) {
      const products = await prisma.product.findMany({
        where: { categoryId: category.id },
        select: { id: true },
      });

      let totalSold = 0;
      for (const product of products) {
        const agg = await prisma.orderItem.aggregate({
          where: { productId: product.id },
          _sum: { quantity: true },
        });
        totalSold += agg._sum.quantity || 0;
      }

      result.push({
        id: category.id,
        name: category.name,
        productCount: category._count.products,
        totalSold,
      });
    }

    res.json({ success: true, data: result });
  })
);

// Admin: Get recent orders
router.get(
  "/recent-orders",
  protect,
  adminOnly,
  asyncHandler(async (req, res) => {
    const orders = await prisma.order.findMany({
      take: 10,
      orderBy: { createdAt: "desc" },
      include: {
        user: { select: { name: true, email: true } },
        items: { include: { product: { select: { name: true } } } },
      },
    });

    res.json({ success: true, data: orders });
  })
);

export default router;