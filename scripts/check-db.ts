import { sequelize } from '../lib/db';

async function checkDatabase() {
  try {
    // Test connection
    console.log('Testing database connection...');
    await sequelize.authenticate();
    console.log('✅ Database connection successful!');

    // Get database dialect
    const dialect = sequelize.getDialect();
    console.log(`\nDatabase dialect: ${dialect}`);

    // List all tables (PostgreSQL specific)
    console.log('\nListing database tables:');
    const [tables] = await sequelize.query(
      "SELECT table_name FROM information_schema.tables WHERE table_schema = 'public'"
    );
    console.log(tables);

    // Check if products table exists and its structure
    try {
      console.log('\nChecking products table structure:');
      const [columns] = await sequelize.query(
        `SELECT column_name, data_type, is_nullable, column_default 
         FROM information_schema.columns 
         WHERE table_name = 'products'`
      );
      console.log(columns);
    } catch (e: any) {
      console.error('❌ Error checking products table:', e.message);
    }

    // Check if there are any products
    try {
      console.log('\nChecking for products:');
      const [results] = await sequelize.query('SELECT COUNT(*) as count FROM products');
      const count = (results as any[])[0]?.count || 0;
      console.log('Total products:', count);
    } catch (e: any) {
      console.error('❌ Error counting products:', e.message);
    }

  } catch (error) {
    console.error('❌ Database connection failed:', error);
  } finally {
    await sequelize.close();
  }
}

checkDatabase();
