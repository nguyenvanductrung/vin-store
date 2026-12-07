import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import { seedBaseMotorcycleColors } from './color-seeder';

const prisma = new PrismaClient();
const args = process.argv.slice(2);
if (args.some((arg) => !['--apply', '--dry-run'].includes(arg)) || (args.includes('--apply') && args.includes('--dry-run'))) {
  throw new Error('Dùng --dry-run để xem trước hoặc --apply để thêm màu.');
}

seedBaseMotorcycleColors(prisma, { apply: args.includes('--apply') })
  .then((report) => console.log(JSON.stringify(report, null, 2)))
  .catch((error: unknown) => { console.error(error); process.exitCode = 1; })
  .finally(() => prisma.$disconnect());
