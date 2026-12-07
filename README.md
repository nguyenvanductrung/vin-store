# VinStore BTL

Website mẫu giới thiệu và quản lý cửa hàng xe máy điện. Dự án gồm giao diện khách hàng, khu vực quản trị và REST API; dữ liệu được lưu trong PostgreSQL local.

## Công nghệ

- Frontend: Next.js 16, React 19, TypeScript, Tailwind CSS 4.
- Backend: NestJS 12, TypeScript, Prisma 5.
- Cơ sở dữ liệu: PostgreSQL 16.
- Môi trường local: Docker Compose.

## Chức năng hiện có

- Xem danh sách xe máy điện mới, xe đã qua sử dụng và phụ kiện; xem chi tiết, màu sắc và thông tin giá.
- Gửi yêu cầu định giá xe cũ kèm ảnh.
- Xem tin tức và bài hướng dẫn.
- Quản trị danh mục xe, phụ kiện, bài viết, yêu cầu định giá và cấu hình cửa hàng.
- Tải ảnh lên thư mục local vin-bike-store-be/uploads.

Bản demo không tích hợp SMTP/email hay thanh toán trực tuyến. Tích hợp Microsoft Clarity là tùy chọn và mặc định tắt. Dữ liệu giá, bài viết và danh mục khởi tạo chỉ dùng để minh họa; không dùng để xác nhận tồn kho hoặc giá bán thực tế.

## Yêu cầu môi trường

- Node.js 24.15 trở lên và npm 10 trở lên.
- Docker Desktop hoặc Docker Engine kèm Docker Compose v2.
- Cổng local 15432, 3001 và 3000 chưa được chương trình khác sử dụng.

## Cài đặt và chạy

Mở ba cửa sổ terminal tại thư mục gốc của repository.

### 1. Tạo file cấu hình và khởi động PostgreSQL

PowerShell:

~~~powershell
Copy-Item .env.example .env
Copy-Item vin-bike-store-be/.env.example vin-bike-store-be/.env
Copy-Item vin-bike-store-fe/.env.example vin-bike-store-fe/.env.local
docker compose up -d postgres
~~~

Các giá trị trong .env.example chỉ dành cho máy local. Nếu đổi thông tin PostgreSQL trong .env, hãy cập nhật DATABASE_URL trong vin-bike-store-be/.env cho khớp.

### 2. Cài đặt và khởi tạo backend

~~~powershell
Set-Location vin-bike-store-be
npm ci
npx prisma generate
npx prisma db push
npm run db:seed
npm run start:dev
~~~

API chạy tại http://localhost:3001/api; tài liệu Swagger ở http://localhost:3001/docs. Tài khoản quản trị được tạo từ ADMIN_USERNAME và ADMIN_PASSWORD trong file backend .env. Hãy đổi mật khẩu mẫu trước khi dùng trên máy có người khác truy cập.

### 3. Cài đặt và chạy frontend

Trong terminal thứ ba, từ thư mục gốc:

~~~powershell
Set-Location vin-bike-store-fe
npm ci
npm run dev
~~~

Mở http://localhost:3000. Trang quản trị ở /admin.

## Kiểm tra

Trong từng thư mục frontend/backend, các lệnh có sẵn:

~~~powershell
npm run lint
npm test       # backend
npm run build
~~~

Backend có thêm npm run test:e2e; lệnh này cần API và cơ sở dữ liệu local đã được chuẩn bị theo cấu hình test.

## Dữ liệu và tệp tải lên

npm run db:seed tạo tài khoản quản trị và dữ liệu danh mục/bài viết minh họa. Lệnh này ghi vào database được chỉ định bởi DATABASE_URL; chỉ chạy với database local của bản BTL. Ảnh tải lên được lưu trong vin-bike-store-be/uploads, thư mục này bị Git bỏ qua.

Không đưa dữ liệu khách hàng thật, ảnh giấy tờ, file .env, log hay bản dump database vào repository. Bản demo không yêu cầu dịch vụ storage bên ngoài. Không có cấu hình triển khai website trong repository này.
