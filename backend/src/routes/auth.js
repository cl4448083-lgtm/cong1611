import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { body, validationResult } from "express-validator";
import prisma from "../lib/prisma.js";
import { protect } from "../middlewares/auth.js";
import { asyncHandler } from "../utils/helpers.js";

const router = Router();

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ message: errors.array()[0].msg });
  }
  next();
};

const publicUser = (user) => {
  const { password, resetToken, resetTokenExp, ...rest } = user;
  return rest;
};

// Register
router.post(
  "/register",
  [
    body("name").notEmpty().withMessage("Họ tên không được để trống"),
    body("email").isEmail().withMessage("Email không hợp lệ"),
    body("phone").optional().isMobilePhone("vi-VN").withMessage("Số điện thoại không hợp lệ"),
    body("password")
      .isLength({ min: 6 })
      .withMessage("Mật khẩu phải có ít nhất 6 ký tự"),
    body("confirmPassword").custom((value, { req }) => {
      if (value !== req.body.password) {
        throw new Error("Mật khẩu xác nhận không khớp");
      }
      return true;
    }),
  ],
  validate,
  asyncHandler(async (req, res) => {
    const { name, email, phone, password } = req.body;

    const exists = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
    if (exists) {
      return res.status(409).json({ message: "Email này đã được đăng ký" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: {
        name,
        email: email.toLowerCase(),
        phone,
        password: hashedPassword,
      },
    });

    // Create cart & wishlist for new user
    await prisma.cart.create({ data: { userId: user.id } });
    await prisma.wishlist.create({ data: { userId: user.id } });

    // Welcome notification
    await prisma.notification.create({
      data: {
        userId: user.id,
        type: "SYSTEM",
        title: "Chào mừng bạn đến với Maison Noir",
        message: "Cảm ơn bạn đã đăng ký tài khoản. Chúc bạn có những trải nghiệm mua sắm tuyệt vời!",
      },
    });

    const token = sign(user);
    res.status(201).json({
      success: true,
      token,
      user: publicUser(user),
      message: "Đăng ký thành công",
    });
  })
);

// Login
router.post(
  "/login",
  [
    body("email").isEmail().withMessage("Email không hợp lệ"),
    body("password").notEmpty().withMessage("Mật khẩu không được để trống"),
  ],
  validate,
  asyncHandler(async (req, res) => {
    const { email, password } = req.body;

    const user = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
    if (!user) {
      return res.status(401).json({ message: "Email hoặc mật khẩu không đúng" });
    }

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) {
      return res.status(401).json({ message: "Email hoặc mật khẩu không đúng" });
    }

    if (!user.isActive) {
      return res.status(403).json({ message: "Tài khoản đã bị khóa" });
    }

    await prisma.user.update({
      where: { id: user.id },
      data: { lastLogin: new Date() },
    });

    const token = sign(user);
    res.json({
      success: true,
      token,
      user: publicUser(user),
      message: "Đăng nhập thành công",
    });
  })
);

// Get current user
router.get(
  "/me",
  protect,
  asyncHandler(async (req, res) => {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      include: {
        addresses: true,
        cart: { include: { items: { include: { product: { include: { images: true, variants: true } }, variant: true } } } },
        wishlist: { include: { items: { include: { product: { include: { images: true, variants: true } } } } } },
        _count: { select: { orders: true } },
      },
    });
    res.json({ success: true, user: publicUser(user) });
  })
);

// Forgot password
router.post(
  "/forgot-password",
  [body("email").isEmail().withMessage("Email không hợp lệ")],
  validate,
  asyncHandler(async (req, res) => {
    const { email } = req.body;
    const user = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });

    if (!user) {
      // Don't reveal if email exists
      return res.json({ success: true, message: "Nếu email tồn tại, bạn sẽ nhận được hướng dẫn đặt lại mật khẩu" });
    }

    const resetToken = jwt.sign({ id: user.id, purpose: "reset" }, process.env.JWT_SECRET, {
      expiresIn: "1h",
    });

    await prisma.user.update({
      where: { id: user.id },
      data: {
        resetToken,
        resetTokenExp: new Date(Date.now() + 60 * 60 * 1000),
      },
    });

    // In development just return token in response
    res.json({
      success: true,
      message: "Hướng dẫn đặt lại mật khẩu đã được gửi",
      ...(process.env.NODE_ENV !== "production" ? { resetToken } : {}),
    });
  })
);

// Reset password
router.post(
  "/reset-password",
  [
    body("token").notEmpty().withMessage("Token không hợp lệ"),
    body("password").isLength({ min: 6 }).withMessage("Mật khẩu phải có ít nhất 6 ký tự"),
  ],
  validate,
  asyncHandler(async (req, res) => {
    const { token, password } = req.body;

    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch {
      return res.status(400).json({ message: "Token không hợp lệ hoặc đã hết hạn" });
    }

    const user = await prisma.user.findUnique({ where: { id: decoded.id } });
    if (!user || user.resetToken !== token || new Date(user.resetTokenExp) < new Date()) {
      return res.status(400).json({ message: "Token không hợp lệ hoặc đã hết hạn" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    await prisma.user.update({
      where: { id: user.id },
      data: { password: hashedPassword, resetToken: null, resetTokenExp: null },
    });

    const newToken = sign(user);
    res.json({
      success: true,
      token: newToken,
      message: "Mật khẩu đã được đặt lại thành công",
    });
  })
);

// Change password
router.post(
  "/change-password",
  protect,
  [
    body("currentPassword").notEmpty().withMessage("Mật khẩu hiện tại không được để trống"),
    body("newPassword").isLength({ min: 6 }).withMessage("Mật khẩu mới phải có ít nhất 6 ký tự"),
  ],
  validate,
  asyncHandler(async (req, res) => {
    const { currentPassword, newPassword } = req.body;
    const user = await prisma.user.findUnique({ where: { id: req.user.id } });

    const valid = await bcrypt.compare(currentPassword, user.password);
    if (!valid) {
      return res.status(400).json({ message: "Mật khẩu hiện tại không đúng" });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await prisma.user.update({
      where: { id: user.id },
      data: { password: hashedPassword },
    });

    res.json({ success: true, message: "Mật khẩu đã được đổi thành công" });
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

    res.json({ success: true, user: publicUser(user), message: "Hồ sơ đã được cập nhật" });
  })
);

// Google OAuth
router.post(
  "/google",
  asyncHandler(async (req, res) => {
    const { name, email, avatar } = req.body;
    if (!email) {
      return res.status(400).json({ message: "Email không hợp lệ" });
    }

    let user = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });

    if (!user) {
      const randomPassword = Math.random().toString(36).slice(-12);
      const hashedPassword = await bcrypt.hash(randomPassword, 10);
      user = await prisma.user.create({
        data: {
          name: name || email.split("@")[0],
          email: email.toLowerCase(),
          password: hashedPassword,
          avatar,
        },
      });
      await prisma.cart.create({ data: { userId: user.id } });
      await prisma.wishlist.create({ data: { userId: user.id } });
    }

    const token = sign(user);
    res.json({ success: true, token, user: publicUser(user) });
  })
);

function sign(user) {
  return jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  });
}

export default router;