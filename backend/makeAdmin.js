const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');

dotenv.config();

const makeAdmin = async () => {
  const targetEmail = process.argv[2];

  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('🔌 Connected to MongoDB...');

    if (!targetEmail) {
      console.log('\n📋 Current Users in Database:');
      const users = await User.find({}, 'name email username role googleId');
      users.forEach((u) => {
        console.log(`- ${u.name} | Email: ${u.email} | Role: [${u.role}] | GoogleID: ${u.googleId ? 'Yes' : 'No'}`);
      });
      console.log('\n💡 Usage to grant Admin role: node makeAdmin.js <user-email>');
      process.exit(0);
    }

    const cleanEmail = targetEmail.trim().toLowerCase();
    const user = await User.findOne({ email: cleanEmail });

    if (!user) {
      console.error(`❌ User with email "${cleanEmail}" not found in database.`);
      console.log('Make sure the user has logged in with Google at least once!');
      process.exit(1);
    }

    user.role = 'admin';
    await user.save();

    console.log(`\n🎉 SUCCESS! User "${user.name}" (${user.email}) is now an ADMIN!`);
    console.log('Next time they log in via Google, they will see full Admin features & controls.');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error updating user role:', error.message);
    process.exit(1);
  }
};

makeAdmin();
