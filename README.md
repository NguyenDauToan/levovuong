# node-backend-starter

Starter backend with **Express**, **CORS**, **dotenv**, **morgan**, and **nodemon**.

## Cách chạy (Windows/macOS/Linux)

```bash
# 1) Giải nén thư mục này
# 2) Cài dependency
npm install

# 3) Tạo file .env (sao chép từ .env.example nếu muốn)
cp .env.example .env   # Trên Windows PowerShell: copy .env.example .env

# 4) Chạy dev với hot reload
npm run dev

# 5) Build & chạy production (đơn giản là chạy trực tiếp vì code JS thuần)
npm start
```

Server mặc định chạy tại: `http://localhost:3000`  
Có sẵn 2 endpoint cơ bản:
- `GET /` — trả về thông tin service
- `GET /health` — kiểm tra tình trạng ứng dụng

## Cấu trúc thư mục

```
node-backend-starter/
├─ src/
│  ├─ server.js
│  ├─ routes/
│  │  ├─ index.js
│  │  └─ health.js
│  └─ middleware/
│     └─ errorHandler.js
├─ .env.example
├─ .gitignore
├─ package.json
└─ README.md
```

## Ghi chú về PowerShell "running scripts is disabled"
Nếu gặp lỗi kiểu:
```
npm : File C:\Program Files\nodejs\npm.ps1 cannot be loaded because running scripts is disabled...
```
Bạn có thể chạy PowerShell **với quyền Administrator** và gõ:
```
Set-ExecutionPolicy -Scope CurrentUser RemoteSigned
```
Sau đó mở cửa sổ PowerShell mới và chạy lại `npm install`.
(hoặc dùng Command Prompt / Git Bash để tránh lỗi chính sách thực thi)