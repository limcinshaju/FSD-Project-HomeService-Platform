const express = require('express');
const router = express.Router();

const {
  getDashboard,
  getServices,
  getWorkersByService,
  createBooking,
  getBookings,
  getBooking,
  createComplaint,
  getComplaints
} = require('../controllers/userController');

const { protect, userRole } = require('../middleware/auth');

// ================================
// Apply authentication middleware
// ================================
router.use(protect);
router.use(userRole);

// ================================
// Dashboard
// ================================
router.get('/dashboard', getDashboard);

// ================================
// Services
// ================================
router.get('/services', getServices);
router.get('/services/:serviceType/workers', getWorkersByService);

// ================================
// Bookings
// ================================
router
  .route('/bookings')
  .get(getBookings)
  .post(createBooking);

router.get('/bookings/:id', getBooking);

// ================================
// Complaints
// ================================
router
  .route('/complaints')
  .get(getComplaints)
  .post(createComplaint);

module.exports = router;
