# 🚀 AI Challenge 2026 - Multimedia Search Engine

**Đơn vị / Đội thi:** Nhóm PTTT - Đại học Công nghệ Đồng Nai (DNTU)

Mã nguồn hệ thống Trợ lý ảo thông minh hỗ trợ phân tích và truy xuất thông tin chuyên sâu trong dữ liệu lớn multimedia (Lifelog Search Challenge & Video Browser Showdown).

## 🧩 1. Sơ đồ Kiến trúc Hệ thống (System Architecture)

Hệ thống sử dụng mô hình Hybrid Database, kết hợp giữa tìm kiếm vector không gian đa chiều (AI Embeddings) và truy vấn siêu dữ liệu qua PostgreSQL + pgvector.

```mermaid
graph TD
    %% Khối Người dùng
    User((Người dùng)) -->|Nhập Query| UI[Next.js Frontend / Dashboard]
    
    %% Khối Xử lý Web & API
    UI -->|POST /api/search| API{Next.js Backend Route: /api/search}
    API -->|"Chuyển Text thành Vector"| Model_Text["Xenova/all-MiniLM-L6-v2 (Transformers.js)"]
    Model_Text -->|"Vector 384 chiều"| API
    
    %% Khối Cơ sở dữ liệu
    API -->|Truy vấn Cosine Similarity| DB[(PostgreSQL + pgvector)]
    
    %% Khối Xử lý Dữ liệu Offline (AI Pipeline)
    Data[Dữ liệu Video Thô] -->|Đầu vào| Pipeline(Python OpenCV + CLIP Pipeline)
    Pipeline -->|Cắt Khung hình & Lưu ảnh| Storage[Thư mục: public/frames]
    Pipeline -->|Chạy CLIP Model| Model_Img[OpenAI CLIP ViT-B/32]
    Model_Img -->|Lưu Vector 512 chiều & Object Detection| DB
    
    %% Trả kết quả
    DB -->|Danh sách khung hình, Objects & Video Metadata| API
    API -->|Trả JSON| UI
    Storage -.->|Hiển thị Thumbnail tĩnh| UI
```

**Luồng xử lý tìm kiếm:**
1. Người dùng nhập câu truy vấn (mô tả cảnh, đồ vật, hành động)
2. Frontend gửi request đến `/api/search`
3. API dùng mô hình **Xenova/all-MiniLM-L6-v2** (chạy local thông qua Transformers.js) để chuyển câu truy vấn thành vector embedding 384 chiều
4. Thực hiện truy vấn **Cosine Similarity** (`<=>` operator) trên database PostgreSQL với extension pgvector
5. Trả về top 20 kết quả khớp nhất kèm thông tin video, timestamp, và danh sách objects được phát hiện trong khung hình

## 📁 2. Cấu trúc Thư mục Code (Directory Structure)

```text
ai-challenge-2026/
├── app/                          # Chứa toàn bộ giao diện và API Backend (Next.js App Router)
│   ├── layout.tsx                # Layout tổng của ứng dụng (gradient background, global styles)
│   ├── page.tsx                  # Giao diện Dashboard tìm kiếm hiển thị kết quả dạng lưới
│   └── api/
│       ├── agent/
│       │   └── route.ts          # API Agent fallback (trả về query gốc, không cần API key)
│       └── search/
│           └── route.ts          # API tìm kiếm vector - lõi xử lý embedding & truy vấn
├── prisma/               
│   └── schema.prisma             # Cấu trúc bảng Database (pgvector, ObjectInFrame, ObjectCategory enum)
├── public/frames/                # Nơi lưu trữ ảnh thumbnail cắt ra từ video (videoId/timestamp.jpg)
├── process_video.py              # Script Python xử lý video (OpenCV + CLIP) - cần cập nhật cho schema mới
├── docker-compose.yml            # File khởi tạo Database PostgreSQL + pgvector (ankane/pgvector)
├── .env.local                    # Biến môi trường (DATABASE_URL, không cần LLM API Key)
├── package.json                  # Quản lý thư viện Node.js
├── tsconfig.json                 # Cấu hình TypeScript
├── next.config.mjs               # Cấu hình Next.js
├── TODO.md                       # Checklist công việc
└── README.md                     # Tài liệu dự án (file này)
```

## ⚙️ 3. Yêu cầu Hệ thống (Prerequisites)

Để chạy được toàn bộ hệ thống trên môi trường Local, máy tính cần cài đặt sẵn:
-   **Node.js**: Phiên bản 18+ (Khuyến nghị Node 20).
-   **Python**: Phiên bản 3.9+ (Dành cho AI Pipeline xử lý video).
-   **Docker & Docker Compose**: Để chạy cơ sở dữ liệu PostgreSQL.
-   **Git**: Để quản lý phiên bản.

> **Lưu ý:** Hệ thống **không yêu cầu** API Key từ OpenAI/Gemini cho hoạt động tìm kiếm cơ bản. API Agent hiện tại hoạt động như một fallback đơn giản.

---

## 🚀 4. Hướng dẫn Cài đặt & Khởi chạy (Dành cho Developer)

Quá trình khởi chạy được chia làm 3 khối chính: Thiết lập Database, Xử lý AI, và Chạy ứng dụng Web.

### Khối 1: Khởi động Cơ sở dữ liệu
1.  Cài đặt các thư viện Node.js cần thiết:
    ```bash
    npm install
    ```
2.  Khởi chạy Container PostgreSQL đã tích hợp sẵn `pgvector`:
    ```bash
    docker-compose up -d
    ```
3.  **Cấu hình biến môi trường**: Tạo file `.env.local` ở thư mục gốc của dự án:
    ```env
    DATABASE_URL="postgresql://myuser:mypassword@localhost:5432/multimedia_db"
    ```
4.  **Đồng bộ cấu trúc bảng (Schema) vào Database thông qua Prisma**:
    ```bash
    npx prisma migrate dev
    ```
    *(Nếu cần reset dữ liệu: `npx prisma migrate reset`)*

### Khối 2: Xử lý dữ liệu Video đầu vào (AI Pipeline)
Hệ thống cần cắt video thành ảnh tĩnh, mã hóa thành vector và chạy Object Detection trước khi có thể tìm kiếm.
1.  Cài đặt các thư viện Python:
    ```bash
    pip install opencv-python torch transformers psycopg2 pgvector
    ```
2.  Đặt các video mẫu vào thư mục gốc của dự án.
3.  Mở file `process_video.py`, cấu hình lại đường dẫn file video và chạy script:
    ```bash
    python process_video.py
    ```
    *(**Lưu ý**: `process_video.py` hiện tại đang dùng schema cũ (cột `embedding`, `id` UUID). Cần cập nhật để tương thích với schema Prisma mới: dùng `clipEmbedding`, model `ObjectInFrame`, frame `id` Int autoincrement.)*

### Khối 3: Khởi chạy Giao diện Web (Next.js)
1.  Bật Server Development:
    ```bash
    npm run dev
    ```
2.  Mở trình duyệt và truy cập: [http://localhost:3001](http://localhost:3001)

---

## 🛠 5. Xử lý sự cố thường gặp (Troubleshooting)

-   **Lỗi `P1001: Can't reach database server`**: Kiểm tra file `.env.local`, đảm bảo cổng kết nối là `5432` và Docker Container `ai_challenge_db` đang ở trạng thái `Running`.
-   **VS Code báo đỏ file TypeScript**: 
    -   Nhấn `Ctrl + Shift + P` → Gõ `Restart TS Server`.
    -   Hoặc `Reload Window`.
-   **Lỗi Prisma Migration sau khi pull code mới**:
    -   Nếu gặp xung đột migration, chạy:
        ```bash
        npx prisma migrate reset
        ```
        Lệnh này sẽ xóa database và migration hiện có, tạo lại từ đầu. Sau đó chạy lại `process_video.py`.
-   **Lỗi khi build `@xenova/transformers`**: Do thư viện này sử dụng native addon (`.node`), cần import dynamic (`await import(...)`) thay vì static import. Code hiện tại đã xử lý việc này trong route handler.

## 🗄️ 6. Cấu trúc Database (Schema Overview)

```prisma
model Video {
  id        String       @id @default(cuid())
  title     String
  filePath  String?
  createdAt DateTime     @default(now())
  frames    VideoFrame[]
}

model VideoFrame {
  id            Int             @id @default(autoincrement())
  video         Video           @relation(fields: [videoId], references: [id], onDelete: Cascade)
  videoId       String
  timestamp     Float
  clipEmbedding Unsupported("vector(384)")?
  objects       ObjectInFrame[]
  metadata      Json?           @default("{}")
}

enum ObjectCategory {
  PERSON
  CAR
  ANIMAL
  FURNITURE
  ELECTRONICS
  OTHER
}

model ObjectInFrame {
  id         Int            @id @default(autoincrement())
  frame      VideoFrame     @relation(fields: [frameId], references: [id], onDelete: Cascade)
  frameId    Int
  label      String
  category   ObjectCategory @default(OTHER)
  confidence Float
  x_min      Float
  y_min      Float
  x_max      Float
  y_max      Float
}
```

## 👥 7. Thành viên Đội ngũ Phát triển

* Hoàng Phương Thảo
* Nguyễn Thuỳ Trang
* Nguyễn Lê Vĩnh Phúc
* Nguyễn Quốc Thành
