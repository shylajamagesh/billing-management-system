const express = require("express");
const StockHistory = require("../models/StockHistory");

const { protect, adminOnly } = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/history", protect, adminOnly, async (req, res) => {
  try {
    const history = await StockHistory.find()
      .populate("doneBy", "name employeeId role")
      .sort({ createdAt: -1 });

    res.status(200).json(history);
  } catch (error) {
    res.status(500).json({
      message: "Server Error",
    });
  }
});

module.exports = router;