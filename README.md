# Personal Continuous Work Journal App

Ứng dụng nhật ký công việc & học tập liên tục cá nhân (**Personal Continuous Work Memory**), tích hợp AI Chat giải quyết Issue theo ngữ cảnh làm việc phân cấp: **Month → Week → Day → Session → Issue → AI Chat Thread**.

Ứng dụng được xây dựng tối ưu cho việc deploy lên **Vercel** và **Neon Serverless PostgreSQL**.

---

## 🌟 Tính năng nổi bật

1. **Liên kết Session liên tục (Continuous Session Chain)**:
   - Mỗi Session tự động nhận diện và trỏ tới Session gần nhất trước đó (`previous_session_id`), kể cả khi nằm ở hai ngày hoặc hai tuần khác nhau.
   - Hiển thị liên kết `← Previous Session (Morning Session - 25/08)` trên giao diện.
   - Nút **"Kế thừa từ Session trước (Continue from Previous)"** hỗ trợ chuyển giao task chưa xong hoặc issue đang mở với các tùy chọn: `[Tiếp tục làm]`, `[Đánh dấu Xong]`, `[Chuyển sang Session này]`, `[Bỏ qua]`.

2. **Cấu trúc phân cấp 5 tầng (Hierarchical Workspace)**:
   - **Month Workspace**: Mục tiêu tháng, tổng kết kết quả, thống kê toàn diện, danh sách các tuần.
   - **Weekly Workspace**: Mục tiêu tuần, tổng kết tuần, lịch trình theo ngày, thống kê số phiên và issue.
   - **Daily Report**: Tổng kết ngày trước (Yesterday), Kế hoạch hôm nay (Today Plan), Danh sách các phiên (Morning, Afternoon, Evening...), Tổng hợp Issues, Đánh giá cuối ngày (Daily Summary).
   - **Session**: Tên phiên, thời gian, ngữ cảnh buổi trước, kế hoạch buổi này, danh sách task con với checklist tiến độ, danh sách issue, tổng kết kết quả.
   - **Issue & AI Chat**: Mỗi issue có trạng thái riêng (`OPEN`, `INVESTIGATING`, `SOLVED`, `CLOSED`), và phòng chat AI độc lập.

3. **AI Pair-Programming & AI Context Builder**:
   - Tự động trích xuất và cô đọng ngữ cảnh (Current Session, Previous Session highlights, Today Plan, Issue details, Related issues) gửi cho AI.
   - Hỗ trợ đổi Provider linh hoạt trong giao diện: **Google Gemini**, **OpenAI GPT-4o**, **Anthropic Claude**, **Ollama (Local LLM)** và **Built-in Assistant (Chạy offline 100% không cần API key)**.
   - Nút 1-click **"Lưu giải pháp & Đánh dấu Solved"** tự động cập nhật issue.

4. **Tìm kiếm toàn cục (Global Search - ⌘K / Ctrl+K)**:
   - Tìm kiếm tức thì trong Sessions, Issues, Daily Reports, và nội dung chat AI (hỗ trợ case-insensitive trên PostgreSQL).

5. **Giao diện hiện đại & Tinh gọn (ChatGPT + Notion + Journal)**:
   - Sidebar phân cấp cây thư mục thông minh (Month → Week → Day → Session).
   - Chế độ Sáng/Tối (Light/Dark mode) tự động lưu tùy chọn.
   - Split pane chat bên phải thuận tiện vừa làm việc vừa hỏi đáp AI.

---

## 🛠️ Công nghệ sử dụng (Tech Stack)

- **Frontend & Server:** [Next.js 14](https://nextjs.org/) (App Router), React 18, TypeScript, Tailwind CSS, Lucide Icons.
- **ORM:** [Prisma ORM](https://www.prisma.io/) với PostgreSQL adapter.
- **Production Database:** [Neon Serverless PostgreSQL](https://neon.tech/) (Connection Pooling & Direct URL support).
- **Deployment:** [Vercel](https://vercel.com/) Edge & Serverless Functions.
- **AI Integrations:** Google Gemini API, OpenAI API, Anthropic Claude API, Ollama (Local), Built-in AI Engine.

---

## 🚀 Khởi chạy ở Local Development

### 1. Cài đặt dependencies
```bash
npm install
```

### 2. Cấu hình biến môi trường
Sao chép `.env.example` thành `.env`:
```bash
cp .env.example .env
```
Điền `DATABASE_URL` (PostgreSQL từ Neon hoặc PostgreSQL local) và `DIRECT_URL`.

### 3. Đồng bộ Database & Seed
```bash
# Áp dụng migrations
npx prisma migrate deploy

# (Tùy chọn) Nạp dữ liệu mẫu ban đầu
npm run prisma:seed
```

### 4. Khởi chạy Development Server
```bash
npm run dev
```
Mở trình duyệt tại: **http://localhost:3000**

---

## 🌐 Hướng dẫn Deploy lên Vercel + Neon

Xem hướng dẫn chi tiết từng bước trong file [DEPLOYMENT.md](file:///home/thanh-nam/Session_report/DEPLOYMENT.md).

Tóm tắt nhanh:
1. Tạo project trên [Neon](https://neon.tech) và copy `DATABASE_URL` (Pooled) + `DIRECT_URL` (Direct).
2. Chạy `npx prisma migrate deploy` trên máy local để khởi tạo bảng trên Neon.
3. Import repo vào [Vercel](https://vercel.com) và thêm các biến môi trường (`DATABASE_URL`, `DIRECT_URL`, `GEMINI_API_KEY`).
4. Nhấn **Deploy**!
