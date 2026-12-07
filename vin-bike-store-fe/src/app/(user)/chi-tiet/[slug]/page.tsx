import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import ProductDetail from '@/components/catalog/ProductDetail';
import ProductUnavailable from '@/components/catalog/ProductUnavailable';
import { getApiUrl } from '@/lib/api';
import type { Motorcycle } from '@/lib/catalog-types';
import { getMotorcycleDisplayImage } from '@/lib/motorcycle-image';
import { siteUrl } from '@/lib/articles';

type FetchResult = { kind: 'found'; motorcycle: Motorcycle } | { kind: 'missing' } | { kind: 'unavailable' };

async function fetchMotorcycle(slug: string): Promise<FetchResult> {
  try {
    const response = await fetch(`${getApiUrl()}/motorcycles/${encodeURIComponent(slug)}`, { cache: 'no-store' });
    if (response.status === 404) return { kind: 'missing' };
    if (!response.ok) return { kind: 'unavailable' };
    const payload = await response.json() as Motorcycle | { data?: Motorcycle };
    const motorcycle = typeof (payload as Motorcycle).id === 'number' ? payload as Motorcycle : (payload as { data?: Motorcycle }).data;
    return motorcycle?.id ? { kind: 'found', motorcycle } : { kind: 'unavailable' };
  } catch {
    return { kind: 'unavailable' };
  }
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const result = await fetchMotorcycle(slug);
  if (result.kind !== 'found') return { title: 'Thông tin xe' };

  const motorcycle = result.motorcycle;
  const description = motorcycle.description?.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 160)
    || `Xem giá và thông tin ${motorcycle.name} tại Xe Điện Phương Anh. Liên hệ cửa hàng để xác nhận màu xe và tình trạng hiện tại.`;
  return {
    title: motorcycle.name,
    description,
    alternates: { canonical: `/chi-tiet/${encodeURIComponent(motorcycle.slug || slug)}` },
    openGraph: { title: motorcycle.name, description, type: 'website', images: motorcycle.images?.[0] ? [motorcycle.images[0]] : undefined },
  };
}

export default async function ChiTietXePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const result = await fetchMotorcycle(slug);
  if (result.kind === 'missing') notFound();
  if (result.kind === 'unavailable') return <ProductUnavailable />;
  const motorcycle = result.motorcycle;
  const publicUrl = `${siteUrl()}/chi-tiet/${encodeURIComponent(motorcycle.slug || slug)}`;
  const image = getMotorcycleDisplayImage([...(motorcycle.images || []), ...(motorcycle.colors || []).map((color) => color.image)]);
  const variants = (motorcycle.type === 'new' ? motorcycle.colors : []).map((color) => ({
    '@type': 'Offer',
    name: color.color_name,
    priceCurrency: 'VND',
    price: Number(color.price),
    url: publicUrl,
    availability: motorcycle.stock_status === 'sold' ? 'https://schema.org/OutOfStock' : Number(motorcycle.quantity || 0) > 0 ? 'https://schema.org/InStock' : 'https://schema.org/PreOrder',
  })).filter((offer) => Number.isFinite(offer.price) && offer.price > 0);
  const basePrice = Number(motorcycle.price);
  const offer = variants.length ? variants : Number.isFinite(basePrice) && basePrice > 0 ? [{
    '@type': 'Offer', name: motorcycle.name, priceCurrency: 'VND', price: basePrice, url: publicUrl,
    availability: motorcycle.stock_status === 'sold' ? 'https://schema.org/OutOfStock' : motorcycle.type === 'new' && Number(motorcycle.quantity || 0) === 0 ? 'https://schema.org/PreOrder' : 'https://schema.org/InStock',
  }] : undefined;
  const productSchema = {
    '@context': 'https://schema.org', '@type': 'Product', name: motorcycle.name,
    description: motorcycle.description?.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim() || undefined,
    image: image ? [new URL(image, siteUrl()).toString()] : undefined,
    brand: motorcycle.base_motorcycle?.brand ? { '@type': 'Brand', name: motorcycle.base_motorcycle.brand } : undefined,
    color: motorcycle.color || undefined, offers: offer,
  };
  return <><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(productSchema).replace(/</g, '\\u003c') }} /><ProductDetail motorcycle={motorcycle} /></>;
}
