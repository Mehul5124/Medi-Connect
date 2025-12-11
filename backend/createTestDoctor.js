const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
require('dotenv').config();

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI)
.then(() => {
  console.log('✅ MongoDB Connected');
  createTestDoctor();
})
.catch((err) => {
  console.error('❌ MongoDB Connection Error:', err);
  process.exit(1);
});

// Create test doctor
const createTestDoctor = async () => {
  try {
    // Check if doctor already exists
    const existingDoctor = await User.findOne({ email: 'doctor1@mediconnect.com' });
    
    if (existingDoctor) {
      console.log('⚠️  Test doctor already exists!');
      console.log('Email: doctor1@mediconnect.com');
      console.log('Password: doctor123456');
      process.exit(0);
    }

    // Create new doctor
    const doctor = await User.create({
      firstName: 'John',
      lastName: 'Smith',
      email: 'doctor1@mediconnect.com',
      password: 'doctor123456',
      phone: '9876543210',
      role: 'doctor',
      specialization: 'Cardiology',
      qualification: 'MD, DM Cardiology',
      experience: 15,
      licenseNumber: 'MED-12345-2010',
      consultationFee: 500,
      bio: 'Experienced cardiologist with 15 years of practice. Specialized in preventive cardiology and heart disease management.',
      isApproved: true, // Already approved
      isActive: true,
      isVerified: true
    });

    console.log('✅ Test doctor created successfully!');
    console.log('\n📋 Doctor Details:');
    console.log('Name:', doctor.firstName, doctor.lastName);
    console.log('Email:', doctor.email);
    console.log('Password: doctor123456');
    console.log('Specialization:', doctor.specialization);
    console.log('Status: Approved ✓');
    console.log('\n🎉 You can now login as this doctor!');
    
    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('❌ Error creating doctor:', error.message);
    await mongoose.connection.close();
    process.exit(1);
  }
};
