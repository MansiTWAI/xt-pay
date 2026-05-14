const mongoose = require("mongoose");

const kycSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },

    documentType: {
      type: String,
      enum: ["PAN", "AADHAAR", "DL"],
      required: true,
    },

    // DOCUMENT DETAILS
    panNumber: String,
    aadhaarNumber: String,
    dlNumber: String,

    // DOCUMENT IMAGES
    frontImage: {
      type: String,
      required: true,
    },

    backImage: {
      type: String,
    },

    // USER SELFIE
    selfieImage: {
      type: String,
      required: true,
    },

    status: {
      type: String,
      enum: ["PENDING", "VERIFIED", "REJECTED"],
      default: "PENDING",
    },

    rejectionReason: {
      type: String,
      default: null,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("KYC", kycSchema);