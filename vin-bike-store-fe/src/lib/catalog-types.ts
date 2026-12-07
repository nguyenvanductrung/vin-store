export type MotorcycleColor = {
  id?: number;
  sku?: string;
  hex_code: string;
  color_name: string;
  price: number | string;
  original_price?: number | string | null;
  image?: string | null;
  battery_option?: string | null;
  quantity?: number;
  is_active?: boolean;
  is_discontinued?: boolean;
};

export type BaseMotorcycleColor = {
  id: number;
  color_name: string;
  color_key: string;
  hex_code: string;
  image?: string | null;
  sort_order: number;
  is_active: boolean;
};

export type BaseMotorcycle = {
  id: number;
  name: string;
  slug: string;
  brand?: string;
  segment?: string | null;
  motor_type?: string | null;
  nominal_power?: string | null;
  max_power?: string | null;
  max_speed?: string | null;
  battery_type?: string | null;
  range_per_charge?: string | null;
  charging_time?: string | null;
  dimensions?: string | null;
  weight?: string | null;
  seat_height?: string | null;
  trunk_volume?: string | null;
  waterproofing?: string | null;
  brakes?: string | null;
  lights?: string | null;
  colors?: BaseMotorcycleColor[];
};

export type Motorcycle = {
  id: number;
  name: string;
  slug: string;
  type: 'new' | 'old';
  year: number;
  color: string;
  price: number | string;
  original_price?: number | string | null;
  battery_option?: string | null;
  quantity?: number | null;
  is_discontinued?: boolean;
  stock_status?: 'available' | 'sold';
  license_plate?: string | null;
  odo?: number | null;
  condition_status?: string | null;
  license_required?: boolean;
  is_featured?: boolean;
  description?: string | null;
  images: string[];
  colors: MotorcycleColor[];
  base_motorcycle_id?: number;
  base_motorcycle?: BaseMotorcycle | null;
};

export type Accessory = {
  id: number;
  name: string;
  slug: string;
  category: string;
  price: number | string;
  quantity: number;
  description?: string | null;
  images: string[];
  is_active: boolean;
};

export type MotorcyclePayload = {
  name: string;
  base_motorcycle_id: number;
  type: 'new' | 'old';
  year: number;
  color: string;
  price: number;
  description?: string;
  images: string[];
  original_price?: number;
  stock_status?: string;
  license_plate?: string;
  odo?: number;
  condition_status?: string;
  is_featured?: boolean;
  colors?: MotorcycleColor[];
};
