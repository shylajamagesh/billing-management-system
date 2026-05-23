const User = require("../models/User");

// Get pending employees
const getPendingEmployees = async (req, res) => {
  try {
    const employees = await User.find({
      role: "employee",
      status: "pending",
    }).select("-password");

    res.status(200).json(employees);
  } catch (error) {
    res.status(500).json({
      message: "Server Error",
    });
  }
};

// Approve employee
const approveEmployee = async (req, res) => {
  try {
    const employee = await User.findById(req.params.id);

    if (!employee) {
      return res.status(404).json({
        message: "Employee not found",
      });
    }

    employee.status = "approved";
    await employee.save();

    res.status(200).json({
      message: "Employee approved successfully",
    });
  } catch (error) {
    res.status(500).json({
      message: "Server Error",
    });
  }
};

// Reject employee
const rejectEmployee = async (req, res) => {
  try {
    const employee = await User.findById(req.params.id);

    if (!employee) {
      return res.status(404).json({
        message: "Employee not found",
      });
    }

    employee.status = "rejected";
    await employee.save();

    res.status(200).json({
      message: "Employee rejected successfully",
    });
  } catch (error) {
    res.status(500).json({
      message: "Server Error",
    });
  }
};

module.exports = {
  getPendingEmployees,
  approveEmployee,
  rejectEmployee,
};