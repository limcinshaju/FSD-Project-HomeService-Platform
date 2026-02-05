const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');
const Admin = require('./models/Admin');

dotenv.config();

const seedAdmin = async () => {
  try {
    console.log('🔗 Connecting to MongoDB Atlas...');
    console.log('URI:', process.env.MONGODB_URI ? 'Set ✓' : 'Missing ✗');
    
    // Connect with options for Atlas
    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    
    console.log('✅ Connected to MongoDB Atlas');
    
    console.log('🔍 Checking for existing admin...');
    const adminExists = await Admin.findOne({ email: 'admin@homeserve.com' });
    
    if (adminExists) {
      console.log('✅ Admin already exists');
      console.log('📧 Email:', adminExists.email);
      await mongoose.disconnect();
      return;
    }
    
    console.log('👨‍💼 Creating admin account...');
    const admin = await Admin.create({
      name: 'Super Admin',
      email: 'admin@homeserve.com',
      password: 'admin123'
    });
    
    console.log('🎉 Admin created successfully!');
    console.log('==============================');
    console.log('📧 Email: admin@homeserve.com');
    console.log('🔑 Password: admin123');
    console.log('==============================');
    console.log('⚠️  IMPORTANT: Change this password after first login!');
    
    await mongoose.disconnect();
    console.log('🔌 Disconnected from MongoDB');
    process.exit(0);
  } catch (error) {
    console.error('\n❌ Error Details:');
    console.error('Message:', error.message);
    console.error('Code:', error.code);
    
    if (error.message.includes('Authentication failed')) {
      console.log('\n🔐 MongoDB Atlas Authentication Issues:');
      console.log('1. Check username/password in connection string');
      console.log('2. Go to MongoDB Atlas → Network Access');
      console.log('3. Click "Add IP Address" → "Allow Access from Anywhere"');
      console.log('4. Or add your current IP address');
    }
    
    if (error.message.includes('ENOTFOUND')) {
      console.log('\n🌐 Network Issue:');
      console.log('1. Check internet connection');
      console.log('2. Try: ping cluster0.kk880ed.mongodb.net');
    }
    
    process.exit(1);
  }
};

seedAdmin();