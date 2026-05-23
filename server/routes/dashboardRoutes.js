const express = require("express");

const {
  getDashboardSummary,
  getRevenueOverview,
} = require("../controllers/dashboardController");

const {
  protect,
  adminOnly,
} = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/summary", protect, getDashboardSummary);

router.get(
  "/revenue-overview",
  protect,
  adminOnly,
  getRevenueOverview
);

module.exports = router;