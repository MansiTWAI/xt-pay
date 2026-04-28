const User = require('../models/User');
const Transaction = require('../models/Transaction');
const bcrypt = require('bcryptjs');

// @desc    Add money to wallet (Deducts from Bank Balance)
// @route   POST /api/wallet/add-money
const addMoney = async (req, res) => {
  try {
    const { amount } = req.body;
    const userId = req.user._id;
    const numericAmount = Number(amount);

    if (isNaN(numericAmount) || numericAmount <= 0) {
      return res.status(400).json({ message: 'Valid amount is required' });
    }

    const user = await User.findById(userId);

    // Logic: Ensure Bank Balance can cover the Wallet top-up
    if (user.balance < numericAmount) {
      return res.status(400).json({ message: 'Insufficient bank balance to top up wallet' });
    }

    // Transfer from Bank to Wallet
    user.balance -= numericAmount; 
    user.wallet += numericAmount;  
    await user.save();

    const transaction = await Transaction.create({
      sender: userId,
      type: 'ADD_MONEY',
      amount: numericAmount,
      status: 'SUCCESS',
    });

    res.json({ 
      message: 'Wallet topped up successfully', 
      wallet: user.wallet, 
      balance: user.balance,
      transaction
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Pay Utility Bills (Deducts from Wallet ONLY)
// @route   POST /api/wallet/pay-bill
const payBill = async (req, res) => {
  try {
    const { billerName, amount, mpin } = req.body;
    const user = await User.findById(req.user._id);

    const isMpinCorrect = await bcrypt.compare(mpin.toString(), user.mpin);
    if (!isMpinCorrect) return res.status(401).json({ message: 'Incorrect MPIN' });

    const numericAmount = Number(amount);

    // Logic: Bills must be paid from the wallet
    if (user.wallet < numericAmount) {
      return res.status(400).json({ message: 'Insufficient wallet balance. Please add money first.' });
    }

    user.wallet -= numericAmount;
    await user.save();

    const transaction = await Transaction.create({
      sender: req.user._id,
      type: 'BILL_PAY',
      billerName: billerName || 'Utility Bill',
      amount: numericAmount,
      status: 'SUCCESS',
    });

    res.json({ 
      message: `Bill paid successfully to ${billerName}`, 
      wallet: user.wallet, 
      balance: user.balance,
      transaction 
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { addMoney, payBill };