const express = require("express");

const {
  createBill,
  getBills,
  cancelBill,
} = require("../controllers/billController");

const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/", protect, createBill);
router.get("/", protect, getBills);
router.put("/cancel/:id", protect, cancelBill);

module.exports = router;