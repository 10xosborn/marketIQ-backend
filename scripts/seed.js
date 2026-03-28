/**
 * Database Seed Script
 * 
 * Populates the database with realistic sample data for:
 * 1. A demo trader (the dummy user)
 * 2. Products typical of a Makola Market trader
 * 3. 30 days of realistic sales history
 * 4. Inventory movements (restocks + sales)
 * 
 * Run with: npm run seed
 */
const mongoose = require('mongoose');
const { config } = require('../src/config/index');
const { connectDatabase, disconnectDatabase } = require('../src/config/database');
const User = require('../src/models/User');
const Product = require('../src/models/Product');
const Sale = require('../src/models/Sale');
const Inventory = require('../src/models/Inventory');
const { DUMMY_USER_ID } = require('../src/middleware/auth');
const logger = require('../src/config/logger');

// ── Seed Data ─────────────────────────────────────────────

const DEMO_USER = {
  _id: DUMMY_USER_ID,
  name: 'Ama Mensah',
  phone: '+233201234567',
  businessName: 'Ama\'s Provisions Store',
  businessType: 'market_trader',
  location: {
    market: 'Makola Market',
    city: 'Accra',
    region: 'Greater Accra',
  },
  onboardingCompleted: true,
  businessStartDate: new Date('2023-06-15'),
  averageMonthlyRevenue: 8500,
  numberOfEmployees: 1,
  preferredLanguage: 'en',
};

const PRODUCTS = [
  {
    name: 'Premium Rice (5kg)',
    category: 'food',
    unit: 'bags',
    costPrice: 85,
    sellingPrice: 110,
    currentStock: 45,
    reorderLevel: 15,
    supplier: { name: 'Tema Wholesale', phone: '+233201111111', location: 'Tema' },
  },
  {
    name: 'Cooking Oil (1L)',
    category: 'food',
    unit: 'litres',
    costPrice: 28,
    sellingPrice: 38,
    currentStock: 30,
    reorderLevel: 10,
    supplier: { name: 'Accra Supplies', phone: '+233202222222', location: 'Accra' },
  },
  {
    name: 'Indomie Noodles (Box of 40)',
    category: 'food',
    unit: 'boxes',
    costPrice: 120,
    sellingPrice: 160,
    currentStock: 12,
    reorderLevel: 5,
    supplier: { name: 'Tema Wholesale', phone: '+233201111111', location: 'Tema' },
  },
  {
    name: 'Toilet Paper (Pack of 12)',
    category: 'household',
    unit: 'pieces',
    costPrice: 45,
    sellingPrice: 62,
    currentStock: 25,
    reorderLevel: 8,
    supplier: { name: 'Kaneshie Market', phone: '+233203333333', location: 'Kaneshie' },
  },
  {
    name: 'Sugar (1kg)',
    category: 'food',
    unit: 'kg',
    costPrice: 14,
    sellingPrice: 20,
    currentStock: 60,
    reorderLevel: 20,
    supplier: { name: 'Accra Supplies', phone: '+233202222222', location: 'Accra' },
  },
  {
    name: 'Milo Tin (400g)',
    category: 'beverages',
    unit: 'pieces',
    costPrice: 32,
    sellingPrice: 42,
    currentStock: 18,
    reorderLevel: 6,
    supplier: { name: 'Unilever Distributor', phone: '+233204444444', location: 'Accra' },
  },
  {
    name: 'Peak Milk (Tin)',
    category: 'beverages',
    unit: 'pieces',
    costPrice: 18,
    sellingPrice: 25,
    currentStock: 40,
    reorderLevel: 12,
    supplier: { name: 'Accra Supplies', phone: '+233202222222', location: 'Accra' },
  },
  {
    name: 'Bar Soap (Key Soap)',
    category: 'household',
    unit: 'pieces',
    costPrice: 8,
    sellingPrice: 12,
    currentStock: 55,
    reorderLevel: 20,
    supplier: { name: 'Kaneshie Market', phone: '+233203333333', location: 'Kaneshie' },
  },
  {
    name: 'Sachet Water (Bag of 30)',
    category: 'beverages',
    unit: 'bags',
    costPrice: 8,
    sellingPrice: 12,
    currentStock: 20,
    reorderLevel: 10,
    supplier: { name: 'Local Water Factory', phone: '+233205555555', location: 'Madina' },
  },
  {
    name: 'Tomato Paste (Tin)',
    category: 'food',
    unit: 'pieces',
    costPrice: 6,
    sellingPrice: 9,
    currentStock: 48,
    reorderLevel: 15,
    supplier: { name: 'Tema Wholesale', phone: '+233201111111', location: 'Tema' },
  },
];

/**
 * Generate realistic daily sales for 30 days.
 * Sales patterns:
 * - Weekends (Sat) are busier
 * - End of month (paydays) see 20-30% more sales
 * - Some products sell more than others
 */
function generateSales(products, days = 30) {
  const sales = [];
  const now = new Date();

  for (let dayOffset = days; dayOffset >= 0; dayOffset--) {
    const date = new Date(now);
    date.setDate(date.getDate() - dayOffset);
    date.setHours(Math.floor(Math.random() * 12) + 7, 0, 0, 0); // 7am-7pm

    const dayOfWeek = date.getDay();
    const dayOfMonth = date.getDate();

    // Busyness multiplier
    let multiplier = 1;
    if (dayOfWeek === 6) multiplier = 1.4; // Saturday
    if (dayOfMonth >= 25 || dayOfMonth <= 3) multiplier *= 1.25; // Payday period

    for (const product of products) {
      // Each product has a base daily sale probability
      const baseSales = {
        'Premium Rice (5kg)': 3,
        'Cooking Oil (1L)': 4,
        'Indomie Noodles (Box of 40)': 2,
        'Toilet Paper (Pack of 12)': 2,
        'Sugar (1kg)': 5,
        'Milo Tin (400g)': 2,
        'Peak Milk (Tin)': 4,
        'Bar Soap (Key Soap)': 6,
        'Sachet Water (Bag of 30)': 8,
        'Tomato Paste (Tin)': 5,
      };

      const baseQty = baseSales[product.name] || 2;
      // Add randomness: ±50%
      const variance = (Math.random() - 0.5) * baseQty;
      const quantity = Math.max(1, Math.round((baseQty + variance) * multiplier));

      // Some days, some products don't sell at all (20% chance)
      if (Math.random() < 0.2) continue;

      sales.push({
        userId: DUMMY_USER_ID,
        productId: product._id,
        quantity,
        unitCostPrice: product.costPrice,
        unitSellingPrice: product.sellingPrice,
        saleDate: new Date(date),
      });
    }
  }

  return sales;
}

async function seed() {
  try {
    logger.info('Starting database seed...');
    await connectDatabase();

    // Clear existing data
    logger.info('Clearing existing data...');
    await Promise.all([
      User.deleteMany({}),
      Product.deleteMany({}),
      Sale.deleteMany({}),
      Inventory.deleteMany({}),
    ]);

    // Create demo user
    logger.info('Creating demo user...');
    await User.create(DEMO_USER);
    logger.info(`User created: ${DEMO_USER.name}`);

    // Create products
    logger.info('Creating products...');
    const createdProducts = await Product.create(
      PRODUCTS.map((p) => ({ ...p, userId: DUMMY_USER_ID }))
    );
    logger.info(`${createdProducts.length} products created`);

    // Generate and insert sales
    logger.info('Generating 30 days of sales history...');
    const salesData = generateSales(createdProducts, 30);
    
    // Insert sales one by one to trigger pre-save hooks (profit calculations)
    let salesCount = 0;
    for (const saleData of salesData) {
      const sale = new Sale(saleData);
      await sale.save(); // Triggers pre-save hook for profit calculation
      salesCount++;
    }
    logger.info(`${salesCount} sales records created`);

    // Create some restock records
    logger.info('Creating inventory restock records...');
    const restocks = createdProducts.slice(0, 5).map((product) => ({
      userId: DUMMY_USER_ID,
      productId: product._id,
      type: 'restock',
      quantity: 50,
      unitCost: product.costPrice,
      previousStock: product.currentStock - 50,
      newStock: product.currentStock,
      notes: 'Initial restock',
    }));

    await Inventory.insertMany(restocks);
    logger.info(`${restocks.length} inventory records created`);

    // Summary
    const totalSales = await Sale.aggregate([
      { $match: { userId: DUMMY_USER_ID } },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: '$totalRevenue' },
          totalProfit: { $sum: '$profit' },
          count: { $sum: 1 },
        },
      },
    ]);

    const summary = totalSales[0] || { totalRevenue: 0, totalProfit: 0, count: 0 };

    logger.info(`
╔══════════════════════════════════════════════════════╗
║              Seed Complete!                       ║
╠══════════════════════════════════════════════════════╣
║  User:         ${DEMO_USER.name.padEnd(37)}║
║  Products:     ${String(createdProducts.length).padEnd(37)}║
║  Sales:        ${String(summary.count).padEnd(37)}║
║  Total Revenue: GH₵${summary.totalRevenue.toFixed(2).padEnd(33)}║
║  Total Profit:  GH₵${summary.totalProfit.toFixed(2).padEnd(33)}║
╚══════════════════════════════════════════════════════╝
    `);

    await disconnectDatabase();
    process.exit(0);
  } catch (error) {
    logger.error('Seed failed', { error: error.message, stack: error.stack });
    process.exit(1);
  }
}

seed();
