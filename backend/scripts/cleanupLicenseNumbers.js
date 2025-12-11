// cleanupLicenseNumbers.js
// Run: node backend/scripts/cleanupLicenseNumbers.js

const mongoose = require('mongoose');
const User = require('../models/User');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/mediconnect';

async function run() {
  try {
    console.log('Connecting to MongoDB at', MONGO_URI);
    await mongoose.connect(MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true, serverSelectionTimeoutMS: 5000 });
    console.log('Connected to MongoDB');

    // Find documents with empty-string licenseNumber
    const query = { licenseNumber: '' };

    const result = await User.updateMany(query, { $unset: { licenseNumber: '' } });

    console.log('Update result:', result);
    console.log(`Cleared licenseNumber for ${result.modifiedCount || result.nModified || result.modified || 0} documents.`);
  } catch (err) {
    console.error('Cleanup failed:', err.message || err);
    process.exit(1);
  } finally {
    try { await mongoose.disconnect(); } catch (e) { /* ignore */ }
    process.exit(0);
  }
}

run();
