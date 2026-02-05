const express = require('express');
const router = express.Router();
const {
  getDashboard,
  getRequests,
  acceptRequest,
  rejectRequest,
  completeJob,
  getBalance,
  getProfile,
  updateProfile
} = require('../controllers/workerController');
const { protect, worker } = require('../middleware/auth');

// Apply protect and worker middleware to all routes
router.use(protect);
router.use(worker);

// Dashboard
router.get('/dashboard', getDashboard);

// Requests
router.get('/requests', getRequests);
router.put('/requests/:id/accept', acceptRequest);
router.put('/requests/:id/reject', rejectRequest);
router.put('/requests/:id/complete', completeJob);

// Balance
router.get('/balance', getBalance);

// Profile
router.route('/profile')
  .get(getProfile)
  .put(updateProfile);

module.exports = router;
