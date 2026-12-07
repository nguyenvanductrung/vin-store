import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const baseModels = [
  {
    name: 'VinFast Feliz S',
    slug: 'vinfast-feliz-s',
    segment: 'Trung cấp',
    motor_type: 'Inhub',
    nominal_power: '1800 W',
    max_power: '3000 W',
    max_speed: '78 km/h',
    waterproofing: 'IP67 (0,5m trong 30 phút)',
    battery_type: 'Pin LFP',
    battery_capacity: '3.5 kWh',
    range_per_charge: '198 km',
    charging_time: 'Khoảng 6 giờ',
    dimensions: '1912 x 693 x 1128 mm',
    weight: '110 kg (gồm pin)',
    seat_height: '770 mm',
    trunk_volume: '25 lít',
    brakes: 'Phanh đĩa trước / Phanh cơ sau',
    suspension: 'Ống lồng trước / Giảm xóc đôi sau',
    lights: 'Full LED, Đèn pha Projector',
    description: 'Thiết kế thanh lịch, không gian cốp siêu rộng 25L, tối ưu cho nhu cầu di chuyển trong đô thị.'
  },
  {
    name: 'VinFast Evo200',
    slug: 'vinfast-evo200',
    segment: 'Phổ thông',
    motor_type: 'Inhub',
    nominal_power: '1500 W',
    max_power: '2500 W',
    max_speed: '70 km/h',
    waterproofing: 'IP67 (0,5m trong 30 phút)',
    battery_type: 'Pin LFP',
    battery_capacity: '3.5 kWh',
    range_per_charge: '203 km',
    charging_time: 'Khoảng 6 giờ',
    dimensions: '1904 x 683 x 1127 mm',
    weight: '97 kg (gồm pin)',
    seat_height: '750 mm',
    trunk_volume: '22 lít',
    brakes: 'Phanh đĩa trước / Phanh cơ sau',
    suspension: 'Ống lồng trước / Giảm xóc đôi sau',
    lights: 'Full LED',
    description: 'Kiểu dáng thời trang, nhỏ gọn, lý tưởng cho học sinh, sinh viên với quãng đường di chuyển ấn tượng.'
  },
  {
    name: 'VinFast Theon S',
    slug: 'vinfast-theon-s',
    segment: 'Cao cấp',
    motor_type: 'Động cơ trung tâm truyền động bằng xích',
    nominal_power: '3000 W',
    max_power: '7100 W',
    max_speed: '99 km/h',
    waterproofing: 'IP67',
    battery_type: 'Pin LFP',
    battery_capacity: '3.5 kWh',
    range_per_charge: '150 km',
    charging_time: 'Khoảng 6 giờ',
    dimensions: '2006 x 800 x 1255 mm',
    weight: '145 kg (gồm pin)',
    seat_height: '780 mm',
    trunk_volume: '24 lít',
    brakes: 'Phanh đĩa ABS 2 kênh (Trái/Phải)',
    suspension: 'Ống lồng Showa trước / Lò xo trụ giảm chấn thủy lực Showa sau',
    lights: 'Full LED Projector',
    description: 'Thiết kế nam tính, động cơ đặt giữa truyền động xích, trang bị phanh ABS 2 kênh, đẳng cấp thể thao vượt trội.'
  },
  {
    name: 'VinFast Vento S',
    slug: 'vinfast-vento-s',
    segment: 'Cao cấp',
    motor_type: 'Side Motor',
    nominal_power: '3000 W',
    max_power: '5200 W',
    max_speed: '89 km/h',
    waterproofing: 'IP67',
    battery_type: 'Pin LFP',
    battery_capacity: '3.5 kWh',
    range_per_charge: '160 km',
    charging_time: 'Khoảng 6 giờ',
    dimensions: '1863 x 692 x 1100 mm',
    weight: '122 kg (gồm pin)',
    seat_height: '780 mm',
    trunk_volume: '17 lít',
    brakes: 'Phanh đĩa trước/sau tích hợp ABS (Continental)',
    suspension: 'Ống lồng trước / Lò xo trụ đơn sau',
    lights: 'Full LED',
    description: 'Thiết kế sang trọng phong cách Ý, động cơ Side Motor êm ái, mang lại trải nghiệm lái tốc độ và mượt mà.'
  },
  {
    name: 'VinFast Klara S (2022)',
    slug: 'vinfast-klara-s',
    segment: 'Trung cấp',
    motor_type: 'Inhub',
    nominal_power: '1800 W',
    max_power: '3000 W',
    max_speed: '78 km/h',
    waterproofing: 'IP67',
    battery_type: 'Pin LFP',
    battery_capacity: '3.5 kWh',
    range_per_charge: '194 km',
    charging_time: 'Khoảng 6 giờ',
    dimensions: '1895 x 678 x 1130 mm',
    weight: '112 kg (gồm pin)',
    seat_height: '760 mm',
    trunk_volume: '23 lít',
    brakes: 'Phanh đĩa trước / Phanh cơ sau',
    suspension: 'Ống lồng trước / Giảm xóc đôi sau',
    lights: 'Full LED',
    description: 'Vẻ đẹp cổ điển xen lẫn hiện đại, lựa chọn hoàn hảo cho phong cách sống tinh tế và thanh lịch.'
  }
];

async function main() {
  console.log('Seeding VinFast Base Models...');
  for (const model of baseModels) {
    await prisma.baseMotorcycle.upsert({
      where: { slug: model.slug },
      update: model,
      create: model,
    });
  }
  console.log('Seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
