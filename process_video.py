import cv2
import torch
import psycopg2
import uuid
from transformers import CLIPProcessor, CLIPModel

# 1. Khởi tạo mô hình CLIP từ OpenAI
print("Đang tải mô hình AI...")
model_id = "openai/clip-vit-base-patch32"
processor = CLIPProcessor.from_pretrained(model_id)
model = CLIPModel.from_pretrained(model_id)

# 2. Kết nối tới PostgreSQL
conn = psycopg2.connect("postgresql://myuser:mypassword@localhost:5432/multimedia_db")
cursor = conn.cursor()

def process_video(video_path, video_title):
    # Tạo Video ID mới và lưu vào bảng Video
    video_id = str(uuid.uuid4())
    cursor.execute(
        "INSERT INTO \"Video\" (id, title, \"filePath\") VALUES (%s, %s, %s)", 
        (video_id, video_title, video_path)
    )
    
    # Mở video bằng OpenCV
    cap = cv2.VideoCapture(video_path)
    fps = cap.get(cv2.CAP_PROP_FPS)
    frame_interval = int(fps) # Trích xuất 1 khung hình mỗi giây
    
    count = 0
    print(f"Bắt đầu xử lý video: {video_title}")
    
    while cap.isOpened():
        ret, frame = cap.read()
        if not ret:
            break
        
        # Chỉ lấy frame mỗi đúng 1 giây
        if count % frame_interval == 0:
            timestamp = count / fps
            
            # Đổi hệ màu từ BGR (OpenCV) sang RGB (Mô hình CLIP cần)
            frame_rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
            
            # Cho AI "nhìn" hình ảnh và chuyển thành Vector 512 chiều
            inputs = processor(images=frame_rgb, return_tensors="pt")
            with torch.no_grad():
                image_features = model.get_image_features(**inputs)
            
            embedding = image_features[0].numpy().tolist()
            
            # Lưu Vector và siêu dữ liệu vào bảng VideoFrame
            frame_id = str(uuid.uuid4())
            cursor.execute(
                "INSERT INTO \"VideoFrame\" (id, \"videoId\", timestamp, embedding) VALUES (%s, %s, %s, %s::vector)",
                (frame_id, video_id, timestamp, embedding)
            )
            print(f"Đã trích xuất & mã hóa frame tại giây thứ {timestamp:.1f}")
            
        count += 1

    # Lưu thay đổi và dọn dẹp
    conn.commit()
    cap.release()
    print("Hoàn tất xử lý video! Dữ liệu đã nằm trong Database.")

# Bỏ comment 2 dòng dưới và thay bằng file video của em để chạy thử
# video_file = "test.mp4" 
# process_video(video_file, "Video Thử Nghiệm 1")