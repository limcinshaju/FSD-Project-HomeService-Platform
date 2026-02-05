const Booking = require('../models/Booking');
const Worker = require('../models/Worker');

// @desc    Get worker dashboard stats
// @route   GET /api/worker/dashboard
// @access  Private/Worker
exports.getDashboard = async (req, res) => {
  try {
    const totalJobs = await Booking.countDocuments({ workerId: req.user._id });
    const completedJobs = await Booking.countDocuments({ 
      workerId: req.user._id, 
      status: 'completed' 
    });
    const pendingRequests = await Booking.countDocuments({ 
      workerId: req.user._id, 
      status: 'pending' 
    });

    // Calculate total earnings
    const completedBookings = await Booking.find({ 
      workerId: req.user._id, 
      status: 'completed' 
    });
    const totalEarnings = completedBookings.reduce((sum, booking) => sum + booking.amount, 0);

    // Get recent jobs
    const recentJobs = await Booking.find({ workerId: req.user._id })
      .populate('userId', 'name')
      .sort({ createdAt: -1 })
      .limit(5);

    res.status(200).json({
      success: true,
      data: {
        totalJobs,
        completedJobs,
        pendingRequests,
        totalEarnings,
        recentJobs
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get all work requests
// @route   GET /api/worker/requests
// @access  Private/Worker
exports.getRequests = async (req, res) => {
  try {
    const requests = await Booking.find({ workerId: req.user._id })
      .populate('userId', 'name phone email')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: requests.length,
      data: requests
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Accept work request
// @route   PUT /api/worker/requests/:id/accept
// @access  Private/Worker
exports.acceptRequest = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    // Check if booking belongs to worker
    if (booking.workerId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized'
      });
    }

    if (booking.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: 'This booking has already been processed'
      });
    }

    booking.status = 'in-progress';
    await booking.save();

    res.status(200).json({
      success: true,
      message: 'Request accepted',
      data: booking
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Reject work request
// @route   PUT /api/worker/requests/:id/reject
// @access  Private/Worker
exports.rejectRequest = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    // Check if booking belongs to worker
    if (booking.workerId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized'
      });
    }

    if (booking.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: 'This booking has already been processed'
      });
    }

    booking.status = 'cancelled';
    await booking.save();

    res.status(200).json({
      success: true,
      message: 'Request rejected',
      data: booking
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Mark job as complete
// @route   PUT /api/worker/requests/:id/complete
// @access  Private/Worker
exports.completeJob = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    // Check if booking belongs to worker
    if (booking.workerId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized'
      });
    }

    if (booking.status !== 'in-progress') {
      return res.status(400).json({
        success: false,
        message: 'This booking is not in progress'
      });
    }

    booking.status = 'completed';
    booking.completedAt = Date.now();
    await booking.save();

    // Update worker stats
    const worker = await Worker.findById(req.user._id);
    worker.stats.completedJobs += 1;
    worker.stats.totalJobs += 1;
    worker.stats.totalEarnings += booking.amount;
    await worker.save();

    res.status(200).json({
      success: true,
      message: 'Job marked as completed',
      data: booking
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get worker balance/earnings
// @route   GET /api/worker/balance
// @access  Private/Worker
exports.getBalance = async (req, res) => {
  try {
    // Get all completed bookings
    const completedBookings = await Booking.find({ 
      workerId: req.user._id, 
      status: 'completed' 
    });

    const total = completedBookings.reduce((sum, booking) => sum + booking.amount, 0);

    // For demonstration - in real app, you'd track withdrawals in a separate collection
    const withdrawn = 0;
    const pending = total - withdrawn;

    // Get transaction history
    const transactions = completedBookings.map(booking => ({
      id: booking._id,
      type: 'credit',
      amount: booking.amount,
      description: `Payment for Booking ${booking._id}`,
      date: booking.completedAt,
      status: 'completed'
    }));

    res.status(200).json({
      success: true,
      data: {
        total,
        pending,
        withdrawn,
        transactions
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get worker profile
// @route   GET /api/worker/profile
// @access  Private/Worker
exports.getProfile = async (req, res) => {
  try {
    const worker = await Worker.findById(req.user._id).select('-password');

    res.status(200).json({
      success: true,
      data: worker
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Update worker profile
// @route   PUT /api/worker/profile
// @access  Private/Worker
exports.updateProfile = async (req, res) => {
  try {
    const { name, phone, address, serviceType, experience } = req.body;

    const worker = await Worker.findById(req.user._id);

    if (name) worker.name = name;
    if (phone) worker.phone = phone;
    if (address) worker.address = address;
    if (serviceType) worker.serviceType = serviceType;
    if (experience) worker.experience = experience;

    await worker.save();

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      data: worker
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
