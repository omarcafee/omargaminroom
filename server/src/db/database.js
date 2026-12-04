const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

const { getDatabasePath } = require('../utils/vaultManager');

const dbPath = getDatabasePath();
const dbDir = path.dirname(dbPath);

if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

// If master database in hidden vault does not exist yet, migrate from local fallback if available
const localTemplate = path.resolve(__dirname, '../../data/ps_cafe.db');
if (path.resolve(dbPath) !== path.resolve(localTemplate) && !fs.existsSync(dbPath) && fs.existsSync(localTemplate)) {
  try {
    fs.copyFileSync(localTemplate, dbPath);
  } catch (e) {
    // Ignore and let schema initialization handle it
  }
}

const db = new Database(dbPath, {
  // verbose: console.log
});

// Enable WAL mode for high concurrency, fast reads & writes
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');
db.pragma('synchronous = NORMAL');
db.pragma('cache_size = -64000'); // 64MB cache

// Initialize schema
const schemaPath = path.resolve(__dirname, 'schema.sql');
const schema = fs.readFileSync(schemaPath, 'utf-8');
db.exec(schema);

// One-time non-destructive migrations
const dbUserVersion = db.pragma('user_version', { simple: true });
const existingUsersCount = db.prepare('SELECT COUNT(*) as c FROM users').get().c;

if (existingUsersCount === 0) {
  // Brand new database: seedDatabase() will populate latest defaults right after this
  db.pragma('user_version = 3');
} else {
  if (dbUserVersion < 1) {
    try {
      db.prepare('UPDATE settings SET thermal_width = 80 WHERE id = 1 AND thermal_width = 40').run();
      db.pragma('user_version = 1');
    } catch (_) {}
  }

  if (dbUserVersion < 2) {
    try {
      const {
        MENU_CATEGORIES,
        MENU_PRODUCTS,
        DEFAULT_GROUPS,
        DEFAULT_ROOMS,
        DEFAULT_DEVICES,
        LEGACY_SEED_PRODUCT_IDS,
        LEGACY_SEED_CATEGORY_IDS
      } = require('./defaultCatalog');

      db.transaction(() => {
        // 1. Ensure menu categories exist
        const upsertCat = db.prepare(`
          INSERT INTO product_categories (id, name, name_en, icon, sort_order)
          VALUES (?, ?, ?, ?, ?)
          ON CONFLICT(id) DO UPDATE SET
            name = excluded.name,
            name_en = excluded.name_en,
            icon = excluded.icon,
            sort_order = excluded.sort_order
        `);
        for (const c of MENU_CATEGORIES) {
          upsertCat.run(c.id, c.name, c.name_en, c.icon, c.sort_order);
        }

        // 2. Replace old dummy seed products (if not in active running sessions) and insert all 30 menu products
        for (const legacyId of LEGACY_SEED_PRODUCT_IDS) {
          const activeOrder = db.prepare(`
            SELECT 1 FROM session_orders so
            JOIN sessions s ON so.session_id = s.id
            WHERE so.product_id = ? AND s.status IN ('running', 'paused', 'time_expired')
            LIMIT 1
          `).get(legacyId);
          if (!activeOrder) {
            db.prepare('UPDATE invoice_items SET product_id = NULL WHERE product_id = ?').run(legacyId);
            db.prepare('DELETE FROM session_orders WHERE product_id = ?').run(legacyId);
            db.prepare('DELETE FROM inventory_transactions WHERE product_id = ?').run(legacyId);
            db.prepare('DELETE FROM products WHERE id = ?').run(legacyId);
          }
        }

        const upsertProd = db.prepare(`
          INSERT INTO products (id, name, name_en, category_id, sku, barcode, selling_price, cost_price, stock_quantity, min_stock_alert, unit, is_active)
          VALUES (?, ?, ?, ?, ?, NULL, ?, ?, ?, ?, ?, 1)
          ON CONFLICT(id) DO UPDATE SET
            name = excluded.name,
            name_en = excluded.name_en,
            category_id = excluded.category_id,
            sku = excluded.sku,
            selling_price = excluded.selling_price,
            cost_price = excluded.cost_price,
            stock_quantity = excluded.stock_quantity,
            is_active = 1
        `);
        for (const p of MENU_PRODUCTS) {
          upsertProd.run(p.id, p.name, p.name_en, p.category_id, p.sku, p.selling_price, p.cost_price, p.stock_quantity, p.min_stock_alert, p.unit);
        }

        for (const legacyCatId of LEGACY_SEED_CATEGORY_IDS) {
          const used = db.prepare('SELECT COUNT(*) as c FROM products WHERE category_id = ?').get(legacyCatId).c;
          if (used === 0) {
            db.prepare('DELETE FROM product_categories WHERE id = ?').run(legacyCatId);
          }
        }

        // 3. If DB still holds the original dummy seeded devices (dev_05..dev_08 or PS5 #01) and no active sessions, update to new default rooms/devices
        const activeSessionsCount = db.prepare(`
          SELECT COUNT(*) as c FROM sessions WHERE status IN ('running', 'paused', 'time_expired')
        `).get().c;
        const hasLegacySeedDevices = db.prepare(`
          SELECT COUNT(*) as c FROM devices
          WHERE id IN ('dev_05', 'dev_06', 'dev_07', 'dev_08')
             OR (id = 'dev_01' AND name = 'PS5 #01')
        `).get().c;

        if (activeSessionsCount === 0 && hasLegacySeedDevices > 0) {
          const legacyDeviceIds = ['dev_01', 'dev_02', 'dev_03', 'dev_04', 'dev_05', 'dev_06', 'dev_07', 'dev_08', 'dev_vip1', 'dev_vip2'];
          for (const dId of legacyDeviceIds) {
            db.prepare('DELETE FROM session_transfers WHERE from_device_id = ? OR to_device_id = ?').run(dId, dId);
            db.prepare('DELETE FROM bookings WHERE device_id = ?').run(dId);
            db.prepare('DELETE FROM device_maintenance WHERE device_id = ?').run(dId);
            db.prepare('DELETE FROM sessions WHERE device_id = ?').run(dId);
            db.prepare('DELETE FROM devices WHERE id = ?').run(dId);
          }

          const upsertGroup = db.prepare(`
            INSERT INTO groups (id, name, name_en, description, device_type, default_single_price, default_multi_price, fixed_price_1h_single, fixed_price_1h_multi)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            ON CONFLICT(id) DO UPDATE SET
              name = excluded.name,
              name_en = excluded.name_en,
              device_type = excluded.device_type,
              default_single_price = excluded.default_single_price,
              default_multi_price = excluded.default_multi_price
          `);
          for (const g of DEFAULT_GROUPS) {
            upsertGroup.run(g.id, g.name, g.name_en, g.description, g.device_type, g.default_single_price, g.default_multi_price, g.default_single_price, g.default_multi_price);
          }

          // Remove unused legacy PS5 standard group if no custom devices remain in it
          const ps5StdUsed = db.prepare("SELECT COUNT(*) as c FROM devices WHERE group_id = 'grp_ps5_std'").get().c;
          if (ps5StdUsed === 0) {
            db.prepare("DELETE FROM groups WHERE id = 'grp_ps5_std'").run();
          }

          const upsertRoom = db.prepare(`
            INSERT INTO rooms (id, name, name_en, description, capacity, single_price, multi_price, is_vip, status)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'active')
            ON CONFLICT(id) DO UPDATE SET
              name = excluded.name,
              name_en = excluded.name_en,
              single_price = excluded.single_price,
              multi_price = excluded.multi_price,
              is_vip = excluded.is_vip
          `);
          for (const r of DEFAULT_ROOMS) {
            upsertRoom.run(r.id, r.name, r.name_en, r.description, r.capacity, r.single_price, r.multi_price, r.is_vip);
          }

          const insertDevice = db.prepare(`
            INSERT OR REPLACE INTO devices (id, name, device_number, device_type, serial_number, group_id, room_id, status, notes)
            VALUES (?, ?, ?, ?, ?, ?, ?, 'available', ?)
          `);
          for (const d of DEFAULT_DEVICES) {
            insertDevice.run(d.id, d.name, d.device_number, d.device_type, d.serial_number, d.group_id, d.room_id, d.notes);
          }
        }
      })();

      db.pragma('user_version = 2');
    } catch (migErr) {
      console.error('[DB Migration v2 Warning]:', migErr.message);
    }
  }

  if (dbUserVersion < 3) {
    try {
      db.transaction(() => {
        // Ensure all groups & devices default to PS4 (no PS5 devices)
        db.prepare("UPDATE groups SET device_type = 'PS4' WHERE device_type = 'PS5' OR id IN ('grp_ps4_std', 'grp_rooms_std', 'grp_ps5_vip')").run();
        db.prepare("UPDATE devices SET device_type = 'PS4' WHERE device_type = 'PS5' OR id IN ('dev_01', 'dev_02', 'dev_03', 'dev_04', 'dev_room1', 'dev_room2', 'dev_vip1', 'dev_vip2')").run();
        db.prepare("UPDATE games SET platform = 'PS4' WHERE platform = 'PS5' AND id IN ('gm_01', 'gm_02', 'gm_03', 'gm_04', 'gm_05', 'gm_06')").run();

        // Update store profile defaults cleanly without touching devices/invoices
        db.prepare(`
          UPDATE settings
          SET store_name = 'المستشفي',
              store_name_en = 'المستشفي',
              phone = '01009768354',
              address = '٥ شارع عيد بحيري - م.البكاري',
              invoice_footer_msg = 'شكرا لزيارتكم المستشفي بلايستيشن كافيه'
          WHERE id = 1
        `).run();
      })();
      db.pragma('user_version = 3');
    } catch (migErr) {
      console.error('[DB Migration v3 Warning]:', migErr.message);
    }
  }
}

module.exports = db;
