const express = require("express");

const {
  getPendingEmployees,
  approveEmployee,
  rejectEmployee,
} = require("../controllers/adminController");

const {
  protect,
  adminOnly,
} = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/pending-employees", protect, adminOnly, getPendingEmployees);
router.put("/approve-employee/:id", protect, adminOnly, approveEmployee);
router.put("/reject-employee/:id", protect, adminOnly, rejectEmployee);

module.exports = router;