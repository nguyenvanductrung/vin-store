import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import { seedVinFastCatalog } from './catalog-seeder';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Bắt đầu tạo dữ liệu (Seeding database)...');

  const adminUsername = process.env.ADMIN_USERNAME?.trim();
  const adminPassword = process.env.ADMIN_PASSWORD;
  if (adminUsername && adminPassword) {
    if (adminPassword.length < 16 || /^(admin123|change-me|replace-with|your-password)/i.test(adminPassword)) {
      throw new Error('ADMIN_PASSWORD must be a unique password with at least 16 characters.');
    }
    const hashedPassword = await bcrypt.hash(adminPassword, 10);
    await prisma.adminUser.upsert({
      where: { username: adminUsername },
      update: { password: hashedPassword },
      create: { username: adminUsername, password: hashedPassword },
    });
    console.log(`✅ Tạo/cập nhật tài khoản Admin: ${adminUsername}`);
  } else {
    console.warn('⚠️ Bỏ qua tạo Admin: hãy cấu hình ADMIN_USERNAME và ADMIN_PASSWORD an toàn.');
  }

  await seedVinFastCatalog(prisma);

  const phuKien = [
    { name: 'Sạc điện tiêu chuẩn 400W', slug: 'sac-dien-tieu-chuan-400w', category: 'Sạc', price: 1200000, quantity: 15, description: 'Sạc pin chính hãng công suất 400W dùng cho xe Feliz S, Evo200.', images: ['https://shop.vinfastauto.com/on/demandware.static/-/Sites-app_vinfast_vn-Library/vi_VN/dw69a2123d/images/PDP/phukien/sac-400w.png'] },
    { name: 'Sạc điện nhanh 1000W', slug: 'sac-dien-nhanh-1000w', category: 'Sạc', price: 2500000, quantity: 8, description: 'Sạc pin nhanh chính hãng công suất 1000W dùng cho dòng xe cao cấp.', images: ['https://shop.vinfastauto.com/on/demandware.static/-/Sites-app_vinfast_vn-Library/vi_VN/dw69a2123d/images/PDP/phukien/sac-1000w.png'] },
    { name: 'Pin LFP VinFast Evo200', slug: 'pin-lfp-vinfast-evo200', category: 'Pin', price: 19900000, quantity: 5, description: 'Pin LFP thế hệ mới cho Evo200, an toàn, chống cháy nổ.', images: ['https://shop.vinfastauto.com/on/demandware.static/-/Sites-app_vinfast_vn-Library/vi_VN/dw69a2123d/images/PDP/phukien/pin-lfp.png'] },
    { name: 'Pin LFP VinFast Feliz S', slug: 'pin-lfp-vinfast-feliz-s', category: 'Pin', price: 19900000, quantity: 10, description: 'Pin LFP tiêu chuẩn cho dòng Feliz S.', images: ['https://shop.vinfastauto.com/on/demandware.static/-/Sites-app_vinfast_vn-Library/vi_VN/dw69a2123d/images/PDP/phukien/pin-lfp.png'] },
    { name: 'Thảm lót sàn cao su 3D Evo200', slug: 'tham-lot-san-cao-su-3d-evo200', category: 'Thảm xe', price: 250000, quantity: 50, description: 'Thảm lót sàn chống trượt, dễ dàng vệ sinh cho Evo200.', images: ['https://shop.vinfastauto.com/on/demandware.static/-/Sites-app_vinfast_vn-Library/vi_VN/dw69a2123d/images/PDP/phukien/tham.png'] },
    { name: 'Thảm lót sàn nỉ Vento S', slug: 'tham-lot-san-ni-vento-s', category: 'Thảm xe', price: 350000, quantity: 20, description: 'Thảm lót sàn nỉ cao cấp cho Vento S, êm ái sang trọng.', images: ['https://shop.vinfastauto.com/on/demandware.static/-/Sites-app_vinfast_vn-Library/vi_VN/dw69a2123d/images/PDP/phukien/tham.png'] },
    { name: 'Baga chở hàng gắn sau', slug: 'baga-cho-hang-gan-sau', category: 'Khác', price: 450000, quantity: 30, description: 'Baga thép không gỉ gắn sau xe, phù hợp chở hàng.', images: ['https://shop.vinfastauto.com/on/demandware.static/-/Sites-app_vinfast_vn-Library/vi_VN/dw69a2123d/images/PDP/phukien/baga.png'] },
  ];

  for (const accessory of phuKien) {
    await prisma.accessory.upsert({
      where: { slug: accessory.slug },
      update: accessory,
      create: accessory,
    });
  }

  console.log(`✅ Đã tạo/cập nhật ${phuKien.length} phụ kiện`);
  console.log('\n🎉 Seed danh mục VinFast hoàn tất thành công!');
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
