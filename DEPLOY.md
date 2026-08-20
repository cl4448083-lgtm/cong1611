# 🚀 Hướng dẫn Deploy Maison Noir lên Web

Dự án Maison Noir là **full-stack** (React frontend + Node/Express/Prisma backend). Để deploy lên web bạn cần chia làm 2 phần:

| Thành phần | Công nghệ | Deploy lên |
|-----------|-----------|------------|
| **Backend API** | Node.js + Express + Prisma + SQLite | **Render** |
| **Frontend** | React + Vite + Tailwind | **Netlify** |
| **Mã nguồn** | - | **GitHub** |

---

## Bước 0: Push mã nguồn lên GitHub

Trước tiên cần đưa toàn bộ code lên GitHub:

```bash
# 1. Init git (nếu chưa có)
git init

# 2. Thêm tất cả file
git add .

# 3. Commit
git commit -m "Init Maison Noir"

# 4. Tạo repo trên GitHub rồi push
git remote add origin https://github.com/YOUR_USERNAME/maison-noir.git
git branch -M main
git push -u origin main
```

> ⚠️ **Quan trọng:** File `.env` và `.env.production` **KHÔNG** được commit (đã có trong `.gitignore`). Nếu bạn có file `.env` ở root/backend/frontend, chúng sẽ bị bỏ qua.

---

## Bước 1: Deploy Backend lên Render

### 1.1 Tạo tài khoản Render
- Vào [https://render.com](https://render.com)
- Đăng ký miễn phí bằng GitHub

### 1.2 Deploy bằng Blueprint (tự động)
1. Trên Dashboard Render, click **New** → **Blueprint**
2. Chọn **repo GitHub** `maison-noir`
3. Render sẽ tự nhận file `render.yaml` (đã tạo sẵn) và tạo service
4. Bấm **Apply** và chờ build (khoảng 2-5 phút)

### 1.3 Cấu hình biến môi trường (Env Vars)

Sau khi service được tạo, vào service `maison-noir-backend` → **Environment** và điền:

| Biến | Giá trị | Ghi chú |
|------|---------|---------|
| `BACKEND_URL` | `https://maison-noir-backend.onrender.com` | URL backend của bạn |
| `FRONTEND_URL` | `https://YOUR-SITE.netlify.app` | URL Netlify sau khi deploy frontend |
| `JWT_SECRET` | Một chuỗi ngẫu nhiên dài | Dùng để mã hóa token |
| `SESSION_SECRET` | Một chuỗi ngẫu nhiên dài | Dùng cho session |

> 💡 **Mẹo tạo chuỗi ngẫu nhiên:** Mở terminal chạy `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`

### 1.4 Kiểm tra backend
- Sau khi deploy thành công, Render sẽ cho bạn URL dạng: `https://maison-noir-backend.onrender.com`
- Mở trình duyệt gõ: `https://maison-noir-backend.onrender.com/api/health`
- Nếu thấy `{"status":"ok",...}` là **thành công!**

### 1.5 Lưu ý về SQLite trên Render
- Dự án dùng SQLite (file `dev.db`) — render.yaml đã cấu hình persistent disk để lưu dữ liệu
- Database được seed tự động với dữ liệu demo **khi service lần đầu chạy** (qua `db-setup.js`)
- Chỉ seed một lần (kiểm tra dữ liệu có sẵn trước khi seed lại)
- Nếu cần reset dữ liệu: xóa disk (Disk tab) rồi redeploy, hoặc xóa file `prisma/dev.db` trên disk

---

## Bước 2: Deploy Frontend lên Netlify

### 2.1 Tạo tài khoản Netlify
- Vào [https://netlify.com](https://netlify.com)
- Đăng ký miễn phí bằng GitHub

### 2.2 Import repo
1. Click **Add new site** → **Import an existing project**
2. Chọn GitHub và cấp quyền cho Netlify
3. Chọn repo `maison-noir`

### 2.3 Cấu hình build (quan trọng)
Netlify sẽ tự đọc file `frontend/netlify.toml` (đã tạo sẵn). Kiểm tra lại:

- **Base directory:** `frontend`
- **Build command:** `npm ci && npm run build`
- **Publish directory:** `dist`

### 2.4 Thêm biến môi trường
Vào **Site settings** → **Environment variables**:

| Biến | Giá trị |
|------|---------|
| `VITE_API_URL` | `https://maison-noir-backend.onrender.com/api` |

### 2.5 Deploy
1. Click **Deploy site**
2. Chờ build hoàn tất (khoảng 1-2 phút)
3. Netlify sẽ cho bạn URL dạng: `https://maison-noir.netlify.app`

> 💡 **Lưu ý:** File `netlify.toml` có cấu hình redirect `/api/*` sang backend Render. Nếu web không gọi được API, kiểm tra URL backend trên Render có khớp với trong file không.

---

## Bước 3: Kết nối Frontend ↔ Backend

Sau khi cả 2 đều deploy xong, cần đảm bảo chúng gọi được nhau:

### Kiểm tra lại 2 điều:

1. **Netlify:** `VITE_API_URL` = `https://maison-noir-backend.onrender.com/api`
   - Hoặc dùng redirect trong `netlify.toml` (đã có sẵn)

2. **Render:** `FRONTEND_URL` = `https://YOUR-SITE.netlify.app`
   - Để backend chấp nhận CORS từ frontend

### URL hoàn chỉnh:
```
Frontend (Netlify):  https://maison-noir.netlify.app
Backend API (Render): https://maison-noir-backend.onrender.com
Health check:        https://maison-noir-backend.onrender.com/api/health
```

---

## Tài khoản Demo

| Vai trò | Email | Mật khẩu |
|---------|-------|----------|
| User | `demo@example.com` | `Demo123456` |
| Admin | `admin@example.com` | `Admin123456` |

---

## Xử lý lỗi thường gặp

### ❌ Backend không lên
- Kiểm tra **Logs** trong Render service
- Đảm bảo `PORT` env var = `10000` (Render yêu cầu)
- Kiểm tra `DATABASE_URL` đúng: `file:./dev.db`

### ❌ Frontend không gọi được API
- Kiểm tra `VITE_API_URL` trên Netlify
- Thử trực tiếp URL API trên trình duyệt: `https://maison-noir-backend.onrender.com/api/products?page=1`
- Kiểm tra CORS: phải set `FRONTEND_URL` trên Render đúng URL Netlify

### ❌ Ảnh sản phẩm không hiển thị
- Kiểm tra ảnh seed dùng URL Unsplash (cần internet)
- Nếu upload ảnh local, kiểm tra `/uploads` redirect trên Netlify và `BACKEND_URL` trên Render

### ❌ SQLite bị mất dữ liệu khi redeploy
- Render free plan có thể reset disk. Dữ liệu sẽ mất khi deploy lại
- Nếu cần dữ liệu bền vững → nâng cấp lên PostgreSQL (cần sửa `schema.prisma`)

---

## Nâng cấp (tùy chọn)

### Chuyển sang PostgreSQL (khuyên dùng cho production thật)
1. Tạo PostgreSQL free trên [Neon](https://neon.tech) hoặc [Supabase](https://supabase.com)
2. Sửa `backend/prisma/schema.prisma`:
   ```prisma
   datasource db {
     provider = "postgresql"
     url      = env("DATABASE_URL")
   }
   ```
3. Trên Render, set `DATABASE_URL` = URL PostgreSQL từ Neon/Supabase
4. Deploy lại

### Cloudinary cho upload ảnh (không lo mất ảnh local)
1. Đăng ký [Cloudinary](https://cloudinary.com) (free)
2. Trên Render thêm env vars:
   - `UPLOAD_PROVIDER=cloudinary`
   - `CLOUDINARY_CLOUD_NAME=""`
   - `CLOUDINARY_API_KEY=""`
   - `CLOUDINARY_API_SECRET=""`
3. Deploy lại

---

## Tóm tắt các file đã thêm/sửa

| File | Mục đích |
|------|----------|
| `render.yaml` | Cấu hình deploy backend lên Render (Blueprint) |
| `frontend/netlify.toml` | Cấu hình deploy + redirects cho Netlify |
| `backend/db-setup.js` | Seed DB tự động khi service chạy (tránh mất dữ liệu) |
| `backend/.env.example` | Template env backend |
| `frontend/.env.example` | Template env frontend |
| `frontend/src/lib/api.js` | Thêm hỗ trợ `VITE_API_URL` |
| `.gitignore` | Cập nhật để giữ thư mục uploads qua `.gitkeep` |
| `DEPLOY.md` | Hướng dẫn deploy này |

**Chúc bạn deploy thành công! 🎉**