"use client";

import Link from 'next/link';
import { useStoreConfig } from '@/providers/StoreConfigProvider';

export default function TermsPage() {
  const shop = useStoreConfig();
  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10 text-slate-800 sm:py-16">
      <article className="mx-auto max-w-4xl rounded-3xl border border-slate-200 bg-white px-5 py-8 shadow-sm sm:px-10 sm:py-12">
      <Link href="/" className="text-sm font-bold text-vf-blue hover:underline">← Về trang chủ</Link>
      <h1 className="mt-6 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">Thông tin mua bán và thu xe</h1>
      <p className="mt-3 leading-7 text-slate-600">Các thông tin này giúp khách nắm quy trình trước khi liên hệ cửa hàng.</p>

      <section className="mt-10 space-y-4 text-sm leading-7 text-slate-700 sm:text-base">
        <h2 className="text-xl font-extrabold text-slate-950">Xe mới và xe đã qua sử dụng</h2>
        <p>Cửa hàng kinh doanh xe máy điện VinFast. Giá và tình trạng từng xe được xác nhận lại với cửa hàng trước khi giao dịch; xe mới được bán theo mức giá đại lý tại thời điểm xác nhận.</p>
        <p>Ảnh xe cũ trên website cần thể hiện chính chiếc xe đang bán. Khách vui lòng xác nhận tình trạng, giấy tờ và khả năng giao xe trực tiếp với cửa hàng.</p>
      </section>
      <section className="mt-8 space-y-4 text-sm leading-7 text-slate-700 sm:text-base">
        <h2 className="text-xl font-extrabold text-slate-950">Thu cũ đổi mới</h2>
        <p>Cửa hàng chỉ xem xét thu xe VinFast có cà vẹt hoặc phiếu xuất xưởng. Xe không có giấy tờ không được nhận thu mua; xe còn phiếu xuất xưởng nhưng chưa ra biển vẫn có thể gửi yêu cầu.</p>
        <p>Định giá gửi qua website là bước tham khảo ban đầu. Mức thu cuối cùng được xác nhận sau khi cửa hàng kiểm tra xe và giấy tờ thực tế.</p>
      </section>
      <section className="mt-8 space-y-4 text-sm leading-7 text-slate-700 sm:text-base">
        <h2 className="text-xl font-extrabold text-slate-950">Thanh toán và tư vấn</h2>
        <p>Bản demo này không xử lý thanh toán, đặt cọc hoặc trả góp trực tuyến. Dữ liệu giá và tồn kho chỉ phục vụ minh họa.</p>
      </section>
      <section className="mt-8 space-y-4 text-sm leading-7 text-slate-700 sm:text-base">
        <h2 className="text-xl font-extrabold text-slate-950">Liên hệ</h2>
        <p>{[shop.name, shop.address, shop.openingHours].filter(Boolean).join(' · ')}</p>
        {shop.phone && <p>Hotline: <a className="font-semibold text-vf-blue hover:underline" href={shop.phoneHref}>{shop.phone}</a></p>}
      </section>
      </article>
    </main>
  );
}
