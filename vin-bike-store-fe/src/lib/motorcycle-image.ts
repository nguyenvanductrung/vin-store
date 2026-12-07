export function getMotorcycleDisplayImage(images: Array<string | null | undefined>) {
  return images.find((image) => {
    const normalized = image?.trim().replace(/\\/g, '/');
    return Boolean(
      normalized
      && !/(^|\/)default-bike\.png(?:[?#].*)?$/i.test(normalized)
      && !/(?:hero-text-logo|logo-ten-xe)/i.test(normalized),
    );
  }) ?? null;
}
