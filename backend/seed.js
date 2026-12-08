require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const Doctor = require('./models/Doctor');
const User = require('./models/User');

async function seed() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    await Doctor.deleteMany({});
    const doctors = await Doctor.insertMany([
      { name: 'Dr. Ananya Mehta', specialization: 'Cardiology', consultationFee: 500, isAvailable: true },
      { name: 'Dr. Rohan Deshmukh', specialization: 'Dermatology', consultationFee: 350, isAvailable: true },
      { name: 'Dr. Kavita Iyer', specialization: 'Orthopedics', consultationFee: 600, isAvailable: false },
    ]);

    const hashedPassword = await bcrypt.hash('password123', 10);
    await User.deleteMany({ email: { $in: ['doctor@medislot.com', 'patient@medislot.com'] } });
    await User.insertMany([
      { name: 'Dr. Ananya Mehta', email: 'doctor@medislot.com', password: hashedPassword, phone: '9876543210', role: 'doctor' },
      { name: 'Aarav Patel', email: 'patient@medislot.com', password: hashedPassword, phone: '9876501234', role: 'patient' },
    ]);

    console.log(`Seeded ${doctors.length} doctors and 2 demo users.`);
    process.exit(0);
  } catch (err) {
    console.error('Seed failed:', err.message);
    process.exit(1);
  }
}

seed();
