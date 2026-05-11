const mongoose = require("mongoose");

const quickActionSchema =
  new mongoose.Schema(
    {
      title: {
        type: String,
        required: true,
      },

      icon: {
        type: String,
        required: true,
      },

      route: {
        type: String,
        default: "",
      },

      isActive: {
        type: Boolean,
        default: true,
      },

      order: {
        type: Number,
        default: 0,
      },
    },
    { timestamps: true }
  );

module.exports = mongoose.model("QuickAction", quickActionSchema, "quickactions");