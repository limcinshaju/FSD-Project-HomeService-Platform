const express = require('express');
const router = express.Router();
const { 
  login, 
  registerUser, 
  registerWorker,
  getMe 
} = require('../controllers/authController');
const { protect } = require('../middleware/auth');
const { handleUpload } = require('../middleware/upload');

// Login route
router.post('/login', login);

// Register user
router.post('/register/user', registerUser);

// Register worker (with file upload)
router.post('/register/worker', handleUpload('policeVerification'), registerWorker);

// Get current user
router.get('/me', protect, getMe);

module.exports = router;