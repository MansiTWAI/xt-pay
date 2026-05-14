const mongoose = require("mongoose");

const billPaymentSchema = new mongoose.Schema(
  {
    // USER
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    // LINKED TRANSACTION
    transaction: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Transaction",
      required: true,
    },

    // BILL CATEGORY
    category: {
      type: String,
      required: true,
      lowercase: true,
      enum: [
        "mobile",
        "dth",
        "electricity",
        "water",
        "gas",
        "broadband",
        "fastag",
        "insurance",
        "landline",
      ],
    },

    // OPERATOR DETAILS
    operatorName: {
      type: String,
      required: true,
      trim: true,
    },

    operatorCode: {
      type: String,
      required: true,
      trim: true,
    },

    // CUSTOMER DETAILS
    customerNumber: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },

    customerName: {
      type: String,
      default: "",
      trim: true,
    },

    // AMOUNT
    amount: {
      type: Number,
      required: true,
      min: 1,
    },

    // BILL TRANSACTION ID
    transactionId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      index: true,
    },

    // PROVIDER TRANSACTION ID
    providerTransactionId: {
      type: String,
      default: "",
      trim: true,
    },

    // STATUS
    status: {
      type: String,
      enum: [
        "PENDING",
        "PROCESSING",
        "SUCCESS",
        "FAILED",
        "REVERSED",
      ],
      default: "PENDING",
    },

    // RESPONSE MESSAGE
    message: {
      type: String,
      default: "",
      trim: true,
    },

    // COMPLETE PROVIDER RESPONSE
    providerResponse: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },

    // BILL EXTRA DETAILS
    billDetails: {
      dueDate: Date,
      billMonth: String,
      billNumber: String,
    },

    // PAYMENT TIMESTAMP
    paidAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// INDEXES
billPaymentSchema.index({
  user: 1,
  createdAt: -1,
});

billPaymentSchema.index({
  transactionId: 1,
});

const BillPayment = mongoose.model(
  "BillPayment",
  billPaymentSchema
);

module.exports = BillPayment;