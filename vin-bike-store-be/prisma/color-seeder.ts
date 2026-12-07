import type { PrismaClient } from '@prisma/client';
import catalog from './data/vinfast-colors.json';
import { colorKey } from '../src/common/color';

export async function seedBaseMotorcycleColors(prisma: PrismaClient, { apply = false } = {}) {
  const models = await prisma.baseMotorcycle.findMany({
    where: { brand: { equals: 'VinFast', mode: 'insensitive' } },
    include: { colors: true },
  });
  const report = { mode: apply ? 'apply' : 'dry-run', verified_at: catalog.verified_at,
    models_matched: 0, colors_to_add: 0, colors_added: 0, colors_preserved: 0,
    missing_models: [] as string[], missing_sources: [] as string[], missing_images: [] as string[],
  };
  const matchedIds = new Set<number>();
  for (const source of catalog.models) {
    const model = models.find((item) => item.slug === source.slug);
    if (!model) { report.missing_models.push(source.name); continue; }
    matchedIds.add(model.id);
    report.models_matched++;
    const existingKeys = new Set(model.colors.map((color) => color.color_key));
    const pending = source.colors.map((color, sort_order) => {
      if (!color.image) report.missing_images.push(`${source.name}: ${color.color_name}`);
      return { ...color, base_motorcycle_id: model.id, color_key: colorKey(color.color_name), sort_order, is_active: true };
    }).filter((color) => !existingKeys.has(color.color_key));
    report.colors_preserved += source.colors.length - pending.length;
    report.colors_to_add += pending.length;
    if (apply && pending.length) {
      // The unique key makes reruns/concurrent imports safe. Never overwrite shop edits.
      const result = await prisma.baseMotorcycleColor.createMany({ data: pending, skipDuplicates: true });
      report.colors_added += result.count;
    }
  }
  report.missing_sources = models.filter((model) => !matchedIds.has(model.id)).map((model) => model.name);
  return report;
}
