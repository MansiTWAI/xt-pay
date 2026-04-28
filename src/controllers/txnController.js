const Transaction = require('../models/Transaction');
const User = require('../models/User');
const bcrypt = require('bcryptjs');

// @desc    Send money via Phone Number OR UPI ID
// @route   POST /api/transactions/send
// @access  Private
const sendMoney = async (req, res) => {
  try {
    const { phone, amount, mpin, source } = req.body; 
    const senderId = req.user._id;

    // 1. Validate Source
    if (!['wallet', 'balance'].includes(source)) {
      return res.status(400).json({ message: 'Select a valid payment source (wallet/balance)' });
    }

    const numericAmount = Number(amount);
    if (isNaN(numericAmount) || numericAmount <= 0) {
      return res.status(400).json({ message: 'Valid amount is required' });
    }

    const sender = await User.findById(senderId);

    // 2. Verify MPIN
    if (!sender.mpin) {
      return res.status(400).json({ message: 'Please setup your MPIN first' });
    }
    const isMpinCorrect = await bcrypt.compare(mpin.toString(), sender.mpin);
    if (!isMpinCorrect) return res.status(401).json({ message: 'Incorrect MPIN' });

    // 3. Deduct from the CHOSEN source
    if (source === 'wallet') {
      if (sender.wallet < numericAmount) {
        return res.status(400).json({ message: 'Insufficient wallet funds' });
      }
      sender.wallet -= numericAmount;
    } else {
      if (sender.balance < numericAmount) {
        return res.status(400).json({ message: 'Insufficient bank balance' });
      }
      sender.balance -= numericAmount;
    }

    // 4. Find Receiver
    const receiver = await User.findOne({ $or: [{ phone: phone }, { upiId: phone }] });
    if (!receiver) return res.status(404).json({ message: 'Receiver not found' });

    if (senderId.toString() === receiver._id.toString()) {
      return res.status(400).json({ message: 'You cannot send money to yourself' });
    }

    // 5. Credit Logic (Receiver gets it in bank balance)
    receiver.balance += numericAmount;

    await sender.save();
    await receiver.save();

    // 6. Log Transaction
    const transaction = await Transaction.create({
      sender: senderId,
      receiver: receiver._id,
      type: 'TRANSFER',
      amount: numericAmount,
      status: 'SUCCESS',
    });

    res.status(201).json({
      message: `Transfer successful using ${source}`,
      wallet: sender.wallet,
      balance: sender.balance,
      transaction
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all transactions for the logged-in user
// @route   GET /api/transactions/history
const getTransactionHistory = async (req, res) => {
  try {
    const userId = req.user._id;
    const transactions = await Transaction.find({
      $or: [{ sender: userId }, { receiver: userId }],
    })
      .populate('sender', 'name phone upiId')
      .populate('receiver', 'name phone upiId')
      .sort({ createdAt: -1 });

    res.json(transactions);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { sendMoney, getTransactionHistory };