import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🔄 Đang cập nhật ảnh mặc định cho xe và phụ kiện không có ảnh...');

  // Update Motorcycles
  const motorcycles = await prisma.motorcycle.findMany();
  let updatedMotos = 0;
  for (const moto of motorcycles) {
    await prisma.motorcycle.update({
      where: { id: moto.id },
      data: { images: ['/default-bike.png'] },
    });
    updatedMotos++;
  }

  // Update Accessories
  const accessories = await prisma.accessory.findMany();
  let updatedAccs = 0;
  for (const acc of accessories) {
    if (!acc.images || acc.images.length === 0) {
      await prisma.accessory.update({
        where: { id: acc.id },
        data: { images: ['/default-bike.png'] },
      });
      updatedAccs++;
    }
  }

  console.log(`✅ Đã cập nhật ${updatedMotos} xe máy.`);
  console.log(`✅ Đã cập nhật ${updatedAccs} phụ kiện.`);
  console.log('🎉 Hoàn tất cập nhật ảnh mặc định!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
