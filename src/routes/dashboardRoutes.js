const express = require("express");

const router = express.Router();

const {
  getHomeDashboard,
} = require("../controllers/dashboardController");

const { protect } = require("../middleware/authMiddleware");

// HOME DASHBOARD
router.get("/home", protect, getHomeDashboard);

module.exports = router;