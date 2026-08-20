import { Router } from "express";
import { body, query, validationResult } from "express-validator";
import prisma from "../lib/prisma.js";
import { protect, adminOnly } from "../middlewares/auth.js";
import { asyncHandler, slugify } from "../utils/helpers.js";

const router = Router();

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ message: errors.array()[0].msg });
  }
  next();
};

// ---------- PUBLIC ----------

// List products with filters, search, sort, pagination
router.get(
  "/",
  [
    query("page").optional().isInt({ min: 1 }).withMessage("Page không hợp lệ"),
    query("limit").optional().isInt({ min: 1, max: 100 }).withMessage("Limit không hợp lệ"),
  ],
  validate,
  asyncHandler(async (req, res) => {
    const {
      page = 1,
      limit = 12,
      search,
      gender,
      category,
      brand,
      size,
      color,
      minPrice,
      maxPrice,
      rating,
      sort = "newest",
      sale,
      bestSeller,
      collection,
    } = req.query;

    const skip = (Number(page) - 1) * Number(limit);

    const where = { isPublished: true, isHidden: false };

    if (search) {
      where.OR = [
        { name: { contains: search, mode: "insensitive" } },
        { description: { contains: search, mode: "insensitive" } },
        { shortDescription: { contains: search, mode: "insensitive" } },
        { brand: { name: { contains: search, mode: "insensitive" } } },
        { tags: { contains: search.toLowerCase() } },
      ];
    }

    if (gender) where.gender = gender.toUpperCase();
    if (category) where.categoryId = category;
    if (brand) where.brandId = brand;
    if (collection) where.collectionId = collection;

    if (size) {
      where.variants = { some: { size: size, stock: { gt: 0 } } };
    }

    if (color) {
      where.variants = { some: { color: color, stock: { gt: 0 } } };
    }

    if (minPrice || maxPrice) {
      where.price = {};
      if (minPrice) where.price.gte = Number(minPrice);
      if (maxPrice) where.price.lte = Number(maxPrice);
    }

    if (rating) {
      where.rating = { gte: Number(rating) };
    }

    if (sale === "true") {
      where.salePrice = { not: null };
    }

    if (bestSeller === "true") {
      where.isBestSeller = true;
    }

    let orderBy = {};
    switch (sort) {
      case "price-asc":
        orderBy = { price: "asc" };
        break;
      case "price-desc":
        orderBy = { price: "desc" };
        break;
      case "oldest":
        orderBy = { createdAt: "asc" };
        break;
      case "best-seller":
        orderBy = { soldCount: "desc" };
        break;
      case "rating":
        orderBy = { rating: "desc" };
        break;
      case "newest":
      default:
        orderBy = { createdAt: "desc" };
        break;
    }

    const [products, total] = await Promise.all([
      prisma.product.findMany({
        where,
        include: {
          images: { orderBy: { isPrimary: "desc" } },
          variants: true,
          brand: true,
          category: true,
          reviews: { select: { rating: true } },
        },
        orderBy,
        skip,
        take: Number(limit),
      }),
      prisma.product.count({ where }),
    ]);

    const formatted = products.map((p) => {
      const { reviews, ...rest } = p;
      const avgRating = reviews.length
        ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length
        : 0;
      return { ...rest, rating: avgRating, reviewCount: reviews.length };
    });

    res.json({
      success: true,
      data: formatted,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        totalPages: Math.ceil(total / Number(limit)),
      },
    });
  })
);

// Get product by slug
router.get(
  "/slug/:slug",
  asyncHandler(async (req, res) => {
    const product = await prisma.product.findFirst({
      where: { slug: req.params.slug, isPublished: true, isHidden: false },
      include: {
        images: { orderBy: { isPrimary: "desc" } },
        variants: true,
        brand: true,
        category: true,
        collection: true,
        reviews: {
          include: { user: { select: { name: true, avatar: true } } },
          orderBy: { createdAt: "desc" },
        },
      },
    });

    if (!product) {
      return res.status(404).json({ message: "Không tìm thấy sản phẩm" });
    }

    const { reviews, ...rest } = product;
    const avgRating = reviews.length
      ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length
      : 0;

    // Increment view count
    await prisma.product.update({
      where: { id: product.id },
      data: { viewCount: { increment: 1 } },
    });

    // Related products
    const related = await prisma.product.findMany({
      where: {
        isPublished: true,
        isHidden: false,
        categoryId: product.categoryId,
        id: { not: product.id },
      },
      include: { images: { orderBy: { isPrimary: "desc" } }, variants: true, brand: true },
      take: 8,
    });

    res.json({
      success: true,
      data: { ...rest, rating: avgRating, reviewCount: reviews.length, reviews, related },
    });
  })
);

// Get product by id
router.get(
  "/:id",
  asyncHandler(async (req, res) => {
    const product = await prisma.product.findUnique({
      where: { id: req.params.id },
      include: {
        images: { orderBy: { isPrimary: "desc" } },
        variants: true,
        brand: true,
        category: true,
        collection: true,
        reviews: { include: { user: { select: { name: true, avatar: true } } } },
      },
    });

    if (!product) {
      return res.status(404).json({ message: "Không tìm thấy sản phẩm" });
    }

    res.json({ success: true, data: product });
  })
);

// Search suggestions (autocomplete)
router.get(
  "/search/suggestions",
  asyncHandler(async (req, res) => {
    const { q } = req.query;
    if (!q || q.length < 2) {
      return res.json({ success: true, data: [] });
    }

    const products = await prisma.product.findMany({
      where: {
        isPublished: true,
        isHidden: false,
        OR: [
          { name: { contains: q, mode: "insensitive" } },
          { brand: { name: { contains: q, mode: "insensitive" } } },
          { tags: { contains: q.toLowerCase() } },
        ],
      },
      include: { images: { orderBy: { isPrimary: "desc" }, take: 1 }, variants: true },
      take: 8,
    });

    const categories = await prisma.category.findMany({
      where: { name: { contains: q, mode: "insensitive" } },
      take: 4,
    });

    res.json({
      success: true,
      data: {
        products: products.map((p) => ({
          id: p.id,
          name: p.name,
          slug: p.slug,
          price: p.price,
          salePrice: p.salePrice,
          image: p.images[0]?.url,
          brand: p.brand?.name,
        })),
        categories: categories.map((c) => ({ id: c.id, name: c.name, slug: c.slug })),
      },
    });
  })
);

// AI natural language search
router.get(
  "/search/ai",
  asyncHandler(async (req, res) => {
    const { q } = req.query;
    if (!q) {
      return res.json({ success: true, data: [] });
    }

    const query = q.toLowerCase();
    const where = { isPublished: true, isHidden: false };

    // Parse gender
    if (query.includes("nam") || query.includes("men")) where.gender = "MEN";
    if (query.includes("nữ") || query.includes("nu") || query.includes("women")) where.gender = "WOMEN";

    // Parse color
    const colorMap = {
      đen: "Black",
      den: "Black",
      black: "Black",
      trắng: "White",
      trang: "White",
      white: "White",
      be: "Beige",
      beige: "Beige",
      xanh: "Blue",
      blue: "Blue",
      đỏ: "Red",
      do: "Red",
      red: "Red",
      nâu: "Brown",
      nau: "Brown",
      brown: "Brown",
      xám: "Gray",
      xam: "Gray",
      gray: "Gray",
      grey: "Gray",
    };
    for (const [key, value] of Object.entries(colorMap)) {
      if (query.includes(key)) {
        where.variants = { some: { color: value, stock: { gt: 0 } } };
        break;
      }
    }

    // Parse price
    const priceMatch = query.match(/(\d+)\s*(k|nghìn|triệu|tr|m)/i);
    if (priceMatch) {
      const amount = Number(priceMatch[1]);
      const unit = priceMatch[2].toLowerCase();
      let maxPrice;
      if (unit === "k" || unit === "nghìn") maxPrice = amount * 1000;
      else maxPrice = amount * 1000000;
      where.price = { lte: maxPrice };
    }

    // Parse category
    const categoryMap = {
      "áo thun": "T-Shirt",
      "ao thun": "T-Shirt",
      tshirt: "T-Shirt",
      "t-shirt": "T-Shirt",
      "áo sơ mi": "Shirt",
      "ao so mi": "Shirt",
      shirt: "Shirt",
      polo: "Polo",
      hoodie: "Hoodie",
      "áo khoác": "Jacket",
      "ao khoac": "Jacket",
      jacket: "Jacket",
      jean: "Jeans",
      jeans: "Jeans",
      quần: "Pants",
      quan: "Pants",
      pants: "Pants",
      short: "Shorts",
      shorts: "Shorts",
      suit: "Suit",
      đầm: "Dress",
      dam: "Dress",
      dress: "Dress",
      "chân váy": "Skirt",
      "chan vay": "Skirt",
      skirt: "Skirt",
      blazer: "Blazer",
      sweater: "Sweater",
      giày: "Shoes",
      giay: "Shoes",
      shoes: "Shoes",
      túi: "Bags",
      tui: "Bags",
      bag: "Bags",
      "phụ kiện": "Accessories",
      "phu kien": "Accessories",
      accessories: "Accessories",
    };
    for (const [key, value] of Object.entries(categoryMap)) {
      if (query.includes(key)) {
        const cat = await prisma.category.findFirst({ where: { name: value } });
        if (cat) where.categoryId = cat.id;
        break;
      }
    }

    // Search by name as fallback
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

// ---------- ADMIN ----------

// Create product
router.post(
  "/",
  protect,
  adminOnly,
  [
    body("name").notEmpty().withMessage("Tên sản phẩm không được để trống"),
    body("price").isFloat({ min: 0 }).withMessage("Giá không hợp lệ"),
    body("categoryId").notEmpty().withMessage("Danh mục không được để trống"),
    body("gender").isIn(["MEN", "WOMEN", "UNISEX"]).withMessage("Giới tính không hợp lệ"),
  ],
  validate,
  asyncHandler(async (req, res) => {
    const {
      name,
      brandId,
      categoryId,
      collectionId,
      gender,
      description,
      shortDescription,
      price,
      salePrice,
      sku,
      barcode,
      material,
      origin,
      careInstructions,
      weight,
      tags,
      seoTitle,
      seoDescription,
      images = [],
      variants = [],
      isPublished = true,
      isBestSeller = false,
      isNew = true,
    } = req.body;

    const baseSlug = slugify(name);
    let slug = baseSlug;
    let counter = 1;
    while (await prisma.product.findUnique({ where: { slug } })) {
      slug = `${baseSlug}-${counter}`;
      counter++;
    }

    const product = await prisma.product.create({
      data: {
        name,
        slug,
        brandId: brandId || null,
        categoryId,
        collectionId: collectionId || null,
        gender,
        description,
        shortDescription,
        price: Number(price),
        salePrice: salePrice ? Number(salePrice) : null,
        sku,
        barcode,
        material,
        origin,
        careInstructions,
        weight: weight ? Number(weight) : null,
        tags: Array.isArray(tags) ? JSON.stringify(tags) : tags || "[]",
        seoTitle,
        seoDescription,
        isPublished,
        isBestSeller,
        isNew,
        images: {
          create: images.map((img, i) => ({
            url: img.url,
            alt: img.alt || name,
            isPrimary: i === 0,
            sortOrder: i,
          })),
        },
        variants: {
          create: variants.map((v) => ({
            size: v.size,
            color: v.color,
            sku: v.sku,
            stock: Number(v.stock) || 0,
            price: v.price ? Number(v.price) : Number(price),
            image: v.image,
          })),
        },
      },
      include: { images: true, variants: true, brand: true, category: true },
    });

    res.status(201).json({ success: true, data: product, message: "Sản phẩm đã được tạo" });
  })
);

// Update product
router.put(
  "/:id",
  protect,
  adminOnly,
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    const existing = await prisma.product.findUnique({ where: { id } });
    if (!existing) {
      return res.status(404).json({ message: "Không tìm thấy sản phẩm" });
    }

    const {
      name,
      brandId,
      categoryId,
      collectionId,
      gender,
      description,
      shortDescription,
      price,
      salePrice,
      sku,
      barcode,
      material,
      origin,
      careInstructions,
      weight,
      tags,
      seoTitle,
      seoDescription,
      images,
      variants,
      isPublished,
      isHidden,
      isBestSeller,
      isNew,
    } = req.body;

    const data = {};
    if (name) {
      data.name = name;
      data.slug = slugify(name);
    }
    if (brandId !== undefined) data.brandId = brandId;
    if (categoryId) data.categoryId = categoryId;
    if (collectionId !== undefined) data.collectionId = collectionId;
    if (gender) data.gender = gender;
    if (description !== undefined) data.description = description;
    if (shortDescription !== undefined) data.shortDescription = shortDescription;
    if (price) data.price = Number(price);
    if (salePrice !== undefined) data.salePrice = salePrice ? Number(salePrice) : null;
    if (sku !== undefined) data.sku = sku;
    if (barcode !== undefined) data.barcode = barcode;
    if (material !== undefined) data.material = material;
    if (origin !== undefined) data.origin = origin;
    if (careInstructions !== undefined) data.careInstructions = careInstructions;
    if (weight !== undefined) data.weight = weight ? Number(weight) : null;
    if (tags !== undefined) data.tags = Array.isArray(tags) ? JSON.stringify(tags) : tags;
    if (seoTitle !== undefined) data.seoTitle = seoTitle;
    if (seoDescription !== undefined) data.seoDescription = seoDescription;
    if (isPublished !== undefined) data.isPublished = isPublished;
    if (isHidden !== undefined) data.isHidden = isHidden;
    if (isBestSeller !== undefined) data.isBestSeller = isBestSeller;
    if (isNew !== undefined) data.isNew = isNew;

    // Handle images replacement
    if (images) {
      await prisma.productImage.deleteMany({ where: { productId: id } });
      data.images = {
        create: images.map((img, i) => ({
          url: img.url,
          alt: img.alt || name || existing.name,
          isPrimary: i === 0,
          sortOrder: i,
        })),
      };
    }

    // Handle variants replacement
    if (variants) {
      await prisma.productVariant.deleteMany({ where: { productId: id } });
      data.variants = {
        create: variants.map((v) => ({
          size: v.size,
          color: v.color,
          sku: v.sku,
          stock: Number(v.stock) || 0,
          price: v.price ? Number(v.price) : Number(price || existing.price),
          image: v.image,
        })),
      };
    }

    const product = await prisma.product.update({
      where: { id },
      data,
      include: { images: true, variants: true, brand: true, category: true },
    });

    res.json({ success: true, data: product, message: "Sản phẩm đã được cập nhật" });
  })
);

// Delete product
router.delete(
  "/:id",
  protect,
  adminOnly,
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    const existing = await prisma.product.findUnique({ where: { id } });
    if (!existing) {
      return res.status(404).json({ message: "Không tìm thấy sản phẩm" });
    }

    await prisma.product.delete({ where: { id } });
    res.json({ success: true, message: "Sản phẩm đã được xóa" });
  })
);

// Duplicate product
router.post(
  "/:id/duplicate",
  protect,
  adminOnly,
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    const existing = await prisma.product.findUnique({
      where: { id },
      include: { images: true, variants: true },
    });
    if (!existing) {
      return res.status(404).json({ message: "Không tìm thấy sản phẩm" });
    }

    const baseSlug = slugify(`${existing.name} copy`);
    let slug = baseSlug;
    let counter = 1;
    while (await prisma.product.findUnique({ where: { slug } })) {
      slug = `${baseSlug}-${counter}`;
      counter++;
    }

    const product = await prisma.product.create({
      data: {
        name: `${existing.name} (Copy)`,
        slug,
        brandId: existing.brandId,
        categoryId: existing.categoryId,
        collectionId: existing.collectionId,
        gender: existing.gender,
        description: existing.description,
        shortDescription: existing.shortDescription,
        price: existing.price,
        salePrice: existing.salePrice,
        sku: existing.sku ? `${existing.sku}-COPY` : null,
        barcode: existing.barcode,
        material: existing.material,
        origin: existing.origin,
        careInstructions: existing.careInstructions,
        weight: existing.weight,
        tags: existing.tags,
        seoTitle: existing.seoTitle,
        seoDescription: existing.seoDescription,
        isPublished: false,
        isHidden: true,
        images: {
          create: existing.images.map((img, i) => ({
            url: img.url,
            alt: img.alt,
            isPrimary: i === 0,
            sortOrder: i,
          })),
        },
        variants: {
          create: existing.variants.map((v) => ({
            size: v.size,
            color: v.color,
            sku: v.sku ? `${v.sku}-COPY` : null,
            stock: v.stock,
            price: v.price,
            image: v.image,
          })),
        },
      },
      include: { images: true, variants: true },
    });

    res.status(201).json({ success: true, data: product, message: "Sản phẩm đã được nhân bản" });
  })
);

// Bulk actions
router.post(
  "/bulk",
  protect,
  adminOnly,
  asyncHandler(async (req, res) => {
    const { ids, action, categoryId } = req.body;
    if (!ids || !Array.isArray(ids) || ids.length === 0) {
      return res.status(400).json({ message: "Danh sách sản phẩm không hợp lệ" });
    }

    let data = {};
    switch (action) {
      case "delete":
        await prisma.product.deleteMany({ where: { id: { in: ids } } });
        return res.json({ success: true, message: `Đã xóa ${ids.length} sản phẩm` });
      case "hide":
        data = { isHidden: true };
        break;
      case "publish":
        data = { isPublished: true, isHidden: false };
        break;
      case "unpublish":
        data = { isPublished: false };
        break;
      case "change-category":
        if (!categoryId) return res.status(400).json({ message: "Thiếu danh mục" });
        data = { categoryId };
        break;
      default:
        return res.status(400).json({ message: "Hành động không hợp lệ" });
    }

    await prisma.product.updateMany({ where: { id: { in: ids } }, data });
    res.json({ success: true, message: `Đã cập nhật ${ids.length} sản phẩm` });
  })
);

export default router;