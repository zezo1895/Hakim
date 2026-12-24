const mysql  = require("mysql2/promise");
require("dotenv").config();

// معظم خدمات استضافة MySQL الخارجية (Aiven, Railway, PlanetScale, ...)
// بتطلب اتصال مشفّر بـ SSL. لو DB_SSL=true في الـ env هنفعّله تلقائيًا.
const useSSL = process.env.DB_SSL === "true";
const sslConfig = useSSL
  ? {
      ssl: process.env.DB_CA_CERT
        ? { ca: process.env.DB_CA_CERT, rejectUnauthorized: true }
        : { rejectUnauthorized: process.env.DB_SSL_REJECT_UNAUTHORIZED === "true" },
    }
  : {};

const pool = mysql.createPool({
  host:             process.env.DB_HOST,
  port:             process.env.DB_PORT ? Number(process.env.DB_PORT) : 3306,
  user:             process.env.DB_USER,
  password:         process.env.DB_PASSWORD,
  database:         process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit:  process.env.VERCEL ? 3 : 10,
  connectTimeout:   10000,
  timezone:         "+00:00",
  ...sslConfig,
});

pool.on('connection', function (connection) {
  connection.query('SET SESSION group_concat_max_len = 1000000');
});

// Auto-migration & lookup seeder function that can be run anytime safely
async function runAutoMigrations(conn = null) {
  const shouldRelease = !conn;
  const connection = conn || (await pool.getConnection());

  const log = [];
  try {
    // 1. Check and add columns to products table safely
    try {
      const [cols] = await connection.query("SHOW COLUMNS FROM products");
      const colNames = cols.map(c => c.Field);

      if (!colNames.includes("views_count")) {
        await connection.query("ALTER TABLE products ADD COLUMN views_count INT DEFAULT 0");
        log.push("Added views_count column");
      }
      if (!colNames.includes("model_url")) {
        await connection.query("ALTER TABLE products ADD COLUMN model_url VARCHAR(1000) DEFAULT NULL");
        log.push("Added model_url column");
      }
      if (!colNames.includes("model_file_id")) {
        await connection.query("ALTER TABLE products ADD COLUMN model_file_id VARCHAR(255) DEFAULT NULL");
        log.push("Added model_file_id column");
      }
      if (!colNames.includes("is_published")) {
        await connection.query("ALTER TABLE products ADD COLUMN is_published TINYINT(1) NOT NULL DEFAULT 1");
        log.push("Added is_published column");
      }
      const b2bColumns = [
        ["temp_range", "VARCHAR(100) DEFAULT NULL"],
        ["pack_carton", "INT DEFAULT NULL"],
        ["sell_unit", "VARCHAR(50) DEFAULT NULL"],
        ["dimensions_mm", "VARCHAR(100) DEFAULT NULL"],
        ["weight_g", "DECIMAL(10,2) DEFAULT NULL"],
        ["printable", "TINYINT(1) DEFAULT NULL"],
        ["moq", "INT DEFAULT NULL"],
        ["colors", "VARCHAR(255) DEFAULT NULL"],
      ];
      for (const [colName, colDef] of b2bColumns) {
        if (!colNames.includes(colName)) {
          await connection.query(`ALTER TABLE products ADD COLUMN ${colName} ${colDef}`);
          log.push(`Added ${colName} column`);
        }
      }
    } catch (colErr) {
      log.push(`Column check error: ${colErr.message}`);
    }

    // 1b. Safely draft obvious test products (ddd / 666) so visitors never see them
    try {
      const [draftRes] = await connection.query(`
        UPDATE products
        SET is_published = 0
        WHERE is_published = 1
          AND (
            LOWER(TRIM(COALESCE(code, ''))) IN ('ddd', '666')
            OR LOWER(TRIM(COALESCE(name, ''))) IN ('ddd', '666')
          )
      `);
      if (draftRes && draftRes.affectedRows > 0) {
        log.push(`Drafted ${draftRes.affectedRows} test product(s) (ddd/666)`);
      }
    } catch (draftErr) {
      log.push(`Test product draft check: ${draftErr.message}`);
    }

    // 2. Ensure aluminium categories, materials, and types exist
    try {
      await connection.query(`
        INSERT INTO material_categories (id, name)
        VALUES ('al-cat-01', 'ألومنيوم')
        ON DUPLICATE KEY UPDATE name = 'ألومنيوم'
      `);
      log.push("Seeded category al-cat-01");
    } catch (e) {
      log.push(`Category seed: ${e.message}`);
    }

    try {
      const defaultAluminiumMaterials = [
        { id: 'al-mat-01', name: 'قطاعات ألومنيوم عامة' },
        { id: 'al-mat-02', name: 'أبواب وشبابيك' },
        { id: 'al-mat-03', name: 'واجهات وكرتن وول' },
        { id: 'al-mat-04', name: 'مطابخ وديكور' },
        { id: 'al-mat-05', name: 'قطاعات إنشائية ومعمارية' },
      ];

      for (const item of defaultAluminiumMaterials) {
        const [existing] = await connection.query(
          "SELECT id FROM materials WHERE category_id = 'al-cat-01' AND (id = ? OR name = ?)",
          [item.id, item.name]
        );
        if (!existing.length) {
          await connection.query(
            "INSERT INTO materials (id, category_id, name) VALUES (?, 'al-cat-01', ?)",
            [item.id, item.name]
          );
          log.push(`Seeded aluminium subcategory: ${item.name}`);
        }
      }
    } catch (e) {
      log.push(`Aluminium subcategories seed error: ${e.message}`);
    }

    try {
      await connection.query(`
        INSERT INTO product_types (id, name)
        VALUES ('al-type-01', 'قطاع ألومنيوم')
        ON DUPLICATE KEY UPDATE name = 'قطاع ألومنيوم'
      `);
      log.push("Seeded type al-type-01");
    } catch (e) {
      log.push(`Type seed: ${e.message}`);
    }

    // 3. Unique code constraint
    try {
      await connection.query('ALTER TABLE products ADD CONSTRAINT unique_code UNIQUE (code)');
    } catch (e) {}

    // 4. search_logs table
    try {
      await connection.query(`
        CREATE TABLE IF NOT EXISTS search_logs (
          id INT AUTO_INCREMENT PRIMARY KEY,
          query VARCHAR(255) NOT NULL,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
      `);
    } catch (e) {}

    // 5. product_related_groups table
    try {
      await connection.query(`
        CREATE TABLE IF NOT EXISTS product_related_groups (
          product_id VARCHAR(36) NOT NULL,
          group_id VARCHAR(36) NOT NULL,
          PRIMARY KEY (product_id, group_id)
        )
      `);
    } catch (e) {}

    // 6. app_version table
    try {
      await connection.query(`
        CREATE TABLE IF NOT EXISTS app_version (
          id INT PRIMARY KEY DEFAULT 1,
          latest_version VARCHAR(50) NOT NULL DEFAULT '1.0.0',
          download_url TEXT NOT NULL,
          force_update BOOLEAN DEFAULT TRUE,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
        )
      `);
      const [rows] = await connection.query('SELECT COUNT(*) as count FROM app_version');
      if (rows[0].count === 0) {
        await connection.query(`
          INSERT INTO app_version (id, latest_version, download_url, force_update) 
          VALUES (1, '1.0.0', 'https://expo.dev/', true)
        `);
      }
    } catch (e) {}

    // 7. site_settings table (Single Source of Truth)
    try {
      await connection.query(`
        CREATE TABLE IF NOT EXISTS site_settings (
          id                 INT PRIMARY KEY DEFAULT 1,
          brand_name_ar      VARCHAR(255) NOT NULL DEFAULT 'مجموعة حكيم الصناعية',
          brand_name_en      VARCHAR(255) NOT NULL DEFAULT 'Hakim Group',
          hq_address_ar      VARCHAR(500) NOT NULL DEFAULT '65 شارع مصطفى النحاس - الحي الثامن - مدينة نصر - القاهرة - 11765 - مصر',
          hq_address_en      VARCHAR(500) NOT NULL DEFAULT '65 Mostafa El-Nahas St., 8th District, Nasr City, Cairo 11765, Egypt',
          factory_address_ar VARCHAR(500) NOT NULL DEFAULT 'المنطقة الصناعية، العاشر من رمضان، الشرقية، مصر',
          factory_address_en VARCHAR(500) NOT NULL DEFAULT 'Industrial Zone, 10th of Ramadan City, Sharqia, Egypt',
          hotline_mobile     VARCHAR(50)  NOT NULL DEFAULT '+201144505900',
          whatsapp_number    VARCHAR(50)  NOT NULL DEFAULT '201144505900',
          email              VARCHAR(255) NOT NULL DEFAULT 'info@hakimplast.net',
          working_hours_ar   VARCHAR(255) NOT NULL DEFAULT 'السبت – الخميس: 9:00 صباحاً – 5:00 مساءً',
          working_hours_en   VARCHAR(255) NOT NULL DEFAULT 'Saturday – Thursday: 9:00 AM – 5:00 PM',
          socials_json       TEXT,
          kpis_json          TEXT,
          ai_enabled         TINYINT(1)   NOT NULL DEFAULT 1,
          updated_at         TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
        )
      `);
      const [sRows] = await connection.query('SELECT COUNT(*) as count FROM site_settings WHERE id = 1');
      if (sRows[0].count === 0) {
        await connection.query(
          `INSERT INTO site_settings (id, socials_json, kpis_json) VALUES (1, ?, ?)`,
          [
            JSON.stringify({
              facebook: "https://www.facebook.com/share/1BywyvTx9T/?mibextid=wwXIfr",
              instagram: "https://www.instagram.com/hakimgroupofficial",
              linkedin: "https://www.linkedin.com/company/hakim-misr-paco",
            }),
            JSON.stringify({
              years: 50,
              clients: 4000,
              branches: 31,
              factories: 4,
              export_markets: 25,
              area_sqm: 255000,
            }),
          ]
        );
        log.push("Seeded site_settings row 1");
      }
    } catch (e) {
      log.push(`site_settings seed error: ${e.message}`);
    }

    // 8. quote_requests table
    try {
      await connection.query(`
        CREATE TABLE IF NOT EXISTS quote_requests (
          id         VARCHAR(36) PRIMARY KEY,
          name       VARCHAR(255) DEFAULT NULL,
          company    VARCHAR(255) DEFAULT NULL,
          phone      VARCHAR(50)  DEFAULT NULL,
          items_json TEXT,
          message    TEXT,
          source     VARCHAR(50)  NOT NULL DEFAULT 'cart',
          status     ENUM('new','contacted','closed') NOT NULL DEFAULT 'new',
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
        )
      `);
      log.push("Ensured quote_requests table");
    } catch (e) {
      log.push(`quote_requests table error: ${e.message}`);
    }

    // 9. Phase 3 Tables (RBAC, Audit Logs, Branches, Certificates, Catalogues, Clients, News, Policies, Manufacturing)
    const phase3Statements = [
      `CREATE TABLE IF NOT EXISTS admin_users (
        id            VARCHAR(36) PRIMARY KEY,
        username      VARCHAR(100) NOT NULL UNIQUE,
        password_hash VARCHAR(255) NOT NULL,
        full_name     VARCHAR(150) NOT NULL,
        role          ENUM('super_admin','editor','sales') NOT NULL DEFAULT 'editor',
        is_active     TINYINT(1) NOT NULL DEFAULT 1,
        created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )`,
      `CREATE TABLE IF NOT EXISTS audit_logs (
        id             VARCHAR(36) PRIMARY KEY,
        actor_username VARCHAR(100) NOT NULL,
        actor_role     VARCHAR(40)  NOT NULL,
        action         VARCHAR(60)  NOT NULL,
        entity_type    VARCHAR(60)  NOT NULL,
        entity_id      VARCHAR(64)  DEFAULT NULL,
        details_json   TEXT,
        created_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )`,
      `CREATE TABLE IF NOT EXISTS branches (
        id              VARCHAR(36) PRIMARY KEY,
        code            VARCHAR(30)  NOT NULL UNIQUE,
        type            ENUM('branch','factory') NOT NULL DEFAULT 'branch',
        name_ar         VARCHAR(255) NOT NULL,
        name_en         VARCHAR(255) DEFAULT NULL,
        city_ar         VARCHAR(100) DEFAULT NULL,
        city_en         VARCHAR(100) DEFAULT NULL,
        governorate     VARCHAR(100) DEFAULT NULL,
        address_ar      VARCHAR(500) NOT NULL,
        address_en      VARCHAR(500) DEFAULT NULL,
        sectors_json    TEXT,
        hours           VARCHAR(100) DEFAULT NULL,
        mobile          VARCHAR(50)  DEFAULT NULL,
        landline        VARCHAR(50)  DEFAULT NULL,
        lat             DECIMAL(10,7) DEFAULT NULL,
        lng             DECIMAL(10,7) DEFAULT NULL,
        google_maps_url VARCHAR(500) DEFAULT NULL,
        is_published    TINYINT(1) NOT NULL DEFAULT 1,
        sort_order      INT DEFAULT 0,
        created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )`,
      `CREATE TABLE IF NOT EXISTS certificates (
        id             VARCHAR(36) PRIMARY KEY,
        code           VARCHAR(100) DEFAULT NULL,
        title_ar       VARCHAR(255) NOT NULL,
        title_en       VARCHAR(255) DEFAULT NULL,
        category       ENUM('iso','food_safety','env_gov') NOT NULL DEFAULT 'iso',
        issuer         VARCHAR(255) DEFAULT NULL,
        description_ar TEXT,
        pdf_url        VARCHAR(1000) DEFAULT NULL,
        thumbnail_url  VARCHAR(1000) DEFAULT NULL,
        issued_at      VARCHAR(30)  DEFAULT NULL,
        expires_at     VARCHAR(30)  DEFAULT NULL,
        is_published   TINYINT(1) NOT NULL DEFAULT 1,
        sort_order     INT DEFAULT 0,
        created_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )`,
      `CREATE TABLE IF NOT EXISTS catalogues (
        id             VARCHAR(36) PRIMARY KEY,
        title_ar       VARCHAR(255) NOT NULL,
        title_en       VARCHAR(255) DEFAULT NULL,
        sector         VARCHAR(100) DEFAULT 'packaging',
        description_ar TEXT,
        pdf_url        VARCHAR(1000) NOT NULL,
        cover_url      VARCHAR(1000) DEFAULT NULL,
        downloads      INT NOT NULL DEFAULT 0,
        is_published   TINYINT(1) NOT NULL DEFAULT 1,
        sort_order     INT DEFAULT 0,
        created_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )`,
      `CREATE TABLE IF NOT EXISTS clients (
        id           VARCHAR(36) PRIMARY KEY,
        name         VARCHAR(255) NOT NULL UNIQUE,
        logo_url     VARCHAR(1000) DEFAULT NULL,
        sector       VARCHAR(100) DEFAULT 'packaging',
        website_url  VARCHAR(500) DEFAULT NULL,
        is_published TINYINT(1) NOT NULL DEFAULT 1,
        sort_order   INT DEFAULT 0,
        created_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )`,
      `CREATE TABLE IF NOT EXISTS news (
        id           VARCHAR(36) PRIMARY KEY,
        slug         VARCHAR(200) NOT NULL UNIQUE,
        category     VARCHAR(100) DEFAULT 'إنجاز',
        title_ar     VARCHAR(255) NOT NULL,
        title_en     VARCHAR(255) DEFAULT NULL,
        excerpt_ar   TEXT,
        body_ar      LONGTEXT,
        body_en      LONGTEXT,
        cover_url    VARCHAR(1000) DEFAULT NULL,
        published_at VARCHAR(30)  DEFAULT NULL,
        is_published TINYINT(1) NOT NULL DEFAULT 1,
        created_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )`,
      `CREATE TABLE IF NOT EXISTS policies (
        policy_key VARCHAR(40) PRIMARY KEY,
        title_ar   VARCHAR(255) NOT NULL,
        title_en   VARCHAR(255) DEFAULT NULL,
        body_ar    LONGTEXT,
        body_en    LONGTEXT,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )`,
      `CREATE TABLE IF NOT EXISTS manufacturing_content (
        id           INT PRIMARY KEY DEFAULT 1,
        content_json LONGTEXT,
        updated_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )`,
    ];

    for (const stmt of phase3Statements) {
      try {
        await connection.query(stmt);
      } catch (e) {
        log.push(`Phase 3 DDL error: ${e.message}`);
      }
    }

    // 10. Idempotent Phase 3 Seed Data (only inserts when table is empty)
    try {
      const crypto = require("crypto");
      const seed = require("./phase3SeedData");

      let backfilledBranches = 0;
      let addedBranches = 0;
      for (const b of seed.SEED_BRANCHES) {
        const mapsUrl =
          b.google_maps_url ||
          (b.lat != null && b.lng != null ? `https://maps.google.com/?q=${b.lat},${b.lng}` : null);
        const [ins] = await connection.query(
          `INSERT IGNORE INTO branches (id, code, type, name_ar, name_en, city_ar, city_en, governorate, address_ar, address_en, sectors_json, hours, mobile, landline, lat, lng, google_maps_url, is_published, sort_order)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?)`,
          [
            crypto.randomUUID(), b.code, b.type, b.name_ar, b.name_en || null,
            b.city_ar || null, b.city_en || null, b.governorate || null,
            b.address_ar, b.address_en || null, JSON.stringify(b.sectors || ["packaging"]),
            b.hours || null, b.mobile || null, b.landline || null,
            b.lat ?? null, b.lng ?? null, mapsUrl, b.sort_order || 0,
          ]
        );
        if (ins && ins.affectedRows > 0) {
          addedBranches++;
        } else if (b.lat != null || b.lng != null || mapsUrl || b.mobile) {
          const [upd] = await connection.query(
            `UPDATE branches
             SET lat = COALESCE(lat, ?),
                 lng = COALESCE(lng, ?),
                 google_maps_url = COALESCE(google_maps_url, ?),
                 mobile = COALESCE(mobile, ?)
             WHERE code = ? AND (lat IS NULL OR lng IS NULL OR google_maps_url IS NULL OR mobile IS NULL)`,
            [b.lat ?? null, b.lng ?? null, mapsUrl, b.mobile || null, b.code]
          );
          if (upd && upd.affectedRows > 0) backfilledBranches++;
        }
      }
      if (addedBranches > 0) log.push(`Seeded ${addedBranches} missing branches/factories`);
      if (backfilledBranches > 0) log.push(`Backfilled GPS/links/mobile for ${backfilledBranches} branches`);

      const [[{ c: certCount }]] = await connection.query("SELECT COUNT(*) AS c FROM certificates");
      if (certCount === 0) {
        for (const cert of seed.SEED_CERTIFICATES) {
          await connection.query(
            `INSERT INTO certificates (id, code, title_ar, title_en, category, issuer, description_ar, pdf_url, thumbnail_url, issued_at, expires_at, is_published, sort_order)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?)`,
            [
              crypto.randomUUID(), cert.code, cert.title_ar, cert.title_en, cert.category,
              cert.issuer, cert.description_ar, cert.pdf_url, cert.thumbnail_url,
              cert.issued_at, cert.expires_at, cert.sort_order,
            ]
          );
        }
        log.push(`Seeded ${seed.SEED_CERTIFICATES.length} certificates`);
      }

      const [[{ c: catCount }]] = await connection.query("SELECT COUNT(*) AS c FROM catalogues");
      if (catCount === 0) {
        for (const cat of seed.SEED_CATALOGUES) {
          await connection.query(
            `INSERT INTO catalogues (id, title_ar, title_en, sector, description_ar, pdf_url, cover_url, is_published, sort_order)
             VALUES (?, ?, ?, ?, ?, ?, ?, 1, ?)`,
            [
              crypto.randomUUID(), cat.title_ar, cat.title_en, cat.sector,
              cat.description_ar, cat.pdf_url, cat.cover_url, cat.sort_order,
            ]
          );
        }
        log.push(`Seeded ${seed.SEED_CATALOGUES.length} catalogues`);
      }

      const [[{ c: cliCount }]] = await connection.query("SELECT COUNT(*) AS c FROM clients");
      if (cliCount === 0) {
        for (const cli of seed.SEED_CLIENTS) {
          await connection.query(
            `INSERT IGNORE INTO clients (id, name, logo_url, sector, is_published, sort_order)
             VALUES (?, ?, ?, ?, 1, ?)`,
            [crypto.randomUUID(), cli.name, cli.logo_url || null, cli.sector, cli.sort_order]
          );
        }
        log.push(`Seeded ${seed.SEED_CLIENTS.length} clients`);
      } else {
        let backfilledClients = 0;
        for (const cli of seed.SEED_CLIENTS) {
          if (!cli.logo_url) continue;
          const [upd] = await connection.query(
            `UPDATE clients SET logo_url = ? WHERE name = ? AND (logo_url IS NULL OR logo_url = '')`,
            [cli.logo_url, cli.name]
          );
          if (upd && upd.affectedRows > 0) backfilledClients++;
        }
        if (backfilledClients > 0) log.push(`Backfilled logos for ${backfilledClients} clients`);
      }

      const [[{ c: nCount }]] = await connection.query("SELECT COUNT(*) AS c FROM news");
      if (nCount === 0) {
        for (const n of seed.SEED_NEWS) {
          await connection.query(
            `INSERT IGNORE INTO news (id, slug, category, title_ar, title_en, excerpt_ar, body_ar, body_en, published_at, is_published)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1)`,
            [
              crypto.randomUUID(), n.slug, n.category, n.title_ar, n.title_en,
              n.excerpt_ar, n.body_ar, n.body_en, n.published_at,
            ]
          );
        }
        log.push(`Seeded ${seed.SEED_NEWS.length} news articles`);
      }

      await connection.query("DELETE FROM policies WHERE policy_key = 'cookies'");
      const [[{ c: pCount }]] = await connection.query("SELECT COUNT(*) AS c FROM policies");
      if (pCount === 0) {
        for (const pol of seed.SEED_POLICIES) {
          await connection.query(
            `INSERT IGNORE INTO policies (policy_key, title_ar, title_en, body_ar, body_en)
             VALUES (?, ?, ?, ?, ?)`,
            [pol.policy_key, pol.title_ar, pol.title_en, pol.body_ar, pol.body_en]
          );
        }
        log.push(`Seeded ${seed.SEED_POLICIES.length} policies`);
      }

      const [[{ c: mCount }]] = await connection.query("SELECT COUNT(*) AS c FROM manufacturing_content WHERE id = 1");
      if (mCount === 0) {
        await connection.query(
          "INSERT IGNORE INTO manufacturing_content (id, content_json) VALUES (1, ?)",
          [JSON.stringify(seed.SEED_MANUFACTURING)]
        );
        log.push("Seeded manufacturing_content");
      }
    } catch (seedErr) {
      log.push(`Phase 3 seed error: ${seedErr.message}`);
    }

    return log;
  } finally {
    if (shouldRelease) connection.release();
  }
}

// Test connection on startup and run auto-migrations only outside Vercel.
// On Vercel, trigger POST /api/products/migrate-schema manually once (adminAuth).
if (!process.env.VERCEL) {
  pool.getConnection()
    .then(async (c) => { 
      console.log("✅ MySQL connected");
      const logs = await runAutoMigrations(c);
      console.log("🛠️ Migrations complete:", logs);
      c.release(); 
    })
    .catch((e) => { 
      console.error("❌ MySQL connection failed:", e.message); 
    });
}

pool.runAutoMigrations = runAutoMigrations;

module.exports = pool;