// test-connection.js
const mongoose = require('mongoose');
require('dotenv').config();

console.log('🔗 Testing MongoDB Atlas Connection...');
console.log('Connection String:', process.env.MONGODB_URI);

mongoose.connect(process.env.MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
  serverSelectionTimeoutMS: 5000
})
.then(() => {
  console.log('✅ Successfully connected to MongoDB Atlas!');
  console.log('Database:', mongoose.connection.name);
  console.log('Host:', mongoose.connection.host);
  mongoose.disconnect();
  process.exit(0);
})
.catch(err => {
  console.error('❌ Connection failed:', err.message);
  process.exit(1);
});