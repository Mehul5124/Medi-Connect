require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');

mongoose.connect(process.env.MONGODB_URI)
  .then(async () => {
    console.log('✅ Connected to MongoDB');
    
    // Check if admin already exists
    const existingAdmin = await User.findOne({ email: 'admin@mediconnect.com' });
    if (existingAdmin) {
      console.log('⚠️  Admin user already exists!');
      console.log('Email: admin@mediconnect.com');
      console.log('Password: admin123456');
      process.exit(0);
    }
    
    // Create admin user
    const admin = await User.create({
      role: 'admin',
      email: 'admin@mediconnect.com',
      password: 'admin123456',
      firstName: 'Admin',
      lastName: 'User',
      phone: '1234567890',
      isActive: true,
      isVerified: true
    });
    
    console.log('✅ Admin created successfully!');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('📧 Email: admin@mediconnect.com');
    console.log('🔑 Password: admin123456');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('🔗 Admin Login: http://localhost:3000/admin/login');
    process.exit(0);
  })
  .catch(err => {
    console.error('❌ Error:', err.message);
    process.exit(1);
  });
