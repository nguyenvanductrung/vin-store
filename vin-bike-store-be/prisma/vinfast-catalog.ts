export type VinFastCatalogItem = {
  name: string;
  slug: string;
  price: number;
  segment: string;
  batteryType: string | null;
  color?: string;
  licenseRequired: boolean;
  featured: boolean;
  priceBasis: 'includes-battery' | 'manufacturer-starting-price';
  image: string;
};

// Model catalog mirrored from VinFast's current Vietnamese electric two-wheeler lineup.
// Store quantity is handled separately; adding a model never implies physical stock.
export const VINFAST_CATALOG: VinFastCatalogItem[] = [
  { name: 'VinFast Amio', slug: 'amio', price: 11_600_000, segment: 'Phổ thông', batteryType: null, licenseRequired: false, featured: false, priceBasis: 'includes-battery', image: 'https://static-cms-prod.vinfastauto.com/statics/e-scooter/amio/hinh-anh-vinfast-amio-mau-do-mobile.webp' },
  { name: 'VinFast Amio S', slug: 'amio-s', price: 11_600_000, segment: 'Phổ thông', batteryType: null, licenseRequired: false, featured: false, priceBasis: 'includes-battery', image: 'https://static-cms-prod.vinfastauto.com/statics/e-scooter/amio-s/hinh-anh-vinfast-amio-s-mau-trang-mobile.webp' },
  { name: 'VinFast Amio S2', slug: 'amio-s2', price: 12_000_000, segment: 'Phổ thông', batteryType: null, licenseRequired: false, featured: false, priceBasis: 'includes-battery', image: 'https://static-cms-prod.vinfastauto.com/statics/e-scooter/amio-s2/hinh-anh-amio-s2-mau-do-mobile.webp' },
  { name: 'VinFast Flazz', slug: 'flazz', price: 14_200_000, segment: 'Phổ thông', batteryType: 'LFP', licenseRequired: false, featured: false, priceBasis: 'includes-battery', image: 'https://static-cms-prod.vinfastauto.com/statics/e-scooter/flazz/hinh-anh-vinfast-flazz-mau-do-mobile.webp' },
  { name: 'VinFast Flazz Max', slug: 'flazz-max', price: 17_300_000, segment: 'Phổ thông', batteryType: null, licenseRequired: false, featured: false, priceBasis: 'includes-battery', image: 'https://static-cms-prod.vinfastauto.com/statics/e-scooter/flazz-max/hinh-anh-vinfast-flazz-max-mau-xanh-duong-mobile.webp' },
  { name: 'VinFast ZGoo', slug: 'zgoo', price: 13_300_000, segment: 'Phổ thông', batteryType: 'LFP', licenseRequired: false, featured: false, priceBasis: 'includes-battery', image: 'https://static-cms-prod.vinfastauto.com/statics/e-scooter/zgoo/hinh-anh-vinfast-zgoo-mau-xanh-la-cay-mobile.webp' },
  { name: 'VinFast Evo', slug: 'evo', price: 24_100_000, segment: 'Phổ thông', batteryType: null, licenseRequired: true, featured: true, priceBasis: 'includes-battery', image: 'https://static-cms-prod.vinfastauto.com/statics/e-scooter/evo/hinh-anh-vinfast-evo-mau-do-mobile.webp' },
  { name: 'VinFast Evo Grand', slug: 'evo-grand', price: 22_500_000, segment: 'Phổ thông', batteryType: 'LFP', licenseRequired: true, featured: true, priceBasis: 'includes-battery', image: 'https://static-cms-prod.vinfastauto.com/statics/e-scooter/evo-grand/hinh-anh-vinfast-evo-grand-mau-do-goc-ngang-mobile.webp' },
  { name: 'VinFast Evo Grand Limited', slug: 'evo-grand-limited', price: 29_900_000, segment: 'Phổ thông', batteryType: null, licenseRequired: true, featured: false, priceBasis: 'manufacturer-starting-price', image: 'https://static-cms-prod.vinfastauto.com/statics/e-scooter/evo-grand-limited-1501220926/hinh-anh-evo-grand-limited-intro-front-view-v3-desktop-20260922.webp' },
  { name: 'VinFast Evo Grand Premia', slug: 'evo-grand-premia', price: 27_900_000, segment: 'Phổ thông', batteryType: null, licenseRequired: true, featured: false, priceBasis: 'manufacturer-starting-price', image: 'https://static-cms-prod.vinfastauto.com/statics/e-scooter/evo-grand-premia/hinh-anh-vinfast-evo-grand-premia-mau-nau-mobile.webp' },
  { name: 'VinFast Evo Lite', slug: 'evo-lite', price: 18_900_000, segment: 'Phổ thông', batteryType: null, licenseRequired: false, featured: true, priceBasis: 'includes-battery', image: 'https://static-cms-prod.vinfastauto.com/statics/e-scooter/evo-lite/hinh-anh-xe-vinfast-evo-lite-mau-do-mobile.webp' },
  { name: 'VinFast Evo Grand Lite', slug: 'evo-grand-lite', price: 16_500_000, segment: 'Phổ thông', batteryType: 'LFP', licenseRequired: false, featured: false, priceBasis: 'includes-battery', image: 'https://static-cms-prod.vinfastauto.com/statics/e-scooter/evo-grand-lite/hinh-anh-vinfast-evo-grand-lite-mau-tim-mobile.webp' },
  { name: 'VinFast Evo Lite Neo', slug: 'evo-lite-neo', price: 14_400_000, segment: 'Phổ thông', batteryType: 'Ắc quy chì', licenseRequired: false, featured: false, priceBasis: 'includes-battery', image: 'https://static-cms-prod.vinfastauto.com/statics/e-scooter/evo-lite-neo/hinh-anh-vinfast-evo-lite-neo-mau-xanh-reu-goc-ngang-mobile.webp' },
  { name: 'VinFast VF DrgnFly', slug: 'vf-drgnfly', price: 18_690_000, segment: 'Phổ thông', batteryType: null, licenseRequired: false, featured: false, priceBasis: 'manufacturer-starting-price', image: 'https://static-cms-prod.vinfastauto.com/statics/e-scooter/dragon-fly/mobile/hinh-anh-VinFast-Dragon-fly-product-summary.webp' },
  { name: 'VinFast Feliz II', slug: 'feliz-ii', price: 28_700_000, segment: 'Trung cấp', batteryType: null, licenseRequired: true, featured: true, priceBasis: 'includes-battery', image: 'https://static-cms-prod.vinfastauto.com/statics/e-scooter/feliz-ii/hinh-anh-vinfast-feliz-ii-mau-do-mobile-20250910.webp' },
  { name: 'VinFast Feliz 2025', slug: 'feliz-2025', price: 26_000_000, segment: 'Trung cấp', batteryType: 'LFP', licenseRequired: true, featured: true, priceBasis: 'includes-battery', image: 'https://static-cms-prod.vinfastauto.com/statics/e-scooter/feliz-2025/hinh-anh-vinfast-feliz-2025-mau-xanh-la-cay-mobile.webp' },
  { name: 'VinFast Kyo', slug: 'kyo', price: 35_300_000, segment: 'Trung cấp', batteryType: 'LFP', licenseRequired: true, featured: true, priceBasis: 'includes-battery', image: 'https://static-cms-prod.vinfastauto.com/statics/e-scooter/kyo/hinh-anh-vinfast-kyo-mau-do-mobile.webp' },
  { name: 'VinFast Vero X', slug: 'vero-x', price: 34_900_000, segment: 'Cao cấp', batteryType: 'LFP', licenseRequired: true, featured: true, priceBasis: 'includes-battery', image: 'https://static-cms-prod.vinfastauto.com/statics/e-scooter/vero-x/hinh-anh-vinfast-vero-x-mau-trang-mobile.webp' },
  { name: 'VinFast Viper', slug: 'viper', price: 40_600_000, segment: 'Cao cấp', batteryType: null, licenseRequired: true, featured: true, priceBasis: 'includes-battery', image: 'https://static-cms-prod.vinfastauto.com/statics/e-scooter/viper/hinh-anh-vinfast-viper-mau-do-mobile.webp' },
  { name: 'VinFast Kinet', slug: 'kinet', price: 49_900_000, segment: 'Cao cấp', batteryType: null, color: 'Trắng Ngọc Trai', licenseRequired: true, featured: true, priceBasis: 'includes-battery', image: 'https://static-cms-prod.vinfastauto.com/statics/e-scooter/kinet/hinh-anh-vinfast-kinet-mau-trang-mobile.webp' },
];
