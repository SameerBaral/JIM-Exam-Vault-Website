const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');

dotenv.config();

const seedAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB Connected for Seeding...');

    // Check if admin already exists
    const adminExists = await User.findOne({ role: 'admin' });

    if (adminExists) {
      console.log('Admin user already exists:', adminExists.username);
      process.exit();
    }

    // Create Admin User
    const adminUser = await User.create({
      name: 'Admin User',
      email: 'admin@mca.com',
      username: 'admin',
      password: 'adminpassword123', // Will be hashed automatically by pre-save hook
      role: 'admin',
    });

    console.log('✅ Admin User created successfully!');
    console.log('Username: admin');
    console.log('Password: adminpassword123');

    process.exit();
  } catch (error) {
    console.error('❌ Error seeding admin:', error.message);
    process.exit(1);
  }
};

seedAdmin();
