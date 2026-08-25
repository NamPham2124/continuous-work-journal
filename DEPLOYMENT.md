# Deployment Guide: Personal Continuous Work Journal App
### Target Stack: Next.js + Prisma ORM + Neon PostgreSQL + Vercel

Tài liệu này hướng dẫn chi tiết quy trình đưa ứng dụng **Personal Continuous Work Journal App** từ môi trường phát triển lên **Vercel** kết hợp **Neon Serverless PostgreSQL**.

---

## 1. Kiến trúc Hệ thống Production

```text
┌────────────────────────────────────────────────────────┐
│                   Trình duyệt người dùng               │
└───────────────────────────┬────────────────────────────┘
                            │ HTTPS
                            ▼
┌────────────────────────────────────────────────────────┐
│                   Vercel Edge & Serverless             │
│                                                        │
│  Next.js 14 App Router                                 │
│  ├── React 18 UI (Tailwind CSS, Client Components)     │
│  ├── API Routes (Serverless Functions)                 │
│  └── Services Layer (Clean Architecture)               │
│       ├── ContinuityService.ts                         │
│       ├── DailyReportService.ts                        │
│       ├── AIContextBuilder.ts                          │
│       └── LLMProvider Layer (Gemini, OpenAI, Claude)   │
└──────────────┬───────────────────────────┬─────────────┘
               │ Connection Pool           │ HTTPS API
               ▼                           ▼
┌──────────────────────────────┐ ┌───────────────────────┐
│   Neon PostgreSQL Database   │ │  Cloud LLM Providers  │
│   (Serverless, Auto-scaling) │ │                       │
│                              │ │  - Google Gemini      │
│   - users, months, weeks     │ │  - OpenAI GPT-4o      │
│   - daily_reports, sessions  │ │  - Anthropic Claude   │
│   - task_items, issues       │ │  - Built-in Assistant │
│   - chat_threads, messages   │ └───────────────────────┘
│   - app_settings             │
└──────────────────────────────┘
```

---

## 2. Bước 1: Khởi tạo Neon PostgreSQL Database

1. Truy cập [https://neon.tech](https://neon.tech) và đăng nhập (bằng tài khoản GitHub hoặc Google).
2. Nhấn **"Create Project"**:
   - **Project Name:** `continuous-work-journal` (hoặc tên tùy thích).
   - **Region:** Chọn khu vực gần bạn nhất (ví dụ: `ap-southeast-1` Singapore hoặc `us-east-2`).
   - **Postgres Version:** Version 16 (khuyến nghị) hoặc 15.
3. Sau khi tạo xong, Neon sẽ hiển thị hộp thoại **Connection Details**:
   - Chọn mục **Prisma**:
     - **Pooled connection** (dùng cho `DATABASE_URL`):
       ```text
       postgresql://[user]:[password]@[endpoint]-pooler.[region].aws.neon.tech/[dbname]?sslmode=require
       ```
     - **Direct connection** (dùng cho `DIRECT_URL`):
       ```text
       postgresql://[user]:[password]@[endpoint].[region].aws.neon.tech/[dbname]?sslmode=require
       ```

---

## 3. Bước 2: Cấu hình Môi trường Local với Neon

Tạo hoặc cập nhật file `.env` trên máy của bạn (chỉ dùng ở local, **không** commit vào git):

```env
# Neon Pooled Connection
DATABASE_URL="postgresql://user:password@ep-sample-pooler.us-east-2.aws.neon.tech/neondb?sslmode=require"

# Neon Direct Connection (cho migrations)
DIRECT_URL="postgresql://user:password@ep-sample.us-east-2.aws.neon.tech/neondb?sslmode=require"

# AI Provider mặc định
DEFAULT_AI_PROVIDER="gemini"

# (Tùy chọn) Khóa API AI
GEMINI_API_KEY="AIzaSy..."
OPENAI_API_KEY=""
ANTHROPIC_API_KEY=""
```

---

## 4. Bước 3: Chạy Prisma Migration lên Neon Database

Từ terminal máy local:

```bash
# 1. Cài đặt dependencies
npm install

# 2. Sinh Prisma Client cho PostgreSQL
npx prisma generate

# 3. Áp dụng migration vào Neon Database
npx prisma migrate deploy

# 4. (Tùy chọn) Nạp dữ liệu mẫu ban đầu (Visual Odometry & Camera Coordinates)
npm run prisma:seed
```

> [!TIP]
> Lệnh `prisma migrate deploy` sử dụng các file SQL nằm trong thư mục [`prisma/migrations/`](file:///home/thanh-nam/Session_report/prisma/migrations/) để khởi tạo toàn bộ bảng, khóa chính, khóa ngoại và chỉ mục (indexes) trên Neon PostgreSQL mà không làm mất dữ liệu hiện có.

---

## 5. Bước 4: Deploy lên Vercel

### Cách 1: Deploy qua Vercel Dashboard (Khuyến nghị)

1. Đẩy mã nguồn dự án lên GitHub / GitLab / Bitbucket của bạn:
   ```bash
   git init
   git add .
   git commit -m "feat: migrate to Neon PostgreSQL and prepare Vercel deployment"
   git branch -M main
   git remote add origin https://github.com/your-username/your-repo.git
   git push -u origin main
   ```

2. Truy cập [https://vercel.com](https://vercel.com) và nhấn **"Add New..." → "Project"**.
3. Import repository bạn vừa tạo.
4. Tại phần **Configure Project**:
   - **Framework Preset:** `Next.js` (Vercel tự nhận diện).
   - **Root Directory:** `./`
   - **Build Command:** `npm run build` (hoặc để mặc định, Next.js sẽ tự động chạy `prisma generate && next build`).
   - **Output Directory:** `.next`
5. Mở rộng mục **Environment Variables** và thêm các biến sau:

| Tên biến (Variable Name) | Giá trị (Value) | Môi trường áp dụng |
|---|---|---|
| `DATABASE_URL` | Connection string Pooled từ Neon (`...-pooler...`) | Production, Preview, Development |
| `DIRECT_URL` | Connection string Direct từ Neon | Production, Preview, Development |
| `DEFAULT_AI_PROVIDER` | `gemini` (hoặc `builtin` / `openai` / `anthropic`) | Production, Preview, Development |
| `GEMINI_API_KEY` | Khóa API Gemini của bạn từ Google AI Studio | Production, Preview, Development |
| `OPENAI_API_KEY` | *(Tùy chọn)* Khóa API OpenAI | Production, Preview, Development |
| `ANTHROPIC_API_KEY` | *(Tùy chọn)* Khóa API Claude | Production, Preview, Development |

6. Nhấn **"Deploy"**. Vercel sẽ tự động build và cấp phát URL production (ví dụ: `https://your-journal.vercel.app`).

---

### Cách 2: Deploy bằng Vercel CLI

```bash
# Cài đặt Vercel CLI
npm i -g vercel

# Đăng nhập và link project
vercel link

# Thêm biến môi trường
vercel env add DATABASE_URL
vercel env add DIRECT_URL
vercel env add GEMINI_API_KEY

# Deploy lên Production
vercel --prod
```

---

## 6. Quản lý Migration khi có thay đổi Database trong tương lai

Khi bạn cần thêm trường hoặc bảng mới vào `schema.prisma`:

1. **Ở máy Development:**
   ```bash
   # Tạo migration mới
   npx prisma migrate dev --name add_new_feature
   ```
2. **Deploy lên Production:**
   Khi merge code vào `main`, trước khi Vercel build hoặc trong CI/CD, migration sẽ được deploy bằng:
   ```bash
   npx prisma migrate deploy
   ```

> [!CAUTION]
> **Quy tắc an toàn Database:**
> - Tuyệt đối **KHÔNG** chạy `npx prisma migrate reset` trên môi trường Production vì lệnh này sẽ xóa sạch dữ liệu.
> - `npm run prisma:seed` **KHÔNG** được thêm vào build script tự động của Vercel để tránh việc chèn lại dữ liệu mẫu sau mỗi lần deploy. Chỉ chạy seed thủ công khi khởi tạo database lần đầu nếu cần.

---

## 7. Xử lý sự cố thường gặp (Troubleshooting)

### 1. Lỗi kết nối `connection pool timeout` hoặc `too many connections`
- **Nguyên nhân:** Dùng Direct URL thay vì Pooled URL trong môi trường Serverless của Vercel.
- **Khắc phục:** Đảm bảo `DATABASE_URL` trên Vercel chứa endpoint có tiền tố `-pooler` và tham số `?sslmode=require`.

### 2. Lỗi `PrismaClientInitializationError: Can't reach database server`
- **Nguyên nhân:** Neon Database đang ở trạng thái Scale-to-Zero (tự động ngủ sau 5 phút không hoạt động) hoặc chuỗi kết nối sai thông tin.
- **Khắc phục:** Neon sẽ tự động thức dậy trong vòng < 500ms khi có kết nối đầu tiên. Kiểm tra lại username, password trong `DATABASE_URL`.

### 3. Ollama không phản hồi trên Vercel
- **Giải thích:** Ollama chạy trên máy local (`http://localhost:11434`), không thể truy cập từ serverless của Vercel trên đám mây.
- **Khắc phục:** Trên Vercel, sử dụng **Google Gemini** (miễn phí qua Google AI Studio), **OpenAI**, **Anthropic Claude**, hoặc **Built-in Assistant**.
