const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config();

const User = require('../models/User');
const FoodScan = require('../models/FoodScan');
const Favorite = require('../models/Favorite');
const FoodDatabase = require('../models/FoodDatabase');

// Sample data
const sampleUsers = [
  {
    name: 'Test User',
    email: 'test@example.com',
    password: 'password123',
    diabetesType: 'type2',
    age: 45,
  },
  {
    name: 'Admin User',
    email: 'admin@sugarsense.com',
    password: 'admin123',
    diabetesType: 'caregiver',
    age: 35,
  },
];

const sampleFoods = [
  {
    barcode: '8901234567890',
    productName: 'Whole Wheat Bread',
    brand: 'Local Bakery',
    category: 'Bakery',
    nutritionalInfo: {
      servingSize: '1 slice (40g)',
      calories: 120,
      totalCarbohydrates: 22,
      sugars: {
        total: 3,
        added: 1,
      },
      fiber: 4,
      protein: 5,
      fat: {
        total: 2,
        saturated: 0.5,
      },
    },
    classification: 'green',
  },
  {
    barcode: '8901234567891',
    productName: 'Cola Soft Drink',
    brand: 'Popular Brand',
    category: 'Beverages',
    nutritionalInfo: {
      servingSize: '1 can (355ml)',
      calories: 150,
      totalCarbohydrates: 39,
      sugars: {
        total: 39,
        added: 39,
      },
      fiber: 0,
      protein: 0,
      fat: {
        total: 0,
        saturated: 0,
      },
    },
    classification: 'red',
  },
  {
    barcode: '8901234567892',
    productName: 'Greek Yogurt',
    brand: 'Dairy Farm',
    category: 'Dairy',
    nutritionalInfo: {
      servingSize: '1 cup (200g)',
      calories: 150,
      totalCarbohydrates: 9,
      sugars: {
        total: 7,
        added: 0,
      },
      fiber: 0,
      protein: 15,
      fat: {
        total: 5,
        saturated: 3,
      },
    },
    classification: 'yellow',
  },
];

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/sugarsense');

const seedDatabase = async () => {
  try {
    // Clear existing data
    await User.deleteMany({});
    await FoodScan.deleteMany({});
    await Favorite.deleteMany({});
    await FoodDatabase.deleteMany({});

    console.log('Cleared existing data');

    const createdUsers = [];
    for (const userData of sampleUsers) {
      const user = await User.create(userData);
      createdUsers.push(user);
    }

    console.log(`Created ${createdUsers.length} users`);

    for (const food of sampleFoods) {
      await FoodDatabase.findOneAndUpdate(
        { barcode: food.barcode },
        { ...food, dataSource: 'manual' },
        { upsert: true, new: true }
      );

      await FoodScan.create({
        user: createdUsers[0]._id,
        ...food,
        scannedAt: new Date(),
      });
    }

    console.log(`Created ${sampleFoods.length} food scans`);

    const favorites = sampleFoods.slice(0, 2).map(food => ({
      user: createdUsers[0]._id,
      barcode: food.barcode,
      productName: food.productName,
      brand: food.brand,
      category: food.category,
      classification: food.classification,
      nutritionalInfo: {
        servingSize: food.nutritionalInfo.servingSize,
        calories: food.nutritionalInfo.calories,
        totalCarbohydrates: food.nutritionalInfo.totalCarbohydrates,
        sugars: food.nutritionalInfo.sugars?.total || 0,
        fiber: food.nutritionalInfo.fiber || 0,
      },
      frequency: Math.floor(Math.random() * 10) + 1,
      lastUsed: new Date(),
    }));

    await Favorite.insertMany(favorites);
    console.log(`Created ${favorites.length} favorites`);

    console.log('Database seeded successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

seedDatabase();
