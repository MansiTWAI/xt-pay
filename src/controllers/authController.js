const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { sendOTP, verifyOTP } = require('../utils/otpService');

// JWT Helper
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: '30d',
  });
};

//  SEND OTP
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

//  VERIFY OTP
const verifyOtpController = async (req, res) => {
  try {
    const { phone, otp } = req.body;
    if (!phone || !otp) return res.status(400).json({ message: 'Phone & OTP required' });
    const result = await verifyOTP(phone, otp);
    if (result.type !== 'success') return res.status(400).json({ message: result.message || 'Invalid OTP' });
    res.json({ message: 'OTP verified successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

//  REGISTER
const registerUser = async (req, res) => {
  try {
    const { name, email, phone, password, otp } = req.body;

    const exists = await User.findOne({ $or: [{ email }, { phone }] });
    if (exists) return res.status(400).json({ message: 'User already exists' });

    const otpCheck = await verifyOTP(phone, otp);
    if (otpCheck.type !== 'success') return res.status(400).json({ message: 'Invalid OTP' });

    const hashedPassword = await bcrypt.hash(password, 10);
    const upiId = `${name.replace(/\s/g, '').toLowerCase()}${Math.floor(Math.random() * 10000)}@xtpay`;

    const user = await User.create({
      name,
      email,
      phone,
      password: hashedPassword,
      upiId,
    });

    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      upiId: user.upiId,
      balance: user.balance,
      createdAt: user.createdAt, //  ADDED
      updatedAt: user.updatedAt, //  ADDED
      token: generateToken(user._id),
      hasMpinSet: false,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

//  LOGIN
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });

    if (user && (await bcrypt.compare(password, user.password))) {
      res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        upiId: user.upiId,
        balance: user.balance,
        createdAt: user.createdAt, //  ADDED
        updatedAt: user.updatedAt, //  ADDED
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

//  PROFILE
const getUserProfile = async (req, res) => {
  if (req.user) {
    res.json({
      _id: req.user._id,
      name: req.user.name,
      email: req.user.email,
      phone: req.user.phone,
      upiId: req.user.upiId,
      balance: req.user.balance,
      createdAt: req.user.createdAt, // 
      updatedAt: req.user.updatedAt, //  
      hasMpinSet: !!req.user.mpin,
    });
  } else {
    res.status(404).json({ message: 'User not found' });
  }
};

//  SETUP MPIN
const setupMpin = async (req, res) => {
  try {
    const { mpin } = req.body;
    if (!mpin || mpin.length !== 4) return res.status(400).json({ message: 'MPIN must be 4 digits' });

    const user = await User.findById(req.user._id);
    user.mpin = await bcrypt.hash(mpin.toString(), 10);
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