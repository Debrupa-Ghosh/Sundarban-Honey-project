import mongoose from 'mongoose';
import 'dotenv/config';
import connectDB from './config/db.js';
import User from './models/User.js';
import Product from './models/Product.js';
import Category from './models/Category.js';
import Blog from './models/Blog.js';

const seedData = async () => {
  try {
    await connectDB();

    // Clear existing data
    await User.deleteMany();
    await Product.deleteMany();
    await Category.deleteMany();
    await Blog.deleteMany();

    // Create Admin User
    const admin = await User.create({
      name: 'Admin',
      email: 'admin@sundarbanhoney.com',
      password: 'Admin@123',
      role: 'admin',
    });

    // Create Categories
    const categories = await Category.insertMany([
      { name: 'Wild Honey', description: 'Raw wild honey' },
      { name: 'Honeycomb', description: 'Fresh honeycomb' },
      { name: 'Beeswax', description: 'Natural beeswax' },
      { name: 'Gift Boxes', description: 'Assorted gift boxes' },
    ]);

    // Create 2 Verified Sellers
    const seller1 = await User.create({
      name: 'Ramesh Mondal',
      email: 'ramesh@example.com',
      password: 'Password123',
      role: 'seller',
      verificationStatus: 'verified',
      village: 'Gosaba',
      forestZone: 'Buffer Zone',
      experience: 5,
    });

    const seller2 = await User.create({
      name: 'Suresh Das',
      email: 'suresh@example.com',
      password: 'Password123',
      role: 'seller',
      verificationStatus: 'verified',
      village: 'Bali',
      forestZone: 'Core Zone',
      experience: 10,
    });

    // Create Sample Products
    await Product.insertMany([
      {
        name: 'Sundarban Raw Wild Honey',
        description: '100% natural, unpasteurized wild honey.',
        price: 800,
        stock: 50,
        category: categories[0]._id,
        seller: seller1._id,
      },
      {
        name: 'Organic Sundarban Honey',
        description: 'Harvested from deep mangroves.',
        price: 900,
        stock: 30,
        category: categories[0]._id,
        seller: seller2._id,
      },
      {
        name: 'Fresh Honeycomb Slice',
        description: 'Chewy, delicious fresh honeycomb.',
        price: 450,
        stock: 20,
        category: categories[1]._id,
        seller: seller1._id,
      },
      {
        name: 'Natural Beeswax Block',
        description: 'Filtered, cosmetic-grade beeswax.',
        price: 300,
        stock: 100,
        category: categories[2]._id,
        seller: seller2._id,
      },
      {
        name: 'Premium Honey Gift Set',
        description: 'Assorted honeys in a wooden box.',
        price: 2500,
        stock: 10,
        category: categories[3]._id,
        seller: seller1._id,
      },
      {
        name: 'Sundarban Forest Honey 500g',
        description: 'Rich dark honey from the forest.',
        price: 450,
        stock: 60,
        category: categories[0]._id,
        seller: seller2._id,
      },
    ]);

    // Create Sample Blogs
    await Blog.insertMany([
      {
        title: 'The Secret of Sundarban Honey',
        slug: 'secret-sundarban-honey',
        content: 'Sundarban honey is known for its unique taste and medicinal properties...',
        author: admin._id,
      },
      {
        title: 'How to Identify Pure Honey',
        slug: 'identify-pure-honey',
        content: 'There are a few simple tests you can do at home to check if your honey is pure...',
        author: admin._id,
      },
      {
        title: 'Benefits of Raw Honeycomb',
        slug: 'benefits-raw-honeycomb',
        content: 'Eating honeycomb has several health benefits. Here is why you should try it...',
        author: admin._id,
      },
    ]);

    console.log('Database Seeded Successfully!');
    process.exit();
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

seedData();
