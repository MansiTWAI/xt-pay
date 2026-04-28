const express = require('express');
const router = express.Router();

const {
  sendOtp,
  verifyOtpController,
  registerUser,
  loginUser,
  getUserProfile,
  setupMpin
} = require('../controllers/authController');

const { protect } = require('../middleware/authMiddleware');

// OTP FLOW
router.post('/send-otp', sendOtp);
router.post('/otp/verify', verifyOtpController);

// AUTH
router.post('/register', registerUser);
router.post('/login', loginUser);

// USER
router.get('/profile', protect, getUserProfile);
router.post('/setup-mpin', protect, setupMpin);

module.exports = router;