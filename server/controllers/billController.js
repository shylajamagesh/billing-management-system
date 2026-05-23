const Bill = require("../models/Bill");
const Product = require("../models/Product");
const StockHistory = require("../models/StockHistory");

// Generate Bill ID like BILL001
const generateBillId = async () => {
  const billCount = await Bill.countDocuments();
  return `BILL${String(billCount + 1).padStart(3, "0")}`;
};

// Create bill
const createBill = async (req, res) => {
  try {
    const { phone, items } = req.body;

    if (!phone || !items || items.length === 0) {
      return res.status(400).json({
        message: "Phone number and items are required",
      });
    }

    let billItems = [];
    let subTotal = 0;
    let totalGst = 0;
    let grandTotal = 0;

    for (const item of items) {
      const product = await Product.findById(item.product);

      if (!product) {
        return res.status(404).json({
          message: "Product not found",
        });
      }

      if (product.quantity < item.quantity) {
        return res.status(400).json({
          message: `${product.name} has only ${product.quantity} stock`,
        });
      }

      const amount = product.price * item.quantity;
      const gstAmount = (amount * product.gst) / 100;
      const total = amount + gstAmount;

      billItems.push({
        product: product._id,
        productId: product.productId,
        productName: product.name,
        quantity: item.quantity,
        price: product.price,
        amount,
        gst: product.gst,
        gstAmount,
        total,
      });

      const previousStock = product.quantity;
      product.quantity = product.quantity - item.quantity;
      await product.save();

      await StockHistory.create({
        productId: product.productId,
        productName: product.name,
        action: "Product Sold",
        quantityChanged: -item.quantity,
        previousStock,
        newStock: product.quantity,
        doneBy: req.user._id,
      });

      subTotal += amount;
      totalGst += gstAmount;
      grandTotal += total;
    }

    const billId = await generateBillId();

    const bill = new Bill({
      billId,
      phone,
      items: billItems,
      subTotal,
      totalGst,
      grandTotal,
      billedBy: req.user._id,
      status: "Purchased",
    });

    await bill.save();

    res.status(201).json({
      message: "Bill created successfully",
      bill,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      message: "Server Error",
    });
  }
};
// View bills
const getBills = async (req, res) => {
  try {
    const bills = await Bill.find()
      .populate("billedBy", "name employeeId role")
      .populate("cancelledBy", "name employeeId role")
      .sort({ createdAt: -1 });

    res.status(200).json(bills);
  } catch (error) {
    res.status(500).json({
      message: "Server Error",
    });
  }
};

// Cancel bill
const cancelBill = async (req, res) => {
  try {
    const bill = await Bill.findById(req.params.id);

    if (!bill) {
      return res.status(404).json({
        message: "Bill not found",
      });
    }
    if (
        req.user.role !== "admin" &&
        bill.billedBy.toString() !== req.user._id.toString()
    ) {
    return res.status(403).json({
        message: "You can cancel only your own bills",
    });
    }
    if (bill.status === "Cancelled") {
      return res.status(400).json({
        message: "Bill already cancelled",
      });
    }

    for (const item of bill.items) {
      const product = await Product.findById(item.product);

      if (product) {
        const previousStock = product.quantity;

        product.quantity += item.quantity;
        await product.save();

        await StockHistory.create({
          productId: product.productId,
          productName: product.name,
          action: "Stock Restored",
          quantityChanged: item.quantity,
          previousStock,
          newStock: product.quantity,
          doneBy: req.user._id,
        });
      }
    }

    bill.status = "Cancelled";
    bill.cancelledBy = req.user._id;
    bill.cancelledAt = new Date();

    await bill.save();

    res.status(200).json({
      message: "Bill cancelled successfully and stock restored",
      bill,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      message: "Server Error",
    });
  }
};

module.exports = {
  createBill,
  getBills,
  cancelBill,
};