/**
 * db-setup.js
 * Chạy Prisma push + seed trong runtime (Render).
 * - Chỉ seed nếu database chưa có dữ liệu (tránh reset data mỗi lần restart).
 */
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  // Kiểm tra xem DB đã có dữ liệu brand chưa (đánh dấu đã seed)
  const brand = await prisma.brand.findFirst();
  if (brand) {
    console.log("✅ Database đã có dữ liệu, bỏ qua seed.");
  } else {
    console.log("🌱 Database trống, bắt đầu seed dữ liệu demo...");
    // Dynamically import seed.js (nó chạy main() ngay khi import)
    await import("./prisma/seed.js");
    console.log("✅ Seed hoàn tất.");
  }
}

main()
  .catch((e) => {
    console.error("❌ db-setup failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });