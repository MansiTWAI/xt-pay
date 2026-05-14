const jwt = require('jsonwebtoken');
const User = require('../models/User');


// ============================================
// PROTECT ROUTES MIDDLEWARE
// ============================================

const protect = async (req, res, next) => {

  try {

    let token;

    // =========================
    // CHECK AUTH HEADER
    // =========================

    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith('Bearer ')
    ) {

      // Extract token
      token = req.headers.authorization.split(' ')[1];

    }

    // =========================
    // TOKEN NOT FOUND
    // =========================

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'No token provided'
      });
    }

    // =========================
    // VERIFY TOKEN
    // =========================

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    );

    // =========================
    // FIND USER
    // =========================

    const user = await User.findById(decoded.id)
      .select('-password');

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'User not found'
      });
    }

    // =========================
    // ATTACH USER
    // =========================

    req.user = user;

    next();

  } catch (error) {

    console.error('💥 Auth Middleware Error:', error.message);

    // JWT Expired
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'Token expired'
      });
    }

    // Invalid JWT
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        success: false,
        message: 'Invalid token'
      });
    }

    // Generic Error
    return res.status(401).json({
      success: false,
      message: 'Authorization failed'
    });
  }
};


module.exports = {
  protect
};