/**
 * Database seed script for local development and hackathon demos.
 * Creates one admin user, two sample students, 8 realistic campus items, and sample claims.
 */
require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Item = require('./models/Item');
const Claim = require('./models/Claim');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/lostfound';

async function seed() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('Connected to MongoDB for seeding...');

    await Promise.all([Claim.deleteMany({}), Item.deleteMany({}), User.deleteMany({})]);

    const admin = await User.create({
      name: 'Campus Admin',
      email: 'admin@campus.edu',
      password: 'password123',
      role: 'admin',
    });

    const aarav = await User.create({
      name: 'Aarav Mehta',
      email: 'aarav@campus.edu',
      password: 'password123',
      role: 'student',
    });

    const maya = await User.create({
      name: 'Maya Lin',
      email: 'maya@campus.edu',
      password: 'password123',
      role: 'student',
    });

    const daysAgo = (n) => new Date(Date.now() - n * 24 * 60 * 60 * 1000);

    const sampleItems = await Item.insertMany([
      {
        title: 'Silver MacBook Air M2 Charger & USB-C Cable',
        description:
          'Left my 35W dual-port Apple charger plugged into the wall outlet near the 2nd floor quiet study desks. Has a tiny blue sticker on the brick.',
        category: 'Electronics',
        type: 'Lost',
        location: 'Central Library, 2nd Floor',
        date: daysAgo(1),
        status: 'Open',
        postedBy: aarav._id,
      },
      {
        title: 'Student ID Card - Computer Science Dept',
        description:
          'Found a laminated university student ID card lying near the espresso counter. Name starts with R. Turned in at the Student Union desk.',
        category: 'ID/Cards',
        type: 'Found',
        location: 'Student Union Cafe',
        date: daysAgo(1),
        status: 'Open',
        postedBy: maya._id,
      },
      {
        title: 'Operating System Concepts (10th Edition)',
        description:
          'Hardcover dinosaur textbook with yellow sticky notes in chapters 4 and 5. Accidentally left behind after the afternoon lecture.',
        category: 'Books',
        type: 'Lost',
        location: 'Engineering Block B, Room 204',
        date: daysAgo(2),
        status: 'Open',
        postedBy: maya._id,
      },
      {
        title: 'Navy Blue Patagonia Fleece Jacket (Size M)',
        description:
          'Found draped over the bleachers after intramural soccer practice. No name tag inside, small keychain carabiner in the left pocket.',
        category: 'Clothing',
        type: 'Found',
        location: 'West Athletics Field Bleachers',
        date: daysAgo(3),
        status: 'Open',
        postedBy: aarav._id,
      },
      {
        title: 'Sony WH-1000XM4 Wireless Headphones (Black)',
        description:
          'Inside a grey zip hard case. Last used while waiting for the campus shuttle outside the Science Hall.',
        category: 'Electronics',
        type: 'Lost',
        location: 'Science Hall Bus Stop',
        date: daysAgo(4),
        status: 'Resolved',
        postedBy: aarav._id,
      },
      {
        title: 'Matte Black Hydro Flask 32oz Water Bottle',
        description:
          'Covered in robotics club and mountain decals. Found on the side bench near the treadmill section.',
        category: 'Other',
        type: 'Found',
        location: 'Campus Rec Center Gym',
        date: daysAgo(4),
        status: 'Open',
        postedBy: admin._id,
      },
      {
        title: 'Metro Transit Card + Silver Dorm Keyring',
        description:
          'Found on the pathway between North Dorms and the Dining Commons. Includes two brass keys and a green lanyard tag.',
        category: 'ID/Cards',
        type: 'Found',
        location: 'North Quad Walkway',
        date: daysAgo(5),
        status: 'Resolved',
        postedBy: maya._id,
      },
      {
        title: 'TI-84 Plus CE Graphing Calculator',
        description:
          'Lost right after the Calculus II midterm exam. Has my initials "M.L." scratched lightly on the back cover.',
        category: 'Electronics',
        type: 'Lost',
        location: 'Main Auditorium, Row G',
        date: daysAgo(6),
        status: 'Open',
        postedBy: maya._id,
      },
    ]);

    await Claim.insertMany([
      {
        item: sampleItems[0]._id,
        claimedBy: maya._id,
        message:
          'Hey Aarav! I saw a charger with a blue sticker at the library front desk around 4 PM. Check with the librarian!',
      },
      {
        item: sampleItems[3]._id,
        claimedBy: maya._id,
        message:
          'That might be my roommate’s fleece—the carabiner is shaped like a tiny mountain! Can we meet near the Student Union?',
      },
    ]);

    console.log('Seed complete!');
    console.log('Admin account:   admin@campus.edu / password123');
    console.log('Student account: aarav@campus.edu / password123');
    console.log('Student account: maya@campus.edu  / password123');
    console.log(`Inserted ${sampleItems.length} sample items.`);
  } catch (err) {
    console.error('Seed error:', err);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seed();
