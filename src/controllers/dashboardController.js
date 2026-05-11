const User = require("../models/User");
const Transaction = require("../models/Transaction");
const Offer = require("../models/Offer");
const Service = require("../models/Service");
const QuickAction = require("../models/QuickAction");

// @desc    Home Dashboard Data
// @route   GET /api/dashboard/home
// @access  Private
const getHomeDashboard = async (req, res) => {
  try {
    // GET USER
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // GET RECENT TRANSACTIONS
    const recentTransactions = await Transaction.find({
      $or: [
        { sender: req.user._id },
        { receiver: req.user._id },
      ],
    })
      .populate("sender", "name upiId")
      .populate("receiver", "name upiId")
      .sort({ createdAt: -1 })
      .limit(5);

    // Change these lines:
const offers = await Offer.find().sort({ order: 1 });
const services = await Service.find().sort({ order: 1 });
const quickActions = await QuickAction.find().sort({ order: 1 });

    // CALCULATE MONTHLY SPEND
    const monthlyTransactions = await Transaction.find({
      sender: req.user._id,
      createdAt: {
        $gte: new Date(
          new Date().getFullYear(),
          new Date().getMonth(),
          1
        ),
      },
    });

    const monthlySpend = monthlyTransactions.reduce(
      (total, txn) => total + Number(txn.amount),
      0
    );

    // TOTAL TRANSACTIONS
    const totalTransactions =
      recentTransactions.length;

    // FINAL RESPONSE
    res.status(200).json({
      success: true,

      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        upiId: user.upiId,

        wallet: Number(user.wallet),
        balance: Number(user.balance),

        hasMpinSet: !!user.mpin,
      },

      quickActions,

      services,

      offers,

      budget: {
        monthlySpend,
        monthlyLimit: 1000,
        remainingBudget:
          1000 - monthlySpend,
      },

      stats: {
        totalTransactions,
      },

      recentTransactions,
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  getHomeDashboard,
};