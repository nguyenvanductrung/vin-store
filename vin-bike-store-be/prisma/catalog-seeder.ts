import type { PrismaClient } from '@prisma/client';
import { VINFAST_CATALOG } from './vinfast-catalog';
import { seedBaseMotorcycleColors } from './color-seeder';

export async function seedVinFastCatalog(prisma: PrismaClient) {
  for (const bike of VINFAST_CATALOG) {
    const base = await prisma.baseMotorcycle.upsert({
      where: { slug: `vinfast-${bike.slug}` },
      update: {
        name: bike.name,
        brand: 'VinFast',
        segment: bike.segment,
        ...(bike.batteryType ? { battery_type: bike.batteryType } : {}),
      },
      create: {
        name: bike.name,
        slug: `vinfast-${bike.slug}`,
        brand: 'VinFast',
        segment: bike.segment,
        battery_type: bike.batteryType,
      },
    });

    const priceDescription = bike.priceBasis === 'manufacturer-starting-price'
      ? 'Giá hiển thị là giá khởi điểm tham khảo từ website VinFast; cấu hình pin, màu xe, giá chốt và thời gian nhận cần được cửa hàng xác nhận.'
      : 'Giá hiển thị là mức tham khảo ở cấu hình kèm pin; vui lòng liên hệ cửa hàng để xác nhận giá, màu xe và thời gian nhận tại thời điểm đặt.';

    await prisma.motorcycle.upsert({
      where: { slug: `vinfast-${bike.slug}` },
      // Preserve inventory and any later price/image edits made by the shop.
      update: { base_motorcycle_id: base.id },
      create: {
        sku: `BIKE-CAT-${bike.slug.toUpperCase()}`,
        name: bike.name,
        slug: `vinfast-${bike.slug}`,
        type: 'new',
        year: bike.slug === 'feliz-2025' ? 2025 : 2026,
        color: bike.color ?? 'Đang cập nhật',
        price: bike.price,
        battery_option: bike.priceBasis === 'includes-battery' ? 'Kèm pin' : 'Giá từ VinFast',
        license_required: bike.licenseRequired,
        base_motorcycle_id: base.id,
        stock_status: 'available',
        description: `${priceDescription} Đây là mẫu xe trong danh mục; số lượng 0 nghĩa là cửa hàng chưa khai báo xe có sẵn. Có thể liên hệ để kiểm tra khả năng đặt xe từ đại lý.`,
        images: [bike.image],
        is_featured: bike.featured,
      },
    });
  }

  const colors = await seedBaseMotorcycleColors(prisma, { apply: true });
  console.log(`Đã đồng bộ ${VINFAST_CATALOG.length} mẫu xe VinFast; thêm ${colors.colors_added} màu, giữ ${colors.colors_preserved} màu đã có.`);
}
