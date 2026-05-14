const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const billService = require("../services/billService");

const BillPayment = require("../models/BillPayment");
const Transaction = require("../models/Transaction");
const User = require("../models/User");

// ============================================
// GENERATE TRANSACTION ID
// ============================================

const generateTxnId = () => {
  return (
    "TXN" +
    Date.now() +
    Math.floor(Math.random() * 1000)
  );
};

// ============================================
// GET BILL CATEGORIES
// ============================================

const getCategories = async (req, res) => {
  try {
    const data =
      await billService.getCategories();

    res.status(200).json({
      success: true,
      message:
        "Categories fetched successfully",
      data,
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ============================================
// GET OPERATORS
// ============================================

const getOperators = async (req, res) => {
  try {
    const { category } = req.params;

    const data =
      await billService.getOperators(
        category
      );

    res.status(200).json({
      success: true,
      message:
        "Operators fetched successfully",
      data,
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ============================================
// FETCH BILL
// ============================================

const fetchBill = async (req, res) => {
  try {
    const {
      category,
      operatorCode,
      customerNumber,
    } = req.body;

    if (
      !category ||
      !operatorCode ||
      !customerNumber
    ) {
      return res.status(400).json({
        success: false,
        message:
          "All fields are required",
      });
    }

    const data =
      await billService.fetchBillDetails({
        category,
        operatorCode,
        customerNumber,
      });

    res.status(200).json({
      success: true,
      message:
        "Bill fetched successfully",
      data,
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ============================================
// PAY BILL
// ============================================

const payBill = async (req, res) => {
  const session =
    await mongoose.startSession();

  session.startTransaction();

  try {
    const {
      category,
      operatorName,
      operatorCode,
      customerNumber,
      amount,
      mpin,
    } = req.body;

    // VALIDATION

    if (
      !category ||
      !operatorName ||
      !operatorCode ||
      !customerNumber ||
      !amount ||
      !mpin
    ) {
      await session.abortTransaction();

      return res.status(400).json({
        success: false,
        message:
          "All fields are required",
      });
    }

    const numericAmount = Number(amount);

    if (
      isNaN(numericAmount) ||
      numericAmount <= 0
    ) {
      await session.abortTransaction();

      return res.status(400).json({
        success: false,
        message: "Invalid amount",
      });
    }

    // FIND USER

    const user = await User.findById(
      req.user._id
    ).session(session);

    if (!user) {
      await session.abortTransaction();

      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // VERIFY MPIN

    const isMpinCorrect =
      await bcrypt.compare(
        mpin.toString(),
        user.mpin
      );

    if (!isMpinCorrect) {
      await session.abortTransaction();

      return res.status(401).json({
        success: false,
        message: "Incorrect MPIN",
      });
    }

    // BALANCE CHECK

    if (user.balance < numericAmount) {
      await session.abortTransaction();

      return res.status(400).json({
        success: false,
        message: "Insufficient balance",
      });
    }

    const openingBalance =
      user.balance;

    // DEDUCT BALANCE

    user.balance -= numericAmount;

    await user.save({ session });

    const transactionId =
      generateTxnId();

    // CREATE TRANSACTION

    const transaction =
      await Transaction.create(
        [
          {
            transactionId,

            sender: user._id,

            type: "BILL_PAYMENT",

            amount: numericAmount,

            status: "SUCCESS",

            billerName:
              operatorName,

            description: `${operatorName} bill payment`,

            paymentMethod:
              "WALLET",

            openingBalance,

            closingBalance:
              user.balance,
          },
        ],
        { session }
      );

    // CREATE BILL PAYMENT

    const billPayment =
      await BillPayment.create(
        [
          {
            user: user._id,

            transaction:
              transaction[0]._id,

            category,

            operatorName,

            operatorCode,

            customerNumber,

            amount: numericAmount,

            transactionId,

            status: "SUCCESS",

            paidAt: new Date(),

            message:
              "Bill payment successful",
          },
        ],
        { session }
      );

    await session.commitTransaction();

    session.endSession();

    res.status(200).json({
      success: true,

      message:
        "Bill paid successfully",

      remainingBalance:
        user.balance,

      transaction:
        transaction[0],

      billPayment:
        billPayment[0],
    });
  } catch (error) {
    await session.abortTransaction();

    session.endSession();

    console.log(
      "Bill Payment Error:",
      error
    );

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ============================================
// BILL HISTORY
// ============================================

const getHistory = async (req, res) => {
  try {
    const history =
      await BillPayment.find({
        user: req.user._id,
      })
        .populate(
          "transaction"
        )
        .sort({
          createdAt: -1,
        });

    res.status(200).json({
      success: true,
      count: history.length,
      data: history,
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
  getCategories,
  getOperators,
  fetchBill,
  payBill,
  getHistory,
};