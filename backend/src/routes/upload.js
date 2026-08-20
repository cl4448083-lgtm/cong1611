import { Router } from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { protect, adminOnly } from "../middlewares/auth.js";
import { upload, processUpload, processUploadBulk } from "../services/uploadService.js";
import { asyncHandler } from "../utils/helpers.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const UPLOAD_DIR = path.join(__dirname, "../../uploads");

const router = Router();

// Single image upload (from camera capture/select/drag-drop)
router.post(
  "/image",
  protect,
  adminOnly,
  upload.single("file"),
  asyncHandler(async (req, res) => {
    if (!req.file) {
      return res.status(400).json({ message: "Không có file được upload" });
    }

    const url = await processUpload(req.file, { width: 1600 });
    res.status(201).json({
      success: true,
      message: "Upload ảnh thành công",
      data: { url, filename: req.file.originalname },
    });
  })
);

// Single video upload
router.post(
  "/video",
  protect,
  adminOnly,
  upload.single("file"),
  asyncHandler(async (req, res) => {
    if (!req.file) {
      return res.status(400).json({ message: "Không có file được upload" });
    }

    if (!req.file.mimetype.startsWith("video/")) {
      fs.unlinkSync(req.file.path);
      return res.status(400).json({ message: "File phải là video" });
    }

    const url = await processUpload(req.file, { width: 1920 });
    res.status(201).json({
      success: true,
      message: "Upload video thành công",
      data: { url, filename: req.file.originalname },
    });
  })
);

// Multiple image upload
router.post(
  "/images",
  protect,
  adminOnly,
  upload.array("files", 10),
  asyncHandler(async (req, res) => {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ message: "Không có file nào được upload" });
    }

    const urls = await processUploadBulk(req.files, { width: 1600 });

    res.status(201).json({
      success: true,
      message: `Đã upload ${urls.length} ảnh thành công`,
      data: { urls },
    });
  })
);

// Camera capture upload (base64 from mobile/desktop camera)
router.post(
  "/camera",
  protect,
  adminOnly,
  asyncHandler(async (req, res) => {
    const { dataUrl, filename = "camera-capture" } = req.body;

    if (!dataUrl) {
      return res.status(400).json({ message: "Thiếu dữ liệu ảnh" });
    }

    const matches = dataUrl.match(/^data:(image\/(png|jpeg|jpg|webp));base64,(.+)$/);
    if (!matches) {
      return res.status(400).json({ message: "Định dạng ảnh không hợp lệ" });
    }

    const ext = matches[2] === "jpeg" ? "jpg" : matches[2];
    const buffer = Buffer.from(matches[3], "base64");
    const tempName = `${Date.now()}-camera.${ext}`;
    const tempPath = path.join(UPLOAD_DIR, "temp", tempName);

    fs.writeFileSync(tempPath, buffer);

    const fakeFile = {
      path: tempPath,
      originalname: `${filename}.${ext}`,
      mimetype: `image/${matches[2]}`,
    };

    const url = await processUpload(fakeFile, { width: 1600 });
    res.status(201).json({
      success: true,
      message: "Chụp ảnh thành công",
      data: { url },
    });
  })
);

// Delete file
router.delete(
  "/file",
  protect,
  adminOnly,
  asyncHandler(async (req, res) => {
    const { url } = req.body;
    if (!url) return res.status(400).json({ message: "Thiếu URL file" });

    // Only allow deleting local files under /uploads
    if (url.startsWith("/uploads/")) {
      const fileName = path.basename(url);
      const subDir = url.includes("/videos/") ? "videos" : "images";
      const filePath = path.join(UPLOAD_DIR, subDir, fileName);

      // Security: ensure the resolved path stays within uploads
      const resolved = path.resolve(filePath);
      const uploadRoot = path.resolve(UPLOAD_DIR);
      if (!resolved.startsWith(uploadRoot)) {
        return res.status(400).json({ message: "Đường dẫn không hợp lệ" });
      }

      if (fs.existsSync(resolved)) {
        fs.unlinkSync(resolved);
      }
    }

    res.json({ success: true, message: "Đã xóa file" });
  })
);

// List uploaded media
router.get(
  "/media",
  protect,
  adminOnly,
  asyncHandler(async (req, res) => {
    const { type = "all" } = req.query;

    const dirs = type === "videos" ? ["videos"] : type === "images" ? ["images"] : ["images", "videos"];
    const media = [];

    for (const dir of dirs) {
      const fullDir = path.join(UPLOAD_DIR, dir);
      if (!fs.existsSync(fullDir)) continue;

      const files = fs.readdirSync(fullDir) || [];
      for (const file of files) {
        const filePath = path.join(fullDir, file);
        const stat = fs.statSync(filePath);
        if (stat.isFile()) {
          media.push({
            name: file,
            url: `/uploads/${dir}/${file}`,
            type: dir === "videos" ? "video" : "image",
            size: stat.size,
            createdAt: stat.birthtime,
          });
        }
      }
    }

    media.sort((a, b) => b.createdAt - a.createdAt);

    res.json({ success: true, data: media });
  })
);

export default router;