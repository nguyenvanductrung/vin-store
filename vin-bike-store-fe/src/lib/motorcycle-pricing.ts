import type { Motorcycle } from '@/lib/catalog-types';

export function getMotorcycleDisplayPricing(motorcycle: Motorcycle) {
  const cheapestVariant = motorcycle.type === 'new'
    ? (motorcycle.colors ?? []).reduce<Motorcycle['colors'][number] | null>((cheapest, color) => {
        const price = Number(color.price);
        if (!Number.isFinite(price) || price <= 0) return cheapest;
        if (!cheapest || price < Number(cheapest.price)) return color;
        return cheapest;
      }, null)
    : null;

  const price = Number(cheapestVariant?.price ?? motorcycle.price);
  const originalPrice = Number(
      cheapestVariant
        ? cheapestVariant.original_price ?? 0
        : motorcycle.original_price ?? 0,
    );

  return {
    price: Number.isFinite(price) ? price : 0,
    originalPrice: Number.isFinite(originalPrice) && originalPrice > price ? originalPrice : 0,
  };
}
