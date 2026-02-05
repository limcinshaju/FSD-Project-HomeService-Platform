const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Worker = require('../models/Worker');
const Admin = require('../models/Admin');

// Generate JWT token
exports.generateToken = (id, role) => {
  return jwt.sign({ id, role }, process.env.JWT_SECRET || 'your-secret-key', {
    expiresIn: process.env.JWT_EXPIRE || '30d'
  });
};

// Protect routes - verify JWT token
exports.protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Not authorized to access this route'
    });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key');
    
    let user;
    switch (decoded.role) {
      case 'user':
        user = await User.findById(decoded.id);
        break;
      case 'worker':
        user = await Worker.findById(decoded.id);
        break;
      case 'admin':
        user = await Admin.findById(decoded.id);
        break;
      default:
        return res.status(401).json({
          success: false,
          message: 'Invalid role'
        });
    }

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'User not found'
      });
    }

    // CRITICAL FIX: Set both _id and id for compatibility
    // Controllers use req.user._id, so we must include it
    req.user = {
      _id: user._id,  // ✅ CRITICAL: Used by controllers
      id: user._id,   // For compatibility
      name: user.name,
      email: user.email,
      role: decoded.role
    };
    
    next();
  } catch (error) {
    console.error('Auth middleware error:', error);
    return res.status(401).json({
      success: false,
      message: 'Not authorized - token verification failed'
    });
  }
};

// Role-based middleware
exports.admin = (req, res, next) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({
      success: false,
      message: 'Admin access required'
    });
  }
  next();
};

exports.worker = (req, res, next) => {
  if (req.user.role !== 'worker') {
    return res.status(403).json({
      success: false,
      message: 'Worker access required'
    });
  }
  next();
};

exports.userRole = (req, res, next) => {
  if (req.user.role !== 'user') {
    return res.status(403).json({
      success: false,
      message: 'User access required'
    });
  }
  next();
};