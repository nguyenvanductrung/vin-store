# VinStore BTL

Website demo bán xe máy điện VinFast, gồm danh mục công khai, khu vực khách hàng và trang quản trị. Bản BTL chạy độc lập với PostgreSQL local; thanh toán và email chỉ được mô phỏng trong dữ liệu demo.

## Công nghệ và chức năng

- Next.js 16, React 19, TypeScript, Tailwind CSS 4.
- NestJS 12, Prisma 5, PostgreSQL 16.
- Khách xem và tìm xe mới, xe đã qua sử dụng, phụ kiện; lọc danh mục, xem thông tin theo màu và pin.
- Đăng ký, đăng nhập, hồ sơ khách hàng; giỏ hàng, tạo đơn, lịch sử và hủy đơn khi còn chờ xác nhận.
- Quản trị danh mục, biến thể, tồn kho và lịch sử điều chỉnh; quản lý đơn hàng, tài khoản, yêu cầu định giá, tư vấn/lái thử, bài viết và cấu hình cửa hàng.
- Đặt cọc demo với kết quả thành công, thất bại hoặc hết hạn; báo cáo giá trị đơn và tiền cọc thành công theo giờ Việt Nam, có xuất CSV.
- Yêu cầu tư vấn/lái thử là luồng riêng với yêu cầu định giá xe cũ.

Không có kết nối ngân hàng, SMTP/email bên ngoài, cloud storage hay triển khai tự động. Thông tin danh mục/giá khởi tạo dùng để trình diễn, không xác nhận giá bán hoặc tồn kho thực tế.

## Yêu cầu môi trường

- Node.js 24 trở lên và npm 10 trở lên.
- Docker Desktop hoặc Docker Engine với Docker Compose v2.
- PostgreSQL local trên cổng `15432`; API dùng cổng `3001`; giao diện dùng cổng `3000`.

## Cài đặt lần đầu

Mở terminal PowerShell tại thư mục gốc repository:

```powershell
Copy-Item .env.example .env
Copy-Item vin-bike-store-be/.env.example vin-bike-store-be/.env
Copy-Item vin-bike-store-fe/.env.example vin-bike-store-fe/.env.local
docker compose up -d postgres
```

Các giá trị mẫu trong `.env.example` chỉ dành cho local. Cơ sở dữ liệu là `vin_store_btl` tại `127.0.0.1:15432`; giữ `DATABASE_URL` trong `vin-bike-store-be/.env` trỏ đúng database này. Không dùng tệp môi trường của hệ thống khác.

Khởi tạo backend và schema:

```powershell
Set-Location vin-bike-store-be
npm ci
npx prisma generate
npx prisma migrate deploy
npm run db:seed
npm run start:dev
```

`migrate deploy` tạo schema trống từ baseline và chạy các migration tiếp theo. `db:seed` có thể chạy lại; seed tạo một xe demo có một biến thể còn hàng và một biến thể hết hàng. Tài khoản lấy từ các biến `ADMIN_*` và `DEMO_*` trong backend `.env`; các email `.local`/`.invalid` và mật khẩu mẫu chỉ dùng trong database local. Đổi các mật khẩu mẫu trước khi dùng chung máy.

Mở terminal thứ hai:

```powershell
Set-Location vin-bike-store-fe
npm ci
npm run dev
```

Mở <http://localhost:3000>. API ở <http://localhost:3001/api>; Swagger ở <http://localhost:3001/docs>.

### Cơ sở dữ liệu BTL đã có từ checkout cũ

Chỉ áp dụng các bước này với database local riêng của bản BTL sau khi đã sao lưu. Không chạy với database product.

- Nếu database cũ đã chạy các migration `20260922000000` đến `20261204000000`, đánh dấu baseline mới đã có rồi triển khai migration tính năng:

  ```powershell
  npx prisma migrate resolve --applied 20260921000000_btl_baseline
  npx prisma migrate deploy
  ```

- Nếu database được tạo bằng `prisma db push` và chưa có lịch sử migration, đánh dấu baseline cùng các migration lịch sử đã có trong schema BTL hiện tại. Sau đó migration mới sẽ thêm các trường/bảng nghiệp vụ:

  ```powershell
  npx prisma migrate resolve --applied 20260921000000_btl_baseline
  npx prisma migrate resolve --applied 20260922000000_replace_installment_leads
  npx prisma migrate resolve --applied 20260923000000_tradein_documents_and_catalog_images
  npx prisma migrate resolve --applied 20260923010000_official_new_vinfast_catalog_prices
  npx prisma migrate resolve --applied 20260923020000_correct_vinfast_product_photos
  npx prisma migrate resolve --applied 20260927000000_add_current_vinfast_models
  npx prisma migrate resolve --applied 20261204000000_add_base_motorcycle_colors
  npx prisma migrate deploy
  ```

Nếu không chắc database BTL được tạo theo cách nào, tạo database local mới rồi chạy quy trình cài đặt lần đầu thay vì đánh dấu migration theo suy đoán.

## Tài khoản demo và thanh toán mô phỏng

Sau khi seed, mặc định `.env.example` tạo Admin `admin`, khách hàng `customer@vin-store.local` và Staff `staff@vin-store.local`; mật khẩu tương ứng nằm trong `vin-bike-store-be/.env`. Đăng nhập khách hàng tại `/tai-khoan/dang-nhap`, quản trị tại `/admin/login`.

Trong chi tiết đơn hàng đang chờ xác nhận, chọn Thành công, Thất bại hoặc Hết hạn để chạy callback mô phỏng. Server tự lấy số tiền cọc bằng 20% tổng đơn, kiểm tra chữ ký HMAC và chống ghi nhận lại callback. Không có tiền thật được chuyển. Email xác nhận được ghi thành trạng thái `SIMULATED` trong thông báo/outbox local.

## Kiểm tra

Trong `vin-bike-store-be`:

```powershell
npm run build
npm run lint
npm test
```

Trong `vin-bike-store-fe`:

```powershell
npm run build
npm run lint
npx tsc --noEmit
```

## Dữ liệu, tệp tải lên và sao lưu

Các lần seed chỉ ghi vào database trong backend `.env`. Ảnh tải lên ở `vin-bike-store-be/uploads`. Tệp `.env`, dependencies, `.next`, `dist`, log, upload và dump database không thuộc mã nguồn public.

Sao lưu database local BTL ra thư mục ngoài repository:

```powershell
$backupDir = Join-Path $env:USERPROFILE 'vin-store-btl-backups'
New-Item -ItemType Directory -Force -Path $backupDir | Out-Null
$backupFile = Join-Path $backupDir ("vin-store-btl-$(Get-Date -Format 'yyyyMMdd-HHmmss').dump")
docker exec vin-store-btl-postgres pg_dump -U vin_store_btl -Fc -d vin_store_btl -f /tmp/vin-store-btl.dump
docker cp vin-store-btl-postgres:/tmp/vin-store-btl.dump $backupFile
```

Phục hồi thử vào database mới trong cùng container BTL để giữ database hiện tại nguyên trạng:

```powershell
$restoreDb = 'vin_store_btl_restore'
docker exec vin-store-btl-postgres createdb -U vin_store_btl $restoreDb
docker cp $backupFile vin-store-btl-postgres:/tmp/vin-store-btl-restore.dump
docker exec vin-store-btl-postgres pg_restore -U vin_store_btl -d $restoreDb --no-owner --no-acl /tmp/vin-store-btl-restore.dump
```

Các lệnh ví dụ dùng user/database mặc định trong `.env.example`; điều chỉnh tên user nếu đã đổi cấu hình local. Chỉ dùng container và database BTL local. Không dùng dump, kết nối hoặc khôi phục vào hệ thống product. Tác vụ không tự triển khai website và không push mã nguồn.
