const db = require('./database');
const bcrypt = require('bcryptjs');
const {
  MENU_CATEGORIES,
  MENU_PRODUCTS,
  DEFAULT_GROUPS,
  DEFAULT_ROOMS,
  DEFAULT_DEVICES
} = require('./defaultCatalog');

function seedDatabase() {
  console.log('Seeding database with realistic PlayStation Lounge data...');

  // Check if users already exist
  const existingUsers = db.prepare('SELECT COUNT(*) as count FROM users').get();
  if (existingUsers.count > 0) {
    console.log('Database already seeded. Skipping initial seed.');
    return;
  }

  const runTransaction = db.transaction(() => {
    // 1. Settings
    db.prepare(`
      INSERT OR REPLACE INTO settings (
        id, store_name, store_name_en, phone, address, currency, currency_symbol,
        round_method, min_charge_minutes, peak_hours_enabled, peak_start_time, peak_end_time,
        peak_surcharge_percent, thermal_width, invoice_footer_msg, language, theme
      ) VALUES (
        1, 'PS Lounge Gaming Center', 'PS Lounge Gaming Center', '01012345678', 'شارع النصر - المعادي - القاهرة',
        'EGP', 'ج.م', 'minute', 15, 0, '18:00', '02:00', 20.0, 80,
        'شكراً لزيارتكم لـ PS Lounge Gaming Center! نرجو لكم وقتاً ممتعاً دائماً.', 'ar', 'dark'
      )
    `).run();

    // 2. Users (Passwords: admin123, manager123, cashier123)
    const salt = bcrypt.genSaltSync(10);
    const adminPass = bcrypt.hashSync('admin123', salt);
    const managerPass = bcrypt.hashSync('manager123', salt);
    const cashierPass = bcrypt.hashSync('cashier123', salt);

    const adminId = 'usr_admin_01';
    const managerId = 'usr_manager_01';
    const cashierId = 'usr_cashier_01';

    const insertUser = db.prepare(`
      INSERT INTO users (id, username, password_hash, full_name, phone, role, is_active)
      VALUES (?, ?, ?, ?, ?, ?, 1)
    `);

    insertUser.run(adminId, 'admin', adminPass, 'المدير العام', '01000000001', 'admin');
    insertUser.run(managerId, 'manager', managerPass, 'مدير الفرع', '01000000002', 'manager');
    insertUser.run(cashierId, 'cashier', cashierPass, 'أحمد', '01000000003', 'cashier');

    // 3. Roles & Permissions
    const insertPerm = db.prepare('INSERT OR IGNORE INTO roles_permissions (role, permission) VALUES (?, ?)');
    const allPerms = [
      'gaming:start', 'gaming:stop', 'gaming:pause', 'gaming:transfer', 'gaming:extend',
      'pos:order', 'invoices:create', 'invoices:discount', 'invoices:refund', 'invoices:delete',
      'shifts:open', 'shifts:close', 'cash:drawer', 'expenses:create', 'expenses:manage',
      'customers:manage', 'bookings:manage', 'inventory:manage', 'devices:manage',
      'reports:view', 'reports:export', 'users:manage', 'settings:manage', 'audit:view'
    ];

    allPerms.forEach(p => insertPerm.run('admin', p));
    [
      'gaming:start', 'gaming:stop', 'gaming:pause', 'gaming:transfer', 'gaming:extend',
      'pos:order', 'invoices:create', 'invoices:discount',
      'shifts:open', 'shifts:close', 'cash:drawer', 'expenses:create',
      'customers:manage', 'bookings:manage', 'inventory:manage', 'devices:manage',
      'reports:view', 'reports:export'
    ].forEach(p => insertPerm.run('manager', p));

    [
      'gaming:start', 'gaming:stop', 'gaming:pause', 'gaming:transfer', 'gaming:extend',
      'pos:order', 'invoices:create',
      'shifts:open', 'shifts:close', 'cash:drawer',
      'customers:manage', 'bookings:manage'
    ].forEach(p => insertPerm.run('cashier', p));

    // 4. Groups
    const insertGroup = db.prepare(`
      INSERT INTO groups (id, name, name_en, description, device_type, default_single_price, default_multi_price, fixed_price_1h_single, fixed_price_1h_multi)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (const g of DEFAULT_GROUPS) {
      insertGroup.run(g.id, g.name, g.name_en, g.description, g.device_type, g.default_single_price, g.default_multi_price, g.default_single_price, g.default_multi_price);
    }

    // 5. Rooms
    const insertRoom = db.prepare(`
      INSERT INTO rooms (id, name, name_en, description, capacity, single_price, multi_price, is_vip, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'active')
    `);
    for (const r of DEFAULT_ROOMS) {
      insertRoom.run(r.id, r.name, r.name_en, r.description, r.capacity, r.single_price, r.multi_price, r.is_vip);
    }

    // 6. Devices
    const insertDevice = db.prepare(`
      INSERT INTO devices (id, name, device_number, device_type, serial_number, group_id, room_id, status, notes)
      VALUES (?, ?, ?, ?, ?, ?, ?, 'available', ?)
    `);
    for (const d of DEFAULT_DEVICES) {
      insertDevice.run(d.id, d.name, d.device_number, d.device_type, d.serial_number, d.group_id, d.room_id, d.notes);
    }

    // 7. Games Catalog
    const insertGame = db.prepare(`
      INSERT INTO games (id, name, platform, category, multiplayer_support, max_players, notes)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);

    insertGame.run('gm_01', 'EA SPORTS FC 25', 'PS5', 'رياضة / كرة قدم', 1, 4, 'اللعبة الأكثر طلباً بالصالة');
    insertGame.run('gm_02', 'Tekken 8', 'PS5', 'قتال / Fighting', 1, 2, 'أحدث جزء قتالي بدقة 4K 60FPS');
    insertGame.run('gm_03', 'Mortal Kombat 1', 'PS5', 'قتال / Fighting', 1, 2, 'مفضلة لدى التحديات الثنائية');
    insertGame.run('gm_04', 'GTA V', 'PS5', 'أكشن / عالم مفتوح', 0, 1, 'طور القصة والأونلاين');
    insertGame.run('gm_05', 'Call of Duty: MW III', 'PS5', 'تصويب / شوتر', 1, 2, 'Split-Screen مع ميزة أونلاين');
    insertGame.run('gm_06', 'WWE 2K24', 'PS5', 'رياضة / مصارعة', 1, 4, 'أطوار متعددة وسريعة');

    // 8. Product Categories
    const insertCategory = db.prepare(`
      INSERT INTO product_categories (id, name, name_en, icon, sort_order)
      VALUES (?, ?, ?, ?, ?)
    `);
    for (const c of MENU_CATEGORIES) {
      insertCategory.run(c.id, c.name, c.name_en, c.icon, c.sort_order);
    }

    // 9. Products (Exact Menu Items & Selling Prices, Qty=100, Cost=0)
    const insertProduct = db.prepare(`
      INSERT INTO products (id, name, name_en, category_id, sku, barcode, selling_price, cost_price, stock_quantity, min_stock_alert, unit)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (const p of MENU_PRODUCTS) {
      insertProduct.run(p.id, p.name, p.name_en, p.category_id, p.sku, null, p.selling_price, p.cost_price, p.stock_quantity, p.min_stock_alert, p.unit);
    }

    // 10. Audit Log
    db.prepare(`
      INSERT INTO audit_logs (id, user_id, user_name, action, entity_type, entity_id, notes)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run('aud_01', adminId, 'المدير العام', 'SYSTEM_INITIALIZE', 'system', '1', 'تهيئة النظام والبيانات الافتراضية بنجاح');
  });

  runTransaction();
  console.log('Database seeded cleanly without dummy transactions!');
}

if (require.main === module) {
  seedDatabase();
}

module.exports = seedDatabase;
