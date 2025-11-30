const bcrypt = require('bcryptjs');
const pool = require('../src/config/database');

async function seed() {
  try {
    console.log('🌱 Seeding database...');

    // Create sample users
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash('password123', salt);

    const userResult = await pool.query(
      `INSERT INTO users (email, password_hash, first_name, last_name, role)
       VALUES 
       ($1, $2, $3, $4, $5),
       ($6, $7, $8, $9, $10)
       RETURNING id, email`,
      [
        'admin@evzone.com', hashedPassword, 'Admin', 'User', 'admin',
        'operator@evzone.com', hashedPassword, 'Operator', 'User', 'operator',
      ]
    );

    const adminId = userResult.rows[0].id;
    const operatorId = userResult.rows[1].id;

    console.log('✅ Users created');

    // Create sample sites
    const siteResult = await pool.query(
      `INSERT INTO sites (user_id, name, address, city, country, latitude, longitude)
       VALUES 
       ($1, $2, $3, $4, $5, $6, $7)
       RETURNING id`,
      [adminId, 'Downtown Charging Hub', '123 Main St', 'Washington', 'DC', 38.9072, -77.0369]
    );

    const siteId = siteResult.rows[0].id;
    console.log('✅ Sites created');

    // Create sample chargers
    await pool.query(
      `INSERT INTO chargers (site_id, name, model, serial_number, connector_count, status)
       VALUES 
       ($1, $2, $3, $4, $5, $6),
       ($7, $8, $9, $10, $11, $12)`,
      [
        siteId, 'Charger 1', 'Tesla V3', 'SN001', 2, 'available',
        siteId, 'Charger 2', 'ABB Terra', 'SN002', 1, 'occupied',
      ]
    );

    console.log('✅ Chargers created');

    // Create sample pricing plan
    const pricingResult = await pool.query(
      `INSERT INTO pricing_plans (site_id, name, pricing_type, per_kwh_price)
       VALUES ($1, $2, $3, $4)
       RETURNING id`,
      [siteId, 'Standard Rate', 'per_kwh', 0.35]
    );

    console.log('✅ Pricing plans created');

    console.log('✅ Database seeded successfully');
    console.log('\n📌 Test Credentials:');
    console.log('   Admin: admin@evzone.com / password123');
    console.log('   Operator: operator@evzone.com / password123');

    process.exit(0);
  } catch (error) {
    console.error('❌ Seed error:', error.message);
    process.exit(1);
  }
}

seed();
