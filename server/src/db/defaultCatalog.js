const MENU_CATEGORIES = [
  { id: 'cat_cold_drinks', name: 'المشروبات الساقعة', name_en: 'Cold Drinks', icon: 'GlassWater', sort_order: 1 },
  { id: 'cat_juices', name: 'العصائر الطبيعية', name_en: 'Natural Juices', icon: 'Coffee', sort_order: 2 },
  { id: 'cat_smoothie', name: 'السموذي', name_en: 'Smoothies', icon: 'Zap', sort_order: 3 },
  { id: 'cat_hot_drinks', name: 'المشروبات الساخنة', name_en: 'Hot Drinks', icon: 'Flame', sort_order: 4 }
];

const MENU_PRODUCTS = [
  // المشروبات الساقعة
  { id: 'prod_pepsi', name: 'بيبسي', name_en: 'Pepsi', category_id: 'cat_cold_drinks', sku: 'CLD-001', selling_price: 20, cost_price: 0, stock_quantity: 100, min_stock_alert: 10, unit: 'كانز' },
  { id: 'prod_7up', name: 'سفن', name_en: '7Up', category_id: 'cat_cold_drinks', sku: 'CLD-002', selling_price: 20, cost_price: 0, stock_quantity: 100, min_stock_alert: 10, unit: 'كانز' },
  { id: 'prod_twist', name: 'تويست', name_en: 'Twist', category_id: 'cat_cold_drinks', sku: 'CLD-003', selling_price: 20, cost_price: 0, stock_quantity: 100, min_stock_alert: 10, unit: 'كانز' },
  { id: 'prod_fury', name: 'فيوري', name_en: 'Fury', category_id: 'cat_cold_drinks', sku: 'CLD-004', selling_price: 25, cost_price: 0, stock_quantity: 100, min_stock_alert: 10, unit: 'كانز' },
  { id: 'prod_sting', name: 'ستنج', name_en: 'Sting', category_id: 'cat_cold_drinks', sku: 'CLD-005', selling_price: 20, cost_price: 0, stock_quantity: 100, min_stock_alert: 10, unit: 'كانز' },
  { id: 'prod_redbull', name: 'ريد بول', name_en: 'Red Bull', category_id: 'cat_cold_drinks', sku: 'CLD-006', selling_price: 50, cost_price: 0, stock_quantity: 100, min_stock_alert: 10, unit: 'كانز' },

  // العصائر الطبيعية
  { id: 'prod_mango', name: 'مانجا', name_en: 'Mango Juice', category_id: 'cat_juices', sku: 'JUC-001', selling_price: 35, cost_price: 0, stock_quantity: 100, min_stock_alert: 10, unit: 'كوب' },
  { id: 'prod_guava', name: 'جوافة', name_en: 'Guava Juice', category_id: 'cat_juices', sku: 'JUC-002', selling_price: 35, cost_price: 0, stock_quantity: 100, min_stock_alert: 10, unit: 'كوب' },
  { id: 'prod_strawberry', name: 'فراولة', name_en: 'Strawberry Juice', category_id: 'cat_juices', sku: 'JUC-003', selling_price: 35, cost_price: 0, stock_quantity: 100, min_stock_alert: 10, unit: 'كوب' },
  { id: 'prod_banana_milk', name: 'موز باللبن', name_en: 'Banana with Milk', category_id: 'cat_juices', sku: 'JUC-004', selling_price: 35, cost_price: 0, stock_quantity: 100, min_stock_alert: 10, unit: 'كوب' },
  { id: 'prod_dates_milk', name: 'بلح باللبن', name_en: 'Dates with Milk', category_id: 'cat_juices', sku: 'JUC-005', selling_price: 35, cost_price: 0, stock_quantity: 100, min_stock_alert: 10, unit: 'كوب' },

  // السموذي
  { id: 'prod_sm_watermelon', name: 'سموذي بطيخ', name_en: 'Watermelon Smoothie', category_id: 'cat_smoothie', sku: 'SMT-001', selling_price: 40, cost_price: 0, stock_quantity: 100, min_stock_alert: 10, unit: 'كوب' },
  { id: 'prod_sm_blueberry', name: 'سموذي بلو بيري', name_en: 'Blueberry Smoothie', category_id: 'cat_smoothie', sku: 'SMT-002', selling_price: 40, cost_price: 0, stock_quantity: 100, min_stock_alert: 10, unit: 'كوب' },
  { id: 'prod_sm_lemon_mint', name: 'سموذي ليمون نعناع', name_en: 'Lemon Mint Smoothie', category_id: 'cat_smoothie', sku: 'SMT-003', selling_price: 40, cost_price: 0, stock_quantity: 100, min_stock_alert: 10, unit: 'كوب' },
  { id: 'prod_sm_strawberry', name: 'سموذي فراولة', name_en: 'Strawberry Smoothie', category_id: 'cat_smoothie', sku: 'SMT-004', selling_price: 40, cost_price: 0, stock_quantity: 100, min_stock_alert: 10, unit: 'كوب' },
  { id: 'prod_sm_mango', name: 'سموذي مانجا', name_en: 'Mango Smoothie', category_id: 'cat_smoothie', sku: 'SMT-005', selling_price: 40, cost_price: 0, stock_quantity: 100, min_stock_alert: 10, unit: 'كوب' },

  // المشروبات الساخنة
  { id: 'prod_tea', name: 'شاي سادة', name_en: 'Plain Tea', category_id: 'cat_hot_drinks', sku: 'HOT-001', selling_price: 10, cost_price: 0, stock_quantity: 100, min_stock_alert: 10, unit: 'كوب' },
  { id: 'prod_tea_milk', name: 'شاي بالحليب', name_en: 'Milk Tea', category_id: 'cat_hot_drinks', sku: 'HOT-002', selling_price: 20, cost_price: 0, stock_quantity: 100, min_stock_alert: 10, unit: 'كوب' },
  { id: 'prod_fenugreek', name: 'حلبة سادة', name_en: 'Plain Fenugreek', category_id: 'cat_hot_drinks', sku: 'HOT-003', selling_price: 10, cost_price: 0, stock_quantity: 100, min_stock_alert: 10, unit: 'كوب' },
  { id: 'prod_fenugreek_milk', name: 'حلبة بالحليب', name_en: 'Fenugreek with Milk', category_id: 'cat_hot_drinks', sku: 'HOT-004', selling_price: 20, cost_price: 0, stock_quantity: 100, min_stock_alert: 10, unit: 'كوب' },
  { id: 'prod_anise', name: 'ينسون', name_en: 'Anise', category_id: 'cat_hot_drinks', sku: 'HOT-005', selling_price: 10, cost_price: 0, stock_quantity: 100, min_stock_alert: 10, unit: 'كوب' },
  { id: 'prod_mint', name: 'نعناع', name_en: 'Mint', category_id: 'cat_hot_drinks', sku: 'HOT-006', selling_price: 10, cost_price: 0, stock_quantity: 100, min_stock_alert: 10, unit: 'كوب' },
  { id: 'prod_ginger', name: 'جنزبيل', name_en: 'Ginger', category_id: 'cat_hot_drinks', sku: 'HOT-007', selling_price: 10, cost_price: 0, stock_quantity: 100, min_stock_alert: 10, unit: 'كوب' },
  { id: 'prod_hot_lemon', name: 'ليمون ساخن', name_en: 'Hot Lemon', category_id: 'cat_hot_drinks', sku: 'HOT-008', selling_price: 20, cost_price: 0, stock_quantity: 100, min_stock_alert: 10, unit: 'كوب' },
  { id: 'prod_turkish_coffee', name: 'قهوة تركي', name_en: 'Turkish Coffee', category_id: 'cat_hot_drinks', sku: 'HOT-009', selling_price: 20, cost_price: 0, stock_quantity: 100, min_stock_alert: 10, unit: 'فنجان' },
  { id: 'prod_french_coffee', name: 'قهوة فرنساوي', name_en: 'French Coffee', category_id: 'cat_hot_drinks', sku: 'HOT-010', selling_price: 25, cost_price: 0, stock_quantity: 100, min_stock_alert: 10, unit: 'فنجان' },
  { id: 'prod_nescafe', name: 'نسكافيه', name_en: 'Nescafe', category_id: 'cat_hot_drinks', sku: 'HOT-011', selling_price: 20, cost_price: 0, stock_quantity: 100, min_stock_alert: 10, unit: 'كوب' },
  { id: 'prod_cappuccino', name: 'كابتشينو', name_en: 'Cappuccino', category_id: 'cat_hot_drinks', sku: 'HOT-012', selling_price: 25, cost_price: 0, stock_quantity: 100, min_stock_alert: 10, unit: 'كوب' },
  { id: 'prod_latte', name: 'لاتيه', name_en: 'Latte', category_id: 'cat_hot_drinks', sku: 'HOT-013', selling_price: 25, cost_price: 0, stock_quantity: 100, min_stock_alert: 10, unit: 'كوب' },
  { id: 'prod_indomie', name: 'اندومي', name_en: 'Indomie', category_id: 'cat_hot_drinks', sku: 'HOT-014', selling_price: 20, cost_price: 0, stock_quantity: 100, min_stock_alert: 10, unit: 'علبة' }
];

const DEFAULT_GROUPS = [
  { id: 'grp_ps4_std', name: 'الصالة العامة PS4', name_en: 'Main Hall PS4', description: 'أجهزة بلايستيشن 4 بالصالة العامة', device_type: 'PS4', default_single_price: 40.0, default_multi_price: 60.0 },
  { id: 'grp_rooms_std', name: 'غرف عادية (Rooms)', name_en: 'Standard Rooms', description: 'غرف خاصة عادية', device_type: 'PS4', default_single_price: 60.0, default_multi_price: 80.0 },
  { id: 'grp_ps5_vip', name: 'غرف VIP', name_en: 'VIP Rooms', description: 'غرف VIP خاصة', device_type: 'PS4', default_single_price: 80.0, default_multi_price: 100.0 }
];

const DEFAULT_ROOMS = [
  { id: 'room_main', name: 'الصالة الرئيسية', name_en: 'Main Hall', description: 'الصالة العامة المفتوحة', capacity: 30, single_price: null, multi_price: null, is_vip: 0 },
  { id: 'room_1', name: 'Room 1', name_en: 'Room 1', description: 'غرفة خاصة Room 1', capacity: 6, single_price: 60.0, multi_price: 80.0, is_vip: 0 },
  { id: 'room_2', name: 'Room 2', name_en: 'Room 2', description: 'غرفة خاصة Room 2', capacity: 6, single_price: 60.0, multi_price: 80.0, is_vip: 0 },
  { id: 'room_vip_1', name: 'VIP 1', name_en: 'VIP 1', description: 'غرفة VIP 1 خاصة', capacity: 6, single_price: 80.0, multi_price: 100.0, is_vip: 1 },
  { id: 'room_vip_2', name: 'VIP 2', name_en: 'VIP 2', description: 'غرفة VIP 2 خاصة', capacity: 6, single_price: 80.0, multi_price: 100.0, is_vip: 1 }
];

const DEFAULT_DEVICES = [
  { id: 'dev_01', name: 'PS4 #1', device_number: '01', device_type: 'PS4', serial_number: 'PS4-01', group_id: 'grp_ps4_std', room_id: 'room_main', notes: 'جهاز PS4 بالصالة العامة' },
  { id: 'dev_02', name: 'PS4 #2', device_number: '02', device_type: 'PS4', serial_number: 'PS4-02', group_id: 'grp_ps4_std', room_id: 'room_main', notes: 'جهاز PS4 بالصالة العامة' },
  { id: 'dev_03', name: 'PS4 #3', device_number: '03', device_type: 'PS4', serial_number: 'PS4-03', group_id: 'grp_ps4_std', room_id: 'room_main', notes: 'جهاز PS4 بالصالة العامة' },
  { id: 'dev_04', name: 'PS4 #4', device_number: '04', device_type: 'PS4', serial_number: 'PS4-04', group_id: 'grp_ps4_std', room_id: 'room_main', notes: 'جهاز PS4 بالصالة العامة' },
  { id: 'dev_room1', name: 'Room 1', device_number: 'R1', device_type: 'PS4', serial_number: 'RM-01', group_id: 'grp_rooms_std', room_id: 'room_1', notes: 'جهاز غرفة Room 1' },
  { id: 'dev_room2', name: 'Room 2', device_number: 'R2', device_type: 'PS4', serial_number: 'RM-02', group_id: 'grp_rooms_std', room_id: 'room_2', notes: 'جهاز غرفة Room 2' },
  { id: 'dev_vip1', name: 'VIP 1', device_number: 'V1', device_type: 'PS4', serial_number: 'VIP-01', group_id: 'grp_ps5_vip', room_id: 'room_vip_1', notes: 'جهاز غرفة VIP 1' },
  { id: 'dev_vip2', name: 'VIP 2', device_number: 'V2', device_type: 'PS4', serial_number: 'VIP-02', group_id: 'grp_ps5_vip', room_id: 'room_vip_2', notes: 'جهاز غرفة VIP 2' }
];

const LEGACY_SEED_PRODUCT_IDS = [
  'prod_coca', 'prod_pepsi', 'prod_seven', 'prod_water', 'prod_redbull',
  'prod_espresso', 'prod_turk_coffee', 'prod_tea', 'prod_doritos',
  'prod_chipsy', 'prod_indomie', 'prod_burger'
];

const LEGACY_SEED_CATEGORY_IDS = [
  'cat_soft_drinks', 'cat_water_juice', 'cat_energy', 'cat_snacks', 'cat_food'
];

module.exports = {
  MENU_CATEGORIES,
  MENU_PRODUCTS,
  DEFAULT_GROUPS,
  DEFAULT_ROOMS,
  DEFAULT_DEVICES,
  LEGACY_SEED_PRODUCT_IDS,
  LEGACY_SEED_CATEGORY_IDS
};
