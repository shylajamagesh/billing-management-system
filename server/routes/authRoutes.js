const express = require("express");

const {
  registerEmployee,
  loginUser,
} = require("../controllers/authController");

const router = express.Router();

router.post("/register", registerEmployee);
router.post("/login", loginUser);

module.exports = router;