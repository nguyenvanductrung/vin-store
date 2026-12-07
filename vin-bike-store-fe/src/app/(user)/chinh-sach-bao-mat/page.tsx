"use client";

import Link from 'next/link';
import { useStoreConfig } from '@/providers/StoreConfigProvider';

export default function PrivacyPolicyPage() {
  const shop = useStoreConfig();
  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10 text-slate-800 sm:py-16">
      <article className="mx-auto max-w-4xl rounded-3xl border border-slate-200 bg-white px-5 py-8 shadow-sm sm:px-10 sm:py-12">
      <Link href="/" className="text-sm font-bold text-vf-blue hover:underline">← Về trang chủ</Link>
      <h1 className="mt-6 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">Quyền riêng tư</h1>
      <p className="mt-3 leading-7 text-slate-600">Thông tin dưới đây giải thích cách cửa hàng Xe Điện Phương Anh sử dụng dữ liệu khách gửi qua website.</p>

      <section className="mt-10 space-y-4 text-sm leading-7 text-slate-700 sm:text-base">
        <h2 className="text-xl font-extrabold text-slate-950">Thông tin được tiếp nhận</h2>
        <p>Khi gửi yêu cầu định giá, khách có thể cung cấp số điện thoại, dòng xe VinFast, năm xe, quãng đường đã đi, tình trạng, ghi chú và ảnh thực tế của xe. Không gửi ảnh giấy tờ tùy thân hoặc thông tin ngân hàng qua biểu mẫu này.</p>
      </section>
      <section className="mt-8 space-y-4 text-sm leading-7 text-slate-700 sm:text-base">
        <h2 className="text-xl font-extrabold text-slate-950">Mục đích và lưu trữ</h2>
        <p>Cửa hàng dùng các thông tin trên để xem xét yêu cầu thu xe, liên hệ khách và chuẩn bị tư vấn. Hồ sơ được lưu trong hệ thống quản lý của cửa hàng; ảnh được lưu tại dịch vụ lưu trữ ảnh mà cửa hàng cấu hình cho website.</p>
        <p>Website hiện chưa tự động xóa hồ sơ theo thời hạn. Nếu cần xem, sửa hoặc yêu cầu xử lý thông tin đã gửi, vui lòng liên hệ cửa hàng để được hỗ trợ.</p>
      </section>
      <section className="mt-8 space-y-4 text-sm leading-7 text-slate-700 sm:text-base">
        <h2 className="text-xl font-extrabold text-slate-950">Phân tích trải nghiệm website</h2>
        <p>Microsoft Clarity là tích hợp phân tích tùy chọn. Tích hợp chỉ hoạt động khi cấu hình Project ID, bật tính năng và cho phép domain tương ứng; mặc định của bản demo là tắt. Khi được bật, Clarity có thể ghi nhận lượt xem trang và tương tác trên khu vực khách hàng.</p>
        <p>Ứng dụng không gửi số điện thoại, ghi chú, tên tệp ảnh hay nội dung hồ sơ định giá dưới dạng sự kiện tùy chỉnh; biểu mẫu định giá được đánh dấu che nội dung. Microsoft có thể xử lý cookie và tín hiệu phiên theo cấu hình dự án Clarity và khu vực truy cập.</p>
        <p>Để tìm hiểu cách Microsoft xử lý dữ liệu, vui lòng xem <a className="font-semibold text-vf-blue hover:underline" href="https://privacy.microsoft.com/privacystatement" target="_blank" rel="noreferrer">Tuyên bố quyền riêng tư của Microsoft</a>.</p>
      </section>
      <section className="mt-8 space-y-4 text-sm leading-7 text-slate-700 sm:text-base">
        <h2 className="text-xl font-extrabold text-slate-950">Liên hệ</h2>
        <p>{[shop.name, shop.address].filter(Boolean).join(' · ')}</p>
        {shop.phone && <p>Hotline: <a className="font-semibold text-vf-blue hover:underline" href={shop.phoneHref}>{shop.phone}</a></p>}
      </section>
      </article>
    </main>
  );
}
