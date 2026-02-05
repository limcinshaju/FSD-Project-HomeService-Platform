const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

// Import routes
const authRoutes = require('./routes/authRoutes');
const adminRoutes = require('./routes/adminRoutes');
const userRoutes = require('./routes/userRoutes');
const workerRoutes = require('./routes/workerRoutes');

const app = express();

// ========== CORS CONFIGURATION ==========
const allowedOrigins = [
  'http://localhost:3000',
  'http://localhost:5173',
  'http://localhost:3001',
  'http://127.0.0.1:3000',
  'http://127.0.0.1:5173',
  'http://127.0.0.1:3001'
];

// Configure CORS middleware
app.use(cors({
  origin: function (origin, callback) {
    // Allow requests with no origin (like mobile apps, curl, or postman)
    if (!origin) {
      console.log('🌐 Request with no origin (curl/postman) - Allowing');
      return callback(null, true);
    }
    
    // Log for debugging
    console.log('🌐 Request from origin:', origin);
    
    // Check if origin is allowed
    if (allowedOrigins.includes(origin)) {
      console.log('✅ Origin allowed');
      return callback(null, true);
    } else {
      console.log('❌ Origin not allowed:', origin);
      console.log('📋 Allowed origins:', allowedOrigins);
      return callback(new Error('CORS error: Origin not allowed'), false);
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept'],
  exposedHeaders: ['Content-Range', 'X-Content-Range']
}));

// Handle OPTIONS preflight requests
app.options('*', cors());

// ========== MIDDLEWARE ==========
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve uploaded files
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Connect to MongoDB
const connectDB = require('./config/db');
connectDB();

// ========== ROUTES ==========
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/user', userRoutes);
app.use('/api/worker', workerRoutes);

// ========== TEST ROUTE ==========
app.get('/', (req, res) => {
  res.json({ 
    message: '🏠 HomeServe API is running!',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
    endpoints: {
      auth: '/api/auth',
      admin: '/api/admin',
      user: '/api/user',
      worker: '/api/worker'
    },
    status: '🟢 Operational'
  });
});

// ========== HEALTH CHECK ==========
app.get('/api/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
    uptime: process.uptime()
  });
});

// ========== ERROR HANDLING ==========
app.use((err, req, res, next) => {
  console.error('❌ Server Error:', err);
  
  // Handle CORS errors
  if (err.message && err.message.includes('CORS')) {
    return res.status(403).json({
      success: false,
      message: 'CORS error: Request blocked. Check your frontend origin.',
      allowedOrigins: allowedOrigins
    });
  }
  
  // Handle other errors
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal server error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
});

// ========== 404 HANDLER ==========
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.originalUrl}`,
    method: req.method,
    timestamp: new Date().toISOString()
  });
});

// ========== START SERVER ==========
const PORT = process.env.PORT || 5000;
const HOST = '0.0.0.0'; // Listen on all network interfaces

app.listen(PORT, HOST, () => {
  console.log(`
  🚀 HomeServe Backend Server Started!
  ======================================
  📡 URL: http://localhost:${PORT}
  🌐 Environment: ${process.env.NODE_ENV || 'development'}
  🗄️  Database: ${process.env.MONGODB_URI ? 'Atlas' : 'Local'}
  
  ✅ Available Endpoints:
     • Home: http://localhost:${PORT}/
     • Health: http://localhost:${PORT}/api/health
     • Auth: http://localhost:${PORT}/api/auth
     • Admin: http://localhost:${PORT}/api/admin
     • User: http://localhost:${PORT}/api/user
     • Worker: http://localhost:${PORT}/api/worker
  
  📁 Uploads: http://localhost:${PORT}/uploads/
  ======================================
  `);
  
  // Test database connection
  if (mongoose.connection.readyState === 1) {
    console.log('✅ MongoDB Connected Successfully');
  } else {
    console.log('⚠️  MongoDB Connection Status:', mongoose.connection.readyState);
    console.log('   - 0: disconnected');
    console.log('   - 1: connected');
    console.log('   - 2: connecting');
    console.log('   - 3: disconnecting');
  }
});