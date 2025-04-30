const mysql = require('mysql2/promise');
const { v4: uuidv4 } = require('uuid');
const dotenv = require('dotenv');
const path = require('path');

// Load environment variables
dotenv.config({ path: path.join(__dirname, '..', '.env') });

// Database configuration
const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'farmanesia_evo',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
};

// Sample data
const users = [
  {
    id: uuidv4(),
    username: 'admin',
    password: '$2a$10$eCyODzj7TwIQdXm5u/JR9.g8wo.H6x0XDTBg8PjvLYGUKTAFSFk9G', // 'password123'
    name: 'Admin User',
    email: 'admin@farmanesia.id',
    role: 'admin',
    is_active: true,
    created_at: new Date(),
    updated_at: new Date()
  },
  {
    id: uuidv4(),
    username: 'pharmacist',
    password: '$2a$10$eCyODzj7TwIQdXm5u/JR9.g8wo.H6x0XDTBg8PjvLYGUKTAFSFk9G', // 'password123'
    name: 'Pharmacist User',
    email: 'pharmacist@farmanesia.id',
    role: 'pharmacist',
    is_active: true,
    created_at: new Date(),
    updated_at: new Date()
  }
];

const branches = [
  {
    id: uuidv4(),
    name: 'Kantor Pusat',
    address: 'Jl. Farmasi No. 123, Jakarta',
    phone: '021-1234567',
    email: 'pusat@farmanesia.id',
    is_head_office: true,
    is_active: true,
    created_at: new Date(),
    updated_at: new Date()
  },
  {
    id: uuidv4(),
    name: 'Cabang Bandung',
    address: 'Jl. Dago No. 456, Bandung',
    phone: '022-7654321',
    email: 'bandung@farmanesia.id',
    is_head_office: false,
    is_active: true,
    created_at: new Date(),
    updated_at: new Date()
  }
];

const categories = [
  {
    id: uuidv4(),
    name: 'Antibiotik',
    description: 'Obat untuk membunuh bakteri',
    is_active: true,
    created_at: new Date(),
    updated_at: new Date()
  },
  {
    id: uuidv4(),
    name: 'Analgesik',
    description: 'Obat pereda nyeri',
    is_active: true,
    created_at: new Date(),
    updated_at: new Date()
  },
  {
    id: uuidv4(),
    name: 'Antipiretik',
    description: 'Obat penurun demam',
    is_active: true,
    created_at: new Date(),
    updated_at: new Date()
  }
];

const brands = [
  {
    id: uuidv4(),
    name: 'Kimia Farma',
    manufacturer: 'PT Kimia Farma Tbk',
    description: 'Produsen obat terbesar di Indonesia',
    is_active: true,
    created_at: new Date(),
    updated_at: new Date()
  },
  {
    id: uuidv4(),
    name: 'Sanbe Farma',
    manufacturer: 'PT Sanbe Farma',
    description: 'Produsen obat generik terkemuka',
    is_active: true,
    created_at: new Date(),
    updated_at: new Date()
  }
];

const suppliers = [
  {
    id: uuidv4(),
    name: 'PT Kimia Farma Trading & Distribution',
    contact_person: 'Ahmad Supplier',
    phone: '021-8765432',
    email: 'kftd@kimiafarmadistribution.co.id',
    address: 'Jl. Distribusi No. 789, Jakarta',
    tax_id: '01.234.567.8-901.234',
    payment_terms: 'Net 30',
    is_active: true,
    created_at: new Date(),
    updated_at: new Date()
  },
  {
    id: uuidv4(),
    name: 'PT Enseval Putera Megatrading',
    contact_person: 'Budi Supplier',
    phone: '021-9876543',
    email: 'sales@enseval.com',
    address: 'Jl. Megatrading No. 456, Jakarta',
    tax_id: '02.345.678.9-012.345',
    payment_terms: 'Net 45',
    is_active: true,
    created_at: new Date(),
    updated_at: new Date()
  }
];

let products = [];
let purchaseOrders = [];

// Function to seed data
async function seedData() {
  let connection;
  
  try {
    connection = await mysql.createConnection(dbConfig);
    console.log(`Connected to database ${dbConfig.database}`);
    
    // Begin transaction
    await connection.beginTransaction();
    
    // Insert users
    console.log('Inserting users...');
    for (const user of users) {
      await connection.query(
        'INSERT INTO users (id, username, password, name, email, role, is_active, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
        [user.id, user.username, user.password, user.name, user.email, user.role, user.is_active, user.created_at, user.updated_at]
      );
    }
    
    // Insert branches
    console.log('Inserting branches...');
    for (const branch of branches) {
      await connection.query(
        'INSERT INTO branches (id, name, address, phone, email, is_head_office, is_active, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
        [branch.id, branch.name, branch.address, branch.phone, branch.email, branch.is_head_office, branch.is_active, branch.created_at, branch.updated_at]
      );
    }
    
    // Insert categories
    console.log('Inserting categories...');
    for (const category of categories) {
      await connection.query(
        'INSERT INTO product_categories (id, name, description, is_active, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)',
        [category.id, category.name, category.description, category.is_active, category.created_at, category.updated_at]
      );
    }
    
    // Insert brands
    console.log('Inserting brands...');
    for (const brand of brands) {
      await connection.query(
        'INSERT INTO brands (id, name, manufacturer, description, is_active, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [brand.id, brand.name, brand.manufacturer, brand.description, brand.is_active, brand.created_at, brand.updated_at]
      );
    }
    
    // Insert suppliers
    console.log('Inserting suppliers...');
    for (const supplier of suppliers) {
      await connection.query(
        'INSERT INTO suppliers (id, name, contact_person, phone, email, address, tax_id, payment_terms, is_active, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
        [supplier.id, supplier.name, supplier.contact_person, supplier.phone, supplier.email, supplier.address, supplier.tax_id, supplier.payment_terms, supplier.is_active, supplier.created_at, supplier.updated_at]
      );
    }
    
    // Create products
    products = [
      {
        id: uuidv4(),
        name: 'Paracetamol 500mg',
        sku: 'PCT-500',
        description: 'Obat pereda nyeri dan penurun demam',
        category_id: categories[1].id, // Analgesik
        brand_id: brands[0].id, // Kimia Farma
        unit_measure: 'Tablet',
        purchase_price: 5000,
        selling_price: 7500,
        suggested_selling_price: 7500,
        reorder_level: 50,
        is_prescription: false,
        is_active: true,
        created_at: new Date(),
        updated_at: new Date()
      },
      {
        id: uuidv4(),
        name: 'Amoxicillin 500mg',
        sku: 'AMX-500',
        description: 'Antibiotik untuk infeksi bakteri',
        category_id: categories[0].id, // Antibiotik
        brand_id: brands[1].id, // Sanbe Farma
        unit_measure: 'Kaplet',
        purchase_price: 15000,
        selling_price: 20000,
        suggested_selling_price: 21000,
        reorder_level: 30,
        is_prescription: true,
        is_active: true,
        created_at: new Date(),
        updated_at: new Date()
      },
      {
        id: uuidv4(),
        name: 'Ibuprofen 400mg',
        sku: 'IBP-400',
        description: 'Anti inflamasi non steroid',
        category_id: categories[1].id, // Analgesik
        brand_id: brands[0].id, // Kimia Farma
        unit_measure: 'Tablet',
        purchase_price: 8000,
        selling_price: 12000,
        suggested_selling_price: 12000,
        reorder_level: 40,
        is_prescription: false,
        is_active: true,
        created_at: new Date(),
        updated_at: new Date()
      }
    ];
    
    // Insert products
    console.log('Inserting products...');
    for (const product of products) {
      await connection.query(
        'INSERT INTO products (id, name, sku, description, category_id, brand_id, unit_measure, purchase_price, selling_price, suggested_selling_price, reorder_level, is_prescription, is_active, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
        [
          product.id, product.name, product.sku, product.description, product.category_id, 
          product.brand_id, product.unit_measure, product.purchase_price, product.selling_price, 
          product.suggested_selling_price, product.reorder_level, product.is_prescription, 
          product.is_active, product.created_at, product.updated_at
        ]
      );
    }
    
    // Create purchase orders
    const poId = uuidv4();
    const poDate = new Date();
    const expectedDeliveryDate = new Date();
    expectedDeliveryDate.setDate(poDate.getDate() + 7);
    
    purchaseOrders = [
      {
        id: poId,
        po_number: 'PO-' + Date.now().toString().substring(7),
        supplier_id: suppliers[0].id,
        supplier_name: suppliers[0].name,
        order_date: poDate,
        expected_delivery_date: expectedDeliveryDate,
        status: 'approved',
        subtotal: 600000,
        tax: 66000,
        discount: 0,
        total: 666000,
        notes: 'Purchase Order test',
        created_by: users[0].id,
        created_at: new Date(),
        updated_at: new Date(),
        branch_id: branches[0].id
      }
    ];
    
    // Insert purchase orders
    console.log('Inserting purchase orders...');
    for (const po of purchaseOrders) {
      await connection.query(
        'INSERT INTO purchase_orders (id, po_number, supplier_id, supplier_name, order_date, expected_delivery_date, status, subtotal, tax, discount, total, notes, created_by, created_at, updated_at, branch_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
        [
          po.id, po.po_number, po.supplier_id, po.supplier_name, po.order_date, 
          po.expected_delivery_date, po.status, po.subtotal, po.tax, po.discount, 
          po.total, po.notes, po.created_by, po.created_at, po.updated_at, po.branch_id
        ]
      );
    }
    
    // Create purchase order items
    const poItems = [
      {
        id: uuidv4(),
        purchase_order_id: poId,
        product_id: products[0].id,
        product_name: products[0].name,
        product_sku: products[0].sku,
        quantity: 50,
        unit_price: products[0].purchase_price,
        subtotal: 50 * products[0].purchase_price,
        tax: 50 * products[0].purchase_price * 0.11,
        discount: 0,
        total: 50 * products[0].purchase_price * 1.11
      },
      {
        id: uuidv4(),
        purchase_order_id: poId,
        product_id: products[1].id,
        product_name: products[1].name,
        product_sku: products[1].sku,
        quantity: 20,
        unit_price: products[1].purchase_price,
        subtotal: 20 * products[1].purchase_price,
        tax: 20 * products[1].purchase_price * 0.11,
        discount: 0,
        total: 20 * products[1].purchase_price * 1.11
      }
    ];
    
    // Insert purchase order items
    console.log('Inserting purchase order items...');
    for (const item of poItems) {
      await connection.query(
        'INSERT INTO purchase_order_items (id, purchase_order_id, product_id, product_name, product_sku, quantity, unit_price, subtotal, tax, discount, total) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
        [
          item.id, item.purchase_order_id, item.product_id, item.product_name, item.product_sku,
          item.quantity, item.unit_price, item.subtotal, item.tax, item.discount, item.total
        ]
      );
    }
    
    // Commit transaction
    await connection.commit();
    console.log('All data seeded successfully');
    
  } catch (error) {
    if (connection) {
      await connection.rollback();
    }
    console.error('Error seeding data:', error);
  } finally {
    if (connection) {
      await connection.end();
      console.log('Database connection closed');
    }
  }
}

// Run the seed script
seedData();
