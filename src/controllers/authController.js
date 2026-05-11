const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { sendOTP, verifyOTP } = require('../utils/otpService');

// --- HELPERS ---

// Main Auth Token (30 days)
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: '30d',
  });
};

// Short-lived Proof of Verification (15 mins)
const generateVerificationToken = (phone) => {
  return jwt.sign({ phone, verified: true }, process.env.JWT_SECRET, {
    expiresIn: '15m', 
  });
};

// --- CONTROLLERS ---

// @desc    Step 1: Send OTP
const sendOtp = async (req, res) => {
  try {
    const { phone } = req.body;
    if (!phone) return res.status(400).json({ message: 'Phone required' });
    
    const result = await sendOTP(phone);
    res.json(result);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Step 2: Verify OTP
const verifyOtpController = async (req, res) => {
  try {
    const { phone, otp } = req.body;
    if (!phone || !otp) return res.status(400).json({ message: 'Phone & OTP required' });

    const result = await verifyOTP(phone, otp);
    
    if (result.type !== 'success') {
      return res.status(400).json({ 
        message: result.message || 'Verification failed. Please request a new OTP.' 
      });
    }

    const user = await User.findOne({ phone });

    if (user) {
      return res.json({
        message: 'Login successful',
        isRegistered: true,
        token: generateToken(user._id),
        user: {
          _id: user._id,
          name: user.name,
          phone: user.phone,
          balance: Number(user.balance) || 0,
          wallet: Number(user.wallet) || 0,
          upiId: user.upiId,
          hasMpinSet: !!user.mpin,
        }
      });
    } else {
      // Create proof that this specific phone was verified
      const verificationToken = generateVerificationToken(phone);
      return res.json({
        message: 'OTP verified. Please complete registration.',
        isRegistered: false,
        phone,
        verificationToken 
      });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Step 3: Register New User
const registerUser = async (req, res) => {
  try {
    const { name, email, phone, password, verificationToken } = req.body;

    if (!verificationToken) {
      return res.status(401).json({ message: 'Unauthorized. Missing verification token.' });
    }

    try {
      // This verifies the token was signed by OUR server and hasn't expired
      const decoded = jwt.verify(verificationToken, process.env.JWT_SECRET);
      
      // Safety check: Is the phone in the token the same as the one in the request?
      if (String(decoded.phone) !== String(phone)) {
        return res.status(400).json({ message: 'Phone mismatch. Token is for a different number.' });
      }
    } catch (err) {
      console.error("JWT Error:", err.message); // Check your terminal to see the exact error
      return res.status(401).json({ message: 'Verification expired or invalid. Please verify OTP again.' });
    }

    const exists = await User.findOne({ $or: [{ email }, { phone }] });
    if (exists) return res.status(400).json({ message: 'User already exists' });

    const hashedPassword = await bcrypt.hash(password, 10);
    const upiId = `${name.replace(/\s/g, '').toLowerCase()}${Math.floor(1000 + Math.random() * 9000)}@xtpay`;

    const user = await User.create({
      name,
      email,
      phone,
      password: hashedPassword,
      upiId,
      balance: 10000, 
      wallet: 0      
    });

    res.status(201).json({
      message: 'Registration successful',
      token: generateToken(user._id),
      user: {
        _id: user._id,
        name: user.name,
        upiId: user.upiId,
        balance: Number(user.balance),
        wallet: Number(user.wallet),
        hasMpinSet: false
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Standard Login
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });

    if (user && (await bcrypt.compare(password, user.password))) {
      res.json({
        _id: user._id,
        name: user.name,
        balance: Number(user.balance),
        wallet: Number(user.wallet),
        upiId: user.upiId,
        token: generateToken(user._id),
        hasMpinSet: !!user.mpin,
      });
    } else {
      res.status(401).json({ message: 'Invalid email or password' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getUserProfile = async (req, res) => {
  try {
    if (req.user) {
      res.json({
        _id: req.user._id,
        name: req.user.name,
        email: req.user.email,
        phone: req.user.phone,
        upiId: req.user.upiId,
        balance: Number(req.user.balance),
        wallet: Number(req.user.wallet),
        hasMpinSet: !!req.user.mpin,
      });
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const setupMpin = async (req, res) => {
  try {
    const { mpin } = req.body;
    
    // Strict number check for 4-digit MPIN
    const mpinStr = String(mpin);
    if (!mpin || mpinStr.length !== 4 || isNaN(mpinStr)) {
       return res.status(400).json({ message: 'MPIN must be exactly 4 digits' });
    }

    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    user.mpin = await bcrypt.hash(mpinStr, 10);
    await user.save();

    res.json({ message: 'MPIN set successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { 
  sendOtp, 
  verifyOtpController, 
  registerUser, 
  loginUser, 
  getUserProfile, 
  setupMpin 
};