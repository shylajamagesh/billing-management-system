const Bill = require("../models/Bill");
const Product = require("../models/Product");

const getDashboardSummary = async (req, res) => {
  try {
    const totalBills = await Bill.countDocuments();

    const purchasedBills = await Bill.countDocuments({
      status: "Purchased",
    });

    const cancelledBills = await Bill.countDocuments({
      status: "Cancelled",
    });

    const purchasedBillData = await Bill.find({
      status: "Purchased",
    });

    const totalRevenue = purchasedBillData.reduce(
      (sum, bill) => sum + bill.grandTotal,
      0
    );

    const lowStockProducts = await Product.countDocuments({
      quantity: { $lt: 5 },
    });

    res.status(200).json({
      totalBills,
      purchasedBills,
      cancelledBills,
      totalRevenue,
      lowStockProducts,
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      message: "Server Error",
    });
  }
};
const getRevenueOverview = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    const filter = {
      status: "Purchased",
    };

    if (startDate && endDate) {
      filter.createdAt = {
        $gte: new Date(startDate),
        $lte: new Date(endDate),
      };
    }

    const bills = await Bill.find(filter)
      .populate("billedBy", "name employeeId role")
      .sort({ createdAt: -1 });

    const totalRevenue = bills.reduce(
      (sum, bill) => sum + bill.grandTotal,
      0
    );

    res.status(200).json({
      totalRevenue,
      bills,
    });
  } catch (error) {
    res.status(500).json({
      message: "Server Error",
    });
  }
};

module.exports = {
  getDashboardSummary,
  getRevenueOverview,
};