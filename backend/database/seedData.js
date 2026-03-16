const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');

dotenv.config();

// Import models
const User = require('../models/User');
const FoodScan = require('../models/FoodScan');
const Favorite = require('../models/Favorite');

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
mongoose.connect(process.env.MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

const seedDatabase = async () => {
  try {
    // Clear existing data
    await User.deleteMany({});
    await FoodScan.deleteMany({});
    await Favorite.deleteMany({});

    console.log('Cleared existing data');

    // Create users
    const createdUsers = [];
    for (const userData of sampleUsers) {
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(userData.password, salt);
      
      const user = await User.create({
        ...userData,
        password: hashedPassword,
      });
      createdUsers.push(user);
    }

    console.log(`Created ${createdUsers.length} users`);

    // Create food scans for first user
    for (const food of sampleFoods) {
      await FoodScan.create({
        user: createdUsers[0]._id,
        ...food,
        scannedAt: new Date(),
      });
    }

    console.log(`Created ${sampleFoods.length} food scans`);

    // Add favorites for first user
    const favorites = sampleFoods.slice(0, 2).map(food => ({
      user: createdUsers[0]._id,
      ...food,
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
