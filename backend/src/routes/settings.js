import { Router } from "express";
import prisma from "../lib/prisma.js";
import { protect, adminOnly } from "../middlewares/auth.js";
import { asyncHandler } from "../utils/helpers.js";

const router = Router();

const DEFAULT_SETTINGS = {
  brand: {
    name: "Maison Noir",
    logo: "",
    favicon: "",
    tagline: "Luxury Fashion & Style",
  },
  appearance: {
    primaryColor: "#1a1a1a",
    accentColor: "#c9a962",
  },
  hero: {
    videoUrl: "",
    image: "",
    title: "DEFINE YOUR STYLE",
    subtitle: "NEW COLLECTION 2026",
  },
  currency: "VND",
  shipping: { fee: 0, freeShippingAbove: 0 },
  tax: { rate: 0 },
  contact: {
    email: "hello@maisonnoir.com",
    phone: "+84 0900 000 000",
    address: "Hồ Chí Minh, Việt Nam",
  },
  social: {
    facebook: "",
    instagram: "",
    tiktok: "",
    youtube: "",
  },
};

// Public: Get public settings (brand, hero, shipping)
router.get(
  "/public",
  asyncHandler(async (req, res) => {
    const settings = await prisma.setting.findMany();
    const result = {};

    for (const s of settings) {
      try {
        result[s.key] = JSON.parse(s.value);
      } catch {
        result[s.key] = s.value;
      }
    }

    // Only expose non-sensitive public settings
    res.json({
      success: true,
      data: {
        brand: result.brand || DEFAULT_SETTINGS.brand,
        hero: result.hero || DEFAULT_SETTINGS.hero,
        currency: result.currency || "VND",
        shipping: result.shipping || DEFAULT_SETTINGS.shipping,
        contact: result.contact || DEFAULT_SETTINGS.contact,
        social: result.social || DEFAULT_SETTINGS.social,
      },
    });
  })
);

// Admin: Get all settings
router.get(
  "/",
  protect,
  adminOnly,
  asyncHandler(async (req, res) => {
    const settings = await prisma.setting.findMany();
    const result = {};

    for (const s of settings) {
      try {
        result[s.key] = JSON.parse(s.value);
      } catch {
        result[s.key] = s.value;
      }
    }

    res.json({ success: true, data: { ...DEFAULT_SETTINGS, ...result } });
  })
);

// Admin: Update setting
router.put(
  "/:key",
  protect,
  adminOnly,
  asyncHandler(async (req, res) => {
    const { key } = req.params;
    const { value } = req.body;

    if (value === undefined) {
      return res.status(400).json({ message: "Thiếu giá trị setting" });
    }

    const setting = await prisma.setting.upsert({
      where: { key },
      update: { value: typeof value === "string" ? value : JSON.stringify(value) },
      create: { key, value: typeof value === "string" ? value : JSON.stringify(value) },
    });

    res.json({ success: true, data: setting });
  })
);

// Admin: Update multiple settings at once
router.patch(
  "/",
  protect,
  adminOnly,
  asyncHandler(async (req, res) => {
    const updates = req.body;

    for (const [key, value] of Object.entries(updates)) {
      await prisma.setting.upsert({
        where: { key },
        update: { value: typeof value === "string" ? value : JSON.stringify(value) },
        create: { key, value: typeof value === "string" ? value : JSON.stringify(value) },
      });
    }

    res.json({ success: true, message: "Cài đặt đã được cập nhật" });
  })
);

// Admin: Reset settings to default
router.post(
  "/reset",
  protect,
  adminOnly,
  asyncHandler(async (req, res) => {
    await prisma.setting.deleteMany();
    res.json({ success: true, message: "Cài đặt đã được khôi phục mặc định" });
  })
);

export default router;