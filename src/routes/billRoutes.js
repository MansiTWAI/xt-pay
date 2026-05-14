const express = require("express");

const router = express.Router();

const {
  getCategories,
  getOperators,
  fetchBill,
  payBill,
  getHistory,
} = require(
  "../controllers/billController"
);

const {
  protect,
} = require(
  "../middleware/authMiddleware"
);

// ============================================
// BILL CATEGORIES
// ============================================

router.get(
  "/categories",
  protect,
  getCategories
);

// ============================================
// BILL OPERATORS
// ============================================

router.get(
  "/operators/:category",
  protect,
  getOperators
);

// ============================================
// FETCH BILL DETAILS
// ============================================

router.post(
  "/fetch",
  protect,
  fetchBill
);

// ============================================
// PAY BILL
// ============================================

router.post(
  "/pay",
  protect,
  payBill
);

// ============================================
// BILL HISTORY
// ============================================

router.get(
  "/history",
  protect,
  getHistory
);

module.exports = router;