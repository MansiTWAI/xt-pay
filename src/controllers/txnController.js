const Transaction = require('../models/Transaction');
const User = require('../models/User');
const bcrypt = require('bcryptjs');

// @desc    Send Money
// @route   POST /api/transactions/send
// @access  Private
const sendMoney = async (req, res) => {

  try {

    const { phone, amount, mpin } = req.body;

    const senderId = req.user._id;

    // =========================
    // VALIDATION
    // =========================

    if (!phone) {
      return res.status(400).json({
        success: false,
        message: 'Phone number is required'
      });
    }

    if (!mpin) {
      return res.status(400).json({
        success: false,
        message: 'MPIN is required'
      });
    }

    const numericAmount = Number(amount);

    if (isNaN(numericAmount) || numericAmount <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Valid amount required'
      });
    }

    // =========================
    // FIND SENDER
    // =========================

    const sender = await User.findById(senderId);

    if (!sender) {
      return res.status(404).json({
        success: false,
        message: 'Sender not found'
      });
    }

    // =========================
    // VERIFY MPIN
    // =========================

    if (!sender.mpin) {
      return res.status(400).json({
        success: false,
        message: 'Please setup MPIN first'
      });
    }

    const isMpinCorrect = await bcrypt.compare(
      mpin.toString(),
      sender.mpin
    );

    if (!isMpinCorrect) {
      return res.status(401).json({
        success: false,
        message: 'Incorrect MPIN'
      });
    }

    // =========================
    // FIND RECEIVER
    // =========================

    const receiver = await User.findOne({
      phone: phone
    });

    if (!receiver) {
      return res.status(404).json({
        success: false,
        message: 'Receiver not found'
      });
    }

    // =========================
    // SELF TRANSFER CHECK
    // =========================

    if (sender._id.toString() === receiver._id.toString()) {
      return res.status(400).json({
        success: false,
        message: 'Cannot send money to yourself'
      });
    }

    // =========================
    // BALANCE CHECK
    // =========================

    if (sender.balance < numericAmount) {
      return res.status(400).json({
        success: false,
        message: 'Insufficient balance'
      });
    }

    // =========================
    // TRANSFER
    // =========================

    sender.balance -= numericAmount;

    receiver.balance += numericAmount;

    await sender.save();

    await receiver.save();

    // =========================
    // CREATE TRANSACTION
    // =========================

    const transaction = await Transaction.create({
      sender: sender._id,
      receiver: receiver._id,
      type: 'TRANSFER',
      amount: numericAmount,
      status: 'SUCCESS',
    });

    // =========================
    // RESPONSE
    // =========================

    res.status(201).json({
      success: true,
      message: `₹${numericAmount} transferred successfully`,
      remainingBalance: sender.balance,
      transaction
    });

  } catch (error) {

    console.error('💥 Send Money Error:', error);

    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


// @desc    Get Transaction History
// @route   GET /api/transactions/history
// @access  Private
const getTransactionHistory = async (req, res) => {

  try {

    const userId = req.user._id;

    const transactions = await Transaction.find({
      $or: [
        { sender: userId },
        { receiver: userId }
      ]
    })
      .populate('sender', 'name phone upiId')
      .populate('receiver', 'name phone upiId')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: transactions.length,
      transactions
    });

  } catch (error) {

    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

module.exports = {
  sendMoney,
  getTransactionHistory
};