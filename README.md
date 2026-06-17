# 🚀 AI Challenge 2026 - Multimedia Search Engine

**Đơn vị / Đội thi:** Nhóm PTTT - Đại học Công nghệ Đồng Nai (DNTU)

Mã nguồn hệ thống Trợ lý ảo thông minh hỗ trợ phân tích và truy xuất thông tin chuyên sâu trong dữ liệu lớn multimedia (Lifelog Search Challenge & Video Browser Showdown).

## 🧩 1. Sơ đồ Kiến trúc Hệ thống (System Architecture)

Hệ thống được thiết kế theo mô hình Hybrid Database, kết hợp giữa tìm kiếm siêu dữ liệu tĩnh và tìm kiếm vector không gian đa chiều (AI Embeddings).

```mermaid
graph TD
    %% Khối Người dùng
    User((Người dùng)) -->|Nhập Query / Bấm chọn| UI[Next.js Frontend / Dashboard]
    
    %% Khối Xử lý Web & API
    UI -->|API POST /api/search| API{Next.js Backend Route}
    API -->|Chuyển Text thành Vector| Model_Text[HuggingFace all-MiniLM]
    Model_Text -->|Vector Đầu ra| API
    
    %% Khối Cơ sở dữ liệu
    API -->|Truy vấn Cosine Similarity| DB[(PostgreSQL + pgvector)]
    
    %% Khối Xử lý Dữ liệu Offline (AI Pipeline)
    Data[Dữ liệu Video Thô] -->|Đầu vào| Pipeline(Python OpenCV Pipeline)
    Pipeline -->|Cắt Khung hình & Lưu ảnh| Storage[Thư mục: public/frames]
    Pipeline -->|Chạy mô hình AI| Model_Img[OpenAI CLIP Model]
    Model_Img -->|Lưu Vector 512 chiều| DB
    
    %% Trả kết quả
    DB -->|Danh sách khung hình & Metadata| API
    API -->|Trả JSON| UI
    Storage -.->|Hiển thị Thumbnail tĩnh| UI
```

## 📁 2. Cấu trúc Thư mục Code (Directory Structure)

```text
ai-challenge-2026/
├── app/                  # Chứa toàn bộ giao diện và API Backend (Next.js App Router)
│   ├── api/search/       # API xử lý tìm kiếm và chuyển đổi text -> vector
│   ├── layout.tsx        # Layout tổng của ứng dụng
│   └── page.tsx          # Giao diện Dashboard hiển thị kết quả dạng lưới
├── prisma/               
│   └── schema.prisma     # Cấu trúc bảng Database (Bật sẵn pgvector extension)
├── public/frames/        # Nơi lưu trữ ảnh thumbnail cắt ra từ video
├── process_video.py      # Script Python chạy mô hình AI để xử lý video đầu vào
├── docker-compose.yml    # File khởi tạo Database PostgreSQL + pgvector
├── .env                  # Biến môi trường (Chứa chuỗi kết nối Database)
├── package.json          # Quản lý thư viện Node.js
└── README.md             # Tài liệu dự án
```

## ⚙️ 3. Yêu cầu Hệ thống (Prerequisites)

Để chạy được toàn bộ hệ thống trên môi trường Local, máy tính cần cài đặt sẵn:
- **Node.js**: Phiên bản 18+ (Khuyến nghị Node 20).
- **Python**: Phiên bản 3.9+ (Dành cho AI Pipeline).
- **Docker & Docker Compose**: Để chạy cơ sở dữ liệu PostgreSQL.
- **Git**: Để quản lý phiên bản.

---

## 🚀 4. Hướng dẫn Cài đặt & Khởi chạy (Dành cho Developer)

Quá trình khởi chạy được chia làm 3 khối chính: Thiết lập Database, Xử lý AI, và Chạy ứng dụng Web.

### Khối 1: Khởi động Cơ sở dữ liệu
1. Cài đặt các thư viện Node.js cần thiết:
   ```bash
   npm install
   ```
2. Khởi chạy Container PostgreSQL đã tích hợp sẵn `pgvector`:
   ```bash
   docker-compose up -d
   ```
3. Đẩy cấu trúc bảng (Schema) vào Database thông qua Prisma:
   ```bash
   npx prisma migrate dev --name init_db
   ```

### Khối 2: Xử lý dữ liệu Video đầu vào (AI Pipeline)
Hệ thống cần cắt video thành ảnh tĩnh và mã hóa thành các Vector trước khi web có thể tìm kiếm.
1. Cài đặt các thư viện Python:
   ```bash
   pip install opencv-python torch transformers psycopg2 pgvector
   ```
2. Đặt các video mẫu vào thư mục gốc của dự án.
3. Mở file `process_video.py`, cấu hình lại đường dẫn file video và chạy script:
   ```bash
   python process_video.py
   ```
   *(Script sẽ tự động cắt khung hình, đưa qua mô hình CLIP, lưu vector vào Database và lưu ảnh vào thư mục `public/frames/`)*.

### Khối 3: Khởi chạy Giao diện Web (Next.js)
1. Bật Server Development:
   ```bash
   npm run dev
   ```
2. Mở trình duyệt và truy cập: [http://localhost:3000](http://localhost:3000)

---

## 🛠 5. Xử lý sự cố thường gặp (Troubleshooting)

- **Lỗi `P1001: Can't reach database server`**: Kiểm tra lại file `.env` xem cổng kết nối đã chuẩn là `5432` chưa, và đảm bảo Docker Container `ai_challenge_db` đang ở trạng thái `Running`.
- **VS Code báo đỏ file `tsconfig.json` hoặc file Typescript**: 
  - Nhấn `Ctrl + Shift + P` -> Gõ `Restart TS Server`.
  - Hoặc khởi động lại VS Code bằng lệnh `Reload Window`.

## 👥 6. Thành viên Đội ngũ Phát triển

* Hoàng Phương Thảo
* Nguyễn Thuỳ Trang
* Nguyễn Lê Vĩnh Phúc
* Nguyễn Quốc Thành