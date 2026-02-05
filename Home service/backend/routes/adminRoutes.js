const express = require('express');
const router = express.Router();
const {
  getDashboard,
  getAllBookings,
  getAllUsers,
  getAllWorkers,
  approveWorker,
  rejectWorker,
  getAllComplaints,
  resolveComplaint
} = require('../controllers/adminController');
const { protect, admin } = require('../middleware/auth');

// Apply protect and admin middleware to all routes
router.use(protect);
router.use(admin);

// Dashboard
router.get('/dashboard', getDashboard);

// Bookings
router.get('/bookings', getAllBookings);

// Users
router.get('/users', getAllUsers);

// Workers
router.get('/workers', getAllWorkers);
router.put('/workers/:id/approve', approveWorker);
router.put('/workers/:id/reject', rejectWorker);

// Complaints
router.get('/complaints', getAllComplaints);
router.put('/complaints/:id/resolve', resolveComplaint);

module.exports = router;
