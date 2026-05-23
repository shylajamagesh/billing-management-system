const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// Generate employee ID like EMP001, EMP002
const generateEmployeeId = async () => {
  const employeeCount = await User.countDocuments({
    role: "employee",
  });

  return `EMP${String(employeeCount + 1).padStart(3, "0")}`;
};

// Employee Register
const registerEmployee = async (req, res) => {
  try {
    const { name, email, password, phone } = req.body;

    if (!name || !email || !password || !phone) {
      return res.status(400).json({
        message: "All fields are required",
      });
    }

    const nameRegex = /^[A-Za-z ]{3,50}$/;
    if (!nameRegex.test(name)) {
      return res.status(400).json({
        message: "Name must contain only letters and be at least 3 characters",
      });
    }

    const emailRegex =
      /^[a-zA-Z0-9._%+-]+@(gmail\.com|yahoo\.com|outlook\.com)$/;

    if (!emailRegex.test(email)) {
      return res.status(400).json({
        message: "Email must be a valid Gmail, Yahoo, or Outlook address",
      });
    }

    const phoneRegex = /^[6-9][0-9]{9}$/;
    if (!phoneRegex.test(phone)) {
      return res.status(400).json({
        message: "Phone number must be 10 digits and start with 6, 7, 8, or 9",
      });
    }

    const passwordRegex =
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;

    if (!passwordRegex.test(password)) {
      return res.status(400).json({
        message:
          "Password must have at least 8 characters, uppercase, lowercase, number, and special character",
      });
    }

    const existingUser = await User.findOne({
      $or: [{ email }, { phone }],
    });

    if (existingUser) {
      return res.status(400).json({
        message: "Email or phone number already exists",
      });
    }

    const employeeId = await generateEmployeeId();

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = new User({
      name,
      employeeId,
      email,
      password: hashedPassword,
      phone,
      role: "employee",
      status: "pending",
    });

    await newUser.save();

    res.status(201).json({
      message: `Employee registered successfully. Your Employee ID is ${employeeId}. Waiting for admin approval.`,
      employeeId,
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      message: "Server Error",
    });
  }
};

// Login User
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({
      email,
    });

    if (!user) {
      return res.status(400).json({
        message: "Invalid email or password",
      });
    }

    const isPasswordMatch = await bcrypt.compare(
      password,
      user.password
    );

    if (!isPasswordMatch) {
      return res.status(400).json({
        message: "Invalid email or password",
      });
    }

    if (user.role === "employee" && user.status !== "approved") {
      return res.status(403).json({
        message: "Your account is waiting for admin approval",
      });
    }

    const token = jwt.sign(
      {
        id: user._id,
        role: user.role,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "1d",
      }
    );

    res.status(200).json({
      message: "Login successful",
      token,
      user: {
        id: user._id,
        name: user.name,
        employeeId: user.employeeId,
        email: user.email,
        role: user.role,
        status: user.status,
      },
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      message: "Server Error",
    });
  }
};

module.exports = {
  registerEmployee,
  loginUser,
};