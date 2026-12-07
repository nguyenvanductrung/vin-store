const defaultAddress = '';
const defaultPhone = '';

export type StoreConfig = {
  phone: string;
  phoneHref: string;
  zaloUrl: string;
  facebookUrl: string;
  address: string;
  mapUrl: string;
  name: string;
  openingHours: string;
  description: string;
};

function toPhoneHref(phone: string) {
  const digits = phone.replace(/\D/g, '');
  return digits ? `tel:${digits}` : '';
}

function googleMapsSearch(address: string) {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;
}

function zaloForPhone(phone: string) {
  const digits = phone.replace(/\D/g, '');
  return digits ? `https://zalo.me/${digits}` : '';
}

const phone = process.env.NEXT_PUBLIC_SHOP_PHONE?.trim() || defaultPhone;
const address = process.env.NEXT_PUBLIC_SHOP_ADDRESS?.trim() || defaultAddress;

export const shop: StoreConfig = {
  name: process.env.NEXT_PUBLIC_SHOP_NAME || 'Cửa hàng xe điện demo',
  phone,
  phoneHref: toPhoneHref(phone),
  address,
  openingHours: process.env.NEXT_PUBLIC_SHOP_OPENING_HOURS || '',
  description: 'Website mẫu giới thiệu xe máy điện và quản lý yêu cầu tư vấn.',
  facebookUrl: process.env.NEXT_PUBLIC_SHOP_FACEBOOK_URL || '',
  zaloUrl: process.env.NEXT_PUBLIC_SHOP_ZALO_URL || zaloForPhone(phone),
  mapUrl: process.env.NEXT_PUBLIC_SHOP_MAP_URL || (address ? googleMapsSearch(address) : ''),
};

function configuredValue(value: string | null | undefined) {
  return typeof value === 'string' && value.trim() ? value.trim() : undefined;
}

function hasRemoteValue(remote: Partial<StoreConfig> | null | undefined, key: keyof StoreConfig) {
  return !!remote && Object.prototype.hasOwnProperty.call(remote, key);
}

export function resolveStoreConfig(remote?: Partial<StoreConfig> | null): StoreConfig {
  const remotePhone = configuredValue(remote?.phone);
  const remoteAddress = configuredValue(remote?.address);
  const resolvedPhone = remotePhone || shop.phone;
  const resolvedAddress = remoteAddress || shop.address;

  return {
    name: configuredValue(remote?.name) || shop.name,
    description: configuredValue(remote?.description) || shop.description,
    phone: resolvedPhone,
    phoneHref: toPhoneHref(resolvedPhone),
    address: resolvedAddress,
    openingHours: configuredValue(remote?.openingHours) || shop.openingHours,
    facebookUrl: hasRemoteValue(remote, 'facebookUrl') ? configuredValue(remote?.facebookUrl) || '' : shop.facebookUrl,
    zaloUrl: hasRemoteValue(remote, 'zaloUrl')
      ? configuredValue(remote?.zaloUrl) || ''
      : (remotePhone ? zaloForPhone(resolvedPhone) : shop.zaloUrl),
    mapUrl: configuredValue(remote?.mapUrl) || (remoteAddress ? googleMapsSearch(resolvedAddress) : shop.mapUrl),
  };
}
