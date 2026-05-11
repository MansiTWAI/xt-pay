const User = require('../models/User');
const Transaction = require('../models/Transaction');
const bcrypt = require('bcryptjs');


// ============================================
// @desc    Add Money To Wallet
// @route   POST /api/wallet/add-money
// @access  Private
// ============================================

const addMoney = async (req, res) => {

  try {

    const { amount } = req.body;

    const userId = req.user._id;

    const numericAmount = Number(amount);

    // =========================
    // VALIDATION
    // =========================

    if (isNaN(numericAmount) || numericAmount <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Valid amount is required'
      });
    }

    // =========================
    // FIND USER
    // =========================

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // =========================
    // CHECK BANK BALANCE
    // =========================

    if (user.balance < numericAmount) {
      return res.status(400).json({
        success: false,
        message: 'Insufficient bank balance'
      });
    }

    // =========================
    // MOVE MONEY
    // BANK -> WALLET
    // =========================

    user.balance -= numericAmount;

    user.wallet += numericAmount;

    await user.save();

    // =========================
    // CREATE TRANSACTION
    // =========================

    const transaction = await Transaction.create({
      sender: userId,
      type: 'ADD_MONEY',
      amount: numericAmount,
      status: 'SUCCESS',
      description: `Added ₹${numericAmount} to wallet`
    });

    // =========================
    // RESPONSE
    // =========================

    res.status(200).json({
      success: true,
      message: 'Money added to wallet successfully',
      wallet: user.wallet,
      balance: user.balance,
      transaction
    });

  } catch (error) {

    console.error('💥 Add Money Error:', error);

    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


// ============================================
// @desc    Pay Bills From Wallet
// @route   POST /api/wallet/pay-bill
// @access  Private
// ============================================

const payBill = async (req, res) => {

  try {

    const { billerName, amount, mpin } = req.body;

    const numericAmount = Number(amount);

    // =========================
    // VALIDATION
    // =========================

    if (!mpin) {
      return res.status(400).json({
        success: false,
        message: 'MPIN is required'
      });
    }

    if (isNaN(numericAmount) || numericAmount <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Valid amount is required'
      });
    }

    // =========================
    // FIND USER
    // =========================

    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // =========================
    // CHECK MPIN
    // =========================

    if (!user.mpin) {
      return res.status(400).json({
        success: false,
        message: 'Please setup MPIN first'
      });
    }

    const isMpinCorrect = await bcrypt.compare(
      mpin.toString(),
      user.mpin
    );

    if (!isMpinCorrect) {
      return res.status(401).json({
        success: false,
        message: 'Incorrect MPIN'
      });
    }

    // =========================
    // CHECK WALLET BALANCE
    // =========================

    if (user.wallet < numericAmount) {
      return res.status(400).json({
        success: false,
        message: 'Insufficient wallet balance. Please add money first.'
      });
    }

    // =========================
    // DEDUCT FROM WALLET
    // =========================

    user.wallet -= numericAmount;

    await user.save();

    // =========================
    // CREATE TRANSACTION
    // =========================

    const transaction = await Transaction.create({
      sender: req.user._id,
      type: 'BILL_PAY',
      billerName: billerName || 'Utility Bill',
      amount: numericAmount,
      status: 'SUCCESS',
      description: `Paid ₹${numericAmount} to ${billerName || 'Utility Bill'}`
    });

    // =========================
    // RESPONSE
    // =========================

    res.status(200).json({
      success: true,
      message: `Bill paid successfully to ${billerName || 'Utility Bill'}`,
      wallet: user.wallet,
      balance: user.balance,
      transaction
    });

  } catch (error) {

    console.error('💥 Bill Payment Error:', error);

    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


module.exports = {
  addMoney,
  payBill
};