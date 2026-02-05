const Booking = require('../models/Booking');
const Complaint = require('../models/Complaint');
const Worker = require('../models/Worker');

/* =========================
   DASHBOARD
========================= */
exports.getDashboard = async (req, res) => {
  try {
    const totalBookings = await Booking.countDocuments({ userId: req.user._id });
    const activeBookings = await Booking.countDocuments({
      userId: req.user._id,
      status: 'in-progress'
    });
    const completedBookings = await Booking.countDocuments({
      userId: req.user._id,
      status: 'completed'
    });

    const recentBookings = await Booking.find({ userId: req.user._id })
      .populate('workerId', 'name')
      .sort({ createdAt: -1 })
      .limit(5);

    res.status(200).json({
      success: true,
      data: {
        totalBookings,
        activeBookings,
        completedBookings,
        recentBookings
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

/* =========================
   SERVICES
========================= */
exports.getServices = async (req, res) => {
  try {
    const services = [
      { id: 1, name: 'Plumbing', type: 'plumbing' },
      { id: 2, name: 'Electrical', type: 'electrical' },
      { id: 3, name: 'Carpentry', type: 'carpentry' },
      { id: 4, name: 'AC Repair', type: 'ac-repair' },
      { id: 5, name: 'Painting', type: 'painting' },
      { id: 6, name: 'Cleaning', type: 'cleaning' },
      { id: 7, name: 'Appliance Repair', type: 'appliance-repair' },
      { id: 8, name: 'Gardening', type: 'gardening' }
    ];

    res.status(200).json({ success: true, data: services });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getWorkersByService = async (req, res) => {
  try {
    const workers = await Worker.find({
      serviceType: req.params.serviceType,
      status: 'approved'
    }).select('-password');

    res.status(200).json({
      success: true,
      count: workers.length,
      data: workers
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

/* =========================
   BOOKINGS
========================= */
exports.createBooking = async (req, res) => {
  try {
    const booking = await Booking.create({
      userId: req.user._id,
      ...req.body
    });

    res.status(201).json({
      success: true,
      message: 'Booking created successfully',
      data: booking
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({ userId: req.user._id })
      .populate('workerId', 'name phone serviceType')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: bookings.length,
      data: bookings
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('workerId', 'name phone serviceType');

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    if (booking.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    res.status(200).json({ success: true, data: booking });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

/* =========================
   COMPLAINTS (FIXED)
========================= */
exports.createComplaint = async (req, res) => {
  try {
    const { bookingId, subject, description } = req.body;

    // ✅ HARD VALIDATION (MAIN FIX)
    if (!bookingId || !subject || !description) {
      return res.status(400).json({
        success: false,
        message: 'Booking, subject, and description are required'
      });
    }

    const booking = await Booking.findById(bookingId);

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    if (booking.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to raise complaint'
      });
    }

    // ✅ GUARANTEED SAVE
    const complaint = new Complaint({
      userId: req.user._id,
      bookingId: booking._id,
      workerId: booking.workerId,
      subject: subject.trim(),
      description: description.trim()
    });

    await complaint.save();

    res.status(201).json({
      success: true,
      message: 'Complaint submitted successfully',
      data: complaint
    });
  } catch (error) {
    console.error('Create complaint error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to submit complaint'
    });
  }
};

exports.getComplaints = async (req, res) => {
  try {
    const complaints = await Complaint.find({ userId: req.user._id })
      .populate('bookingId')
      .populate('workerId', 'name serviceType')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: complaints.length,
      data: complaints
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
