const Complaint = require('../models/Complaint');
const Booking = require('../models/Booking');

exports.createComplaint = async (req, res) => {
  try {
    const { bookingId, subject, description } = req.body;

    if (!bookingId || !subject || !description) {
      return res.status(400).json({
        success: false,
        message: 'All fields are required'
      });
    }

    // Find booking to get workerId
    const booking = await Booking.findById(bookingId);

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    const complaint = await Complaint.create({
      userId: req.user._id,        // ✅ from auth middleware
      bookingId: booking._id,
      workerId: booking.workerId,  // ✅ REQUIRED by schema
      subject,
      description
    });

    res.status(201).json({
      success: true,
      message: 'Complaint submitted successfully',
      data: complaint
    });
  } catch (error) {
    console.error('Create complaint error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};
