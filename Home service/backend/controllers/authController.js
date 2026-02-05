const User = require('../models/User');
const Worker = require('../models/Worker');
const Admin = require('../models/Admin');
const { generateToken } = require('../middleware/auth');

// ================= LOGIN =================
exports.login = async (req, res) => {
  try {
    const { email, password, role } = req.body;
    let user;
    let isMatch = false;

    if (role === 'user') {
      user = await User.findOne({ email }).select('+password');
      if (user) {
        isMatch = await user.matchPassword(password);
      }
    } 
    else if (role === 'worker') {
      user = await Worker.findOne({ email }).select('+password');
      if (user) {
        isMatch = await user.matchPassword(password);
      }
    } 
    else if (role === 'admin') {
      user = await Admin.findOne({ email }).select('+password');
      if (user) {
        isMatch = await user.matchPassword(password);
      }
    }

    if (!user || !isMatch) {
      return res.status(401).json({ 
        success: false,
        message: 'Invalid credentials' 
      });
    }

    res.json({
      success: true,
      _id: user._id,
      name: user.name || 'Admin',
      email: user.email,
      role,
      token: generateToken(user._id, role)
    });

  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ 
      success: false,
      message: error.message 
    });
  }
};

// ================= REGISTER USER =================
exports.registerUser = async (req, res) => {
  try {
    const { name, email, password, phone, address } = req.body;

    // Validate required fields
    if (!name || !email || !password || !phone || !address) {
      return res.status(400).json({ 
        success: false,
        message: 'Please provide all required fields' 
      });
    }

    // Check if user already exists
    const exists = await User.findOne({ email });
    if (exists) {
      return res.status(400).json({ 
        success: false,
        message: 'User already exists with this email' 
      });
    }

    // Create user
    const user = await User.create({ 
      name, 
      email, 
      password,
      phone,
      address 
    });

    // Generate token
    const token = generateToken(user._id, 'user');

    res.status(201).json({
      success: true,
      _id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: 'user',
      token
    });

  } catch (error) {
    console.error('Register user error:', error);
    res.status(500).json({ 
      success: false,
      message: error.message || 'Registration failed' 
    });
  }
};

// ================= REGISTER WORKER =================
exports.registerWorker = async (req, res) => {
  try {
    const { name, email, password, phone, address, serviceType, experience } = req.body;

    // Validate required fields
    if (!name || !email || !password || !phone || !address || !serviceType || !experience) {
      return res.status(400).json({ 
        success: false,
        message: 'Please provide all required fields' 
      });
    }

    // Check if worker already exists
    const exists = await Worker.findOne({ email });
    if (exists) {
      return res.status(400).json({ 
        success: false,
        message: 'Worker already exists with this email' 
      });
    }

    // Create worker
    const worker = await Worker.create({
      name,
      email,
      password,
      phone,
      address,
      serviceType,
      experience,
      policeVerification: req.file?.path || 'pending'
    });

    // Generate token
    const token = generateToken(worker._id, 'worker');

    res.status(201).json({
      success: true,
      _id: worker._id,
      name: worker.name,
      email: worker.email,
      phone: worker.phone,
      serviceType: worker.serviceType,
      role: 'worker',
      token
    });

  } catch (error) {
    console.error('Register worker error:', error);
    res.status(500).json({ 
      success: false,
      message: error.message || 'Registration failed' 
    });
  }
};

// ================= GET CURRENT USER =================
exports.getMe = async (req, res) => {
  try {
    res.json({
      success: true,
      data: req.user
    });
  } catch (error) {
    console.error('Get me error:', error);
    res.status(500).json({ 
      success: false,
      message: error.message 
    });
  }
};