const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    // BASIC INFO
    name: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    phone: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },

    password: {
      type: String,
      required: true,
    },

    // PAYMENT INFO
    upiId: {
      type: String,
      unique: true,
      sparse: true,
      trim: true,
    },

    mpin: {
      type: String,
      default: null,
    },

    // balance = linked bank balance
    balance: {
      type: Number,
      default: 1000,
      min: 0,
    },

    // wallet = in-app wallet balance
    wallet: {
      type: Number,
      default: 0,
      min: 0,
    },

    // KYC STATUS
    kycVerified: {
      type: Boolean,
      default: false,
    },

    kycStatus: {
      type: String,
      enum: [
        "NOT_SUBMITTED",
        "PENDING",
        "VERIFIED",
        "REJECTED",
      ],
      default: "NOT_SUBMITTED",
    },

    kycDocumentType: {
      type: String,
      enum: ["PAN", "AADHAAR", "DL"],
      default: null,
    },

    
    kyc: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "KYC",
      default: null,
    },

    // ACCOUNT STATUS
    isBlocked: {
      type: Boolean,
      default: false,
    },

    // LOGIN / SECURITY
    lastLoginAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

const User = mongoose.model("User", userSchema);

module.exports = User;