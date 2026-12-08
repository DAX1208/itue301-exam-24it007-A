const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });
const mongoose = require('mongoose');
const connectDB = require('./db');
const Hub = require('../models/Hub');

const HUBS = [
  { name: 'Ahmedabad Central Hub', city: 'Ahmedabad', pincode: '380001', isOperational: true },
  { name: 'Surat Ring Road Hub', city: 'Surat', pincode: '395002', isOperational: true },
  { name: 'Vadodara Maintenance Hub', city: 'Vadodara', pincode: '390001', isOperational: false },
];

async function seedHubs() {
  await connectDB();
  for (const hub of HUBS) {
    await Hub.updateOne(
      { name: hub.name },
      { $setOnInsert: hub },
      { upsert: true }
    );
  }
  const allHubs = await Hub.find().lean();
  console.log(`Seeded hubs count: ${allHubs.length}`);
  console.log(allHubs);
  await mongoose.disconnect();
}

seedHubs().catch((err) => {
  console.error('Seed failed:', err.message);
  process.exit(1);
});
