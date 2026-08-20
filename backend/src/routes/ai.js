import { Router } from "express";
import prisma from "../lib/prisma.js";
import { asyncHandler } from "../utils/helpers.js";

const router = Router();

// AI Fashion Stylist - natural language product recommendations
router.post(
  "/stylist",
  asyncHandler(async (req, res) => {
    const { query, gender } = req.body;

    if (!query) {
      return res.status(400).json({ message: "Vui lòng nhập câu hỏi" });
    }

    const q = query.toLowerCase();
    const where = { isPublished: true, isHidden: false };

    // Parse gender
    if (gender) {
      where.gender = gender.toUpperCase();
    } else if (q.includes("nam") || q.includes("men")) {
      where.gender = "MEN";
    } else if (q.includes("nữ") || q.includes("nu") || q.includes("women")) {
      where.gender = "WOMEN";
    }

    // Parse budget
    let maxPrice = null;
    const priceMatch = q.match(/(\d+)\s*(k|nghìn|triệu|tr|m)/i);
    if (priceMatch) {
      const amount = Number(priceMatch[1]);
      const unit = priceMatch[2].toLowerCase();
      maxPrice = (unit === "k" || unit === "nghìn") ? amount * 1000 : amount * 1000000;
      where.price = { lte: maxPrice };
    }

    // Parse category
    const categoryMap = {
      "áo thun": "T-Shirt", "ao thun": "T-Shirt", tshirt: "T-Shirt", "t-shirt": "T-Shirt",
      "áo sơ mi": "Shirt", "ao so mi": "Shirt", shirt: "Shirt",
      polo: "Polo", hoodie: "Hoodie",
      "áo khoác": "Jacket", "ao khoac": "Jacket", jacket: "Jacket",
      jean: "Jeans", jeans: "Jeans",
      quần: "Pants", quan: "Pants", pants: "Pants",
      short: "Shorts", shorts: "Shorts", suit: "Suit",
      đầm: "Dress", dam: "Dress", dress: "Dress",
      "chân váy": "Skirt", "chan vay": "Skirt", skirt: "Skirt",
      blazer: "Blazer", sweater: "Sweater",
      giày: "Shoes", giay: "Shoes", shoes: "Shoes",
      túi: "Bags", tui: "Bags", bag: "Bags",
      "phụ kiện": "Accessories", "phu kien": "Accessories", accessories: "Accessories",
    };

    let categoryId = null;
    for (const [key, value] of Object.entries(categoryMap)) {
      if (q.includes(key)) {
        const cat = await prisma.category.findFirst({ where: { name: value } });
        if (cat) {
          categoryId = cat.id;
          where.categoryId = cat.id;
        }
        break;
      }
    }

    // Parse color
    const colorMap = {
      đen: "Black", den: "Black", black: "Black",
      trắng: "White", trang: "White", white: "White",
      be: "Beige", beige: "Beige",
      xanh: "Blue", blue: "Blue",
      đỏ: "Red", do: "Red", red: "Red",
      nâu: "Brown", nau: "Brown", brown: "Brown",
      xám: "Gray", xam: "Gray", gray: "Gray", grey: "Gray",
    };

    let color = null;
    for (const [key, value] of Object.entries(colorMap)) {
      if (q.includes(key)) {
        color = value;
        where.variants = { some: { color: value, stock: { gt: 0 } } };
        break;
      }
    }

    // If no specific filters matched, do a text search
    if (!categoryId && !color && !maxPrice) {
      where.OR = [
        { name: { contains: query, mode: "insensitive" } },
        { description: { contains: query, mode: "insensitive" } },
        { tags: { contains: q } },
      ];
    }

    const products = await prisma.product.findMany({
      where,
      include: {
        images: { orderBy: { isPrimary: "desc" } },
        variants: true,
        brand: true,
        category: true,
      },
      take: 12,
    });

    // Build outfit suggestion if query asks for outfit
    const wantsOutfit = q.includes("outfit") || q.includes("set") || q.includes("bộ") || q.includes("bo");
    let outfit = null;

    if (wantsOutfit) {
      const genderFilter = where.gender || "MEN";
      const [tops, bottoms, shoes, accessories] = await Promise.all([
        prisma.product.findMany({
          where: {
            isPublished: true,
            isHidden: false,
            gender: genderFilter,
            category: { name: { in: ["T-Shirt", "Shirt", "Polo", "Hoodie", "Sweater"] } },
            ...(maxPrice ? { price: { lte: maxPrice } } : {}),
          },
          include: { images: { orderBy: { isPrimary: "desc" } }, variants: true, brand: true },
          take: 3,
        }),
        prisma.product.findMany({
          where: {
            isPublished: true,
            isHidden: false,
            gender: genderFilter,
            category: { name: { in: ["Jeans", "Pants", "Shorts"] } },
            ...(maxPrice ? { price: { lte: maxPrice } } : {}),
          },
          include: { images: { orderBy: { isPrimary: "desc" } }, variants: true, brand: true },
          take: 3,
        }),
        prisma.product.findMany({
          where: {
            isPublished: true,
            isHidden: false,
            gender: genderFilter,
            category: { name: "Shoes" },
            ...(maxPrice ? { price: { lte: maxPrice } } : {}),
          },
          include: { images: { orderBy: { isPrimary: "desc" } }, variants: true, brand: true },
          take: 3,
        }),
        prisma.product.findMany({
          where: {
            isPublished: true,
            isHidden: false,
            gender: genderFilter,
            category: { name: "Accessories" },
            ...(maxPrice ? { price: { lte: maxPrice } } : {}),
          },
          include: { images: { orderBy: { isPrimary: "desc" } }, variants: true, brand: true },
          take: 3,
        }),
      ]);

      outfit = {
        top: tops[0] || null,
        bottom: bottoms[0] || null,
        shoes: shoes[0] || null,
        accessory: accessories[0] || null,
      };
    }

    // Generate AI-style response text
    let response = "";
    if (products.length > 0) {
      response = `Dựa trên yêu cầu của bạn, tôi đã tìm thấy ${products.length} sản phẩm phù hợp.`;
      if (categoryId) {
        const cat = await prisma.category.findUnique({ where: { id: categoryId } });
        response += ` Bạn đang tìm ${cat?.name || "sản phẩm"}`;
      }
      if (color) response += ` màu ${color}`;
      if (maxPrice) response += ` dưới ${maxPrice.toLocaleString("vi-VN")}đ`;
      response += ".";
      if (wantsOutfit && outfit) {
        response += " Tôi đã gợi ý một bộ outfit hoàn chỉnh cho bạn!";
      }
    } else {
      response = "Xin lỗi, tôi không tìm thấy sản phẩm phù hợp với yêu cầu của bạn. Hãy thử tìm kiếm với từ khóa khác.";
    }

    res.json({
      success: true,
      data: {
        response,
        products,
        outfit,
        filters: {
          gender: where.gender || null,
          categoryId,
          color,
          maxPrice,
        },
      },
    });
  })
);

// AI Search - natural language product search
router.get(
  "/search",
  asyncHandler(async (req, res) => {
    const { q } = req.query;
    if (!q) return res.json({ success: true, data: [] });

    const query = q.toLowerCase();
    const where = { isPublished: true, isHidden: false };

    // Gender
    if (query.includes("nam") || query.includes("men")) where.gender = "MEN";
    if (query.includes("nữ") || query.includes("nu") || query.includes("women")) where.gender = "WOMEN";

    // Color
    const colorMap = {
      đen: "Black", den: "Black", black: "Black",
      trắng: "White", trang: "White", white: "White",
      be: "Beige", beige: "Beige",
      xanh: "Blue", blue: "Blue",
      đỏ: "Red", do: "Red", red: "Red",
      nâu: "Brown", nau: "Brown", brown: "Brown",
      xám: "Gray", xam: "Gray", gray: "Gray", grey: "Gray",
    };
    for (const [key, value] of Object.entries(colorMap)) {
      if (query.includes(key)) {
        where.variants = { some: { color: value, stock: { gt: 0 } } };
        break;
      }
    }

    // Price
    const priceMatch = query.match(/(\d+)\s*(k|nghìn|triệu|tr|m)/i);
    if (priceMatch) {
      const amount = Number(priceMatch[1]);
      const unit = priceMatch[2].toLowerCase();
      where.price = {
        lte: (unit === "k" || unit === "nghìn") ? amount * 1000 : amount * 1000000,
      };
    }

    // Category
    const categoryMap = {
      "áo thun": "T-Shirt", "ao thun": "T-Shirt", tshirt: "T-Shirt", "t-shirt": "T-Shirt",
      "áo sơ mi": "Shirt", "ao so mi": "Shirt", shirt: "Shirt",
      polo: "Polo", hoodie: "Hoodie",
      "áo khoác": "Jacket", "ao khoac": "Jacket", jacket: "Jacket",
      jean: "Jeans", jeans: "Jeans",
      quần: "Pants", quan: "Pants", pants: "Pants",
      short: "Shorts", shorts: "Shorts", suit: "Suit",
      đầm: "Dress", dam: "Dress", dress: "Dress",
      "chân váy": "Skirt", "chan vay": "Skirt", skirt: "Skirt",
      blazer: "Blazer", sweater: "Sweater",
      giày: "Shoes", giay: "Shoes", shoes: "Shoes",
      túi: "Bags", tui: "Bags", bag: "Bags",
      "phụ kiện": "Accessories", "phu kien": "Accessories", accessories: "Accessories",
    };
    for (const [key, value] of Object.entries(categoryMap)) {
      if (query.includes(key)) {
        const cat = await prisma.category.findFirst({ where: { name: value } });
        if (cat) where.categoryId = cat.id;
        break;
      }
    }

    // Fallback text search
    if (!where.categoryId && !where.variants && !where.price) {
      where.OR = [
        { name: { contains: q, mode: "insensitive" } },
        { description: { contains: q, mode: "insensitive" } },
        { tags: { contains: query } },
      ];
    }

    const products = await prisma.product.findMany({
      where,
      include: { images: { orderBy: { isPrimary: "desc" } }, variants: true, brand: true },
      take: 20,
    });

    res.json({ success: true, data: products });
  })
);

// Outfit Builder - build complete outfit
router.post(
  "/outfit",
  asyncHandler(async (req, res) => {
    const { gender = "MEN", budget, style } = req.body;

    const where = {
      isPublished: true,
      isHidden: false,
      gender: gender.toUpperCase(),
      ...(budget ? { price: { lte: Number(budget) } } : {}),
    };

    const [tops, bottoms, shoes, accessories] = await Promise.all([
      prisma.product.findMany({
        where: { ...where, category: { name: { in: ["T-Shirt", "Shirt", "Polo", "Hoodie", "Sweater"] } } },
        include: { images: { orderBy: { isPrimary: "desc" } }, variants: true, brand: true },
        take: 5,
      }),
      prisma.product.findMany({
        where: { ...where, category: { name: { in: ["Jeans", "Pants", "Shorts"] } } },
        include: { images: { orderBy: { isPrimary: "desc" } }, variants: true, brand: true },
        take: 5,
      }),
      prisma.product.findMany({
        where: { ...where, category: { name: "Shoes" } },
        include: { images: { orderBy: { isPrimary: "desc" } }, variants: true, brand: true },
        take: 5,
      }),
      prisma.product.findMany({
        where: { ...where, category: { name: "Accessories" } },
        include: { images: { orderBy: { isPrimary: "desc" } }, variants: true, brand: true },
        take: 5,
      }),
    ]);

    res.json({
      success: true,
      data: {
        tops,
        bottoms,
        shoes,
        accessories,
      },
    });
  })
);

export default router;