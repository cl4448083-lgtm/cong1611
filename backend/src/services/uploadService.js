import multer from "multer";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import sharp from "sharp";
import cloudinary from "cloudinary";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const UPLOAD_DIR = path.join(__dirname, "../../uploads");

// Ensure upload directories exist
const ensureDirs = () => {
  ["images", "videos", "temp"].forEach((dir) => {
    const full = path.join(UPLOAD_DIR, dir);
    if (!fs.existsSync(full)) fs.mkdirSync(full, { recursive: true });
  });
};
ensureDirs();

// Configure Cloudinary if env vars are set
if (
  process.env.CLOUDINARY_CLOUD_NAME &&
  process.env.CLOUDINARY_API_KEY &&
  process.env.CLOUDINARY_API_SECRET
) {
  cloudinary.v2.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });
}

const MAX_SIZE_MB = parseInt(process.env.MAX_UPLOAD_SIZE_MB) || 25;
const MAX_SIZE = MAX_SIZE_MB * 1024 * 1024;

// Local storage config
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const isVideo = file.mimetype.startsWith("video/");
    cb(null, isVideo ? path.join(UPLOAD_DIR, "videos") : path.join(UPLOAD_DIR, "images"));
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    cb(null, `${unique}${ext}`);
  },
});

// File filter
const fileFilter = (req, file, cb) => {
  const allowedImages = ["image/jpeg", "image/jpg", "image/png", "image/webp", "image/gif"];
  const allowedVideos = ["video/mp4", "video/webm", "video/ogg", "video/quicktime"];

  if (allowedImages.includes(file.mimetype) || allowedVideos.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error("Only JPG, JPEG, PNG, WEBP, GIF images and MP4, WEBM, OGG, MOV videos are allowed"));
  }
};

export const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: MAX_SIZE },
});

export const uploadMultiple = multer({
  storage,
  fileFilter,
  limits: { fileSize: MAX_SIZE },
}).array("files", 10);

/**
 * Process an uploaded file and return a public URL.
 * Uses Cloudinary if configured, otherwise optimizes locally with Sharp.
 */
export async function processUpload(file, options = {}) {
  const { width = 1200 } = options;
  const isVideo = file.mimetype.startsWith("video/");
  const provider = process.env.UPLOAD_PROVIDER || "local";

  // --- Cloudinary path ---
  if (provider === "cloudinary" && process.env.CLOUDINARY_CLOUD_NAME) {
    const result = await cloudinary.v2.uploader.upload(file.path, {
      resource_type: isVideo ? "video" : "image",
      folder: "maison-noir",
      eager: isVideo ? [] : [{ transformation: [{ width, crop: "limit", quality: "auto" }] }],
    });
    if (fs.existsSync(file.path)) fs.unlinkSync(file.path);
    return result.secure_url;
  }

  // --- Local image optimization with Sharp (video is returned as-is) ---
  if (!isVideo) {
    const ext = path.extname(file.path).toLowerCase();
    if ([".jpg", ".jpeg", ".png", ".webp"].includes(ext)) {
      try {
        const outputName = `${Date.now()}-${Math.round(Math.random() * 1e9)}.webp`;
        const outputPath = path.join(UPLOAD_DIR, "images", outputName);
        await sharp(file.path)
          .resize({ width, withoutEnlargement: true })
          .webp({ quality: 82 })
          .toFile(outputPath);

        if (fs.existsSync(file.path)) {
          // Remove original if it was saved inside our images dir (avoid leaving double copies)
          const inImagesDir = file.path.startsWith(path.join(UPLOAD_DIR, "images"));
          if (inImagesDir) fs.unlinkSync(file.path);
        }
        return `/uploads/images/${outputName}`;
      } catch (err) {
        console.warn("Sharp optimization failed, keeping original file:", err.message);
      }
    }
  }

  return `/uploads/${isVideo ? "videos" : "images"}/${path.basename(file.path)}`;
}

/**
 * Process multiple uploaded files, return array of URLs.
 */
export async function processUploadBulk(files, options = {}) {
  const urls = [];
  for (const file of files) {
    urls.push(await processUpload(file, options));
  }
  return urls;
}

/** Build an absolute URL for local uploads. */
export const getStaticUrl = (url) => {
  if (!url) return null;
  if (url.startsWith("http")) return url;
  return `${process.env.BACKEND_URL || `http://localhost:${process.env.PORT || 5000}`}${url}`;
};