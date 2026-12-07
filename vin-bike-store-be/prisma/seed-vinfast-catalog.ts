import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import { seedVinFastCatalog } from './catalog-seeder';

const prisma = new PrismaClient();

seedVinFastCatalog(prisma)
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
