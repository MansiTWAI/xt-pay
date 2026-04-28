const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    phone: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    upiId: { type: String, unique: true },
    mpin: { type: String },
    // balance = Bank Account money
    balance: { type: Number, default: 1000 }, 
    // wallet = In-app wallet money
    wallet: { type: Number, default: 0 }, 
  },
  { timestamps: true }
);

const User = mongoose.model('User', userSchema);
module.exports = User;