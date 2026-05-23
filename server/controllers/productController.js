const Product = require("../models/Product");
const StockHistory = require("../models/StockHistory");

// Add product - Admin only
const addProduct = async (req, res) => {
  try {
    const { name, price, quantity, gst } = req.body;

    const productCount = await Product.countDocuments();
    const productId = `PROD${String(productCount + 1).padStart(3, "0")}`;

    const product = new Product({
      productId,
      name,
      price,
      quantity,
      gst,
      createdBy: req.user._id,
    });

    await product.save();

    await StockHistory.create({
      productId: product.productId,
      productName: product.name,
      action: "Product Added",
      quantityChanged: quantity,
      previousStock: 0,
      newStock: quantity,
      doneBy: req.user._id,
    });

    res.status(201).json({
      message: "Product added successfully",
      product,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      message: "Server Error",
    });
  }
};

// View all products
const getProducts = async (req, res) => {
  try {
    const products = await Product.find().sort({
      quantity: 1,
      createdAt: -1,
    });

    res.status(200).json(products);
  } catch (error) {
    res.status(500).json({
      message: "Server Error",
    });
  }
};

// Update product - Admin only
const updateProduct = async (req, res) => {
  try {
    const { name, price, quantity, gst } = req.body;

    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        message: "Product not found",
      });
    }

    const previousStock = product.quantity;

    product.name = name || product.name;
    product.price = price ?? product.price;
    product.quantity = quantity ?? product.quantity;
    product.gst = gst ?? product.gst;
    product.updatedBy = req.user._id;

    await product.save();

    await StockHistory.create({
      productId: product.productId,
      productName: product.name,
      action: "Product Updated",
      quantityChanged: product.quantity - previousStock,
      previousStock,
      newStock: product.quantity,
      doneBy: req.user._id,
    });

    res.status(200).json({
      message: "Product updated successfully",
      product,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      message: "Server Error",
    });
  }
};

// Delete product - Admin only
const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        message: "Product not found",
      });
    }

    await StockHistory.create({
      productId: product.productId,
      productName: product.name,
      action: "Product Deleted",
      quantityChanged: -product.quantity,
      previousStock: product.quantity,
      newStock: 0,
      doneBy: req.user._id,
    });

    await product.deleteOne();

    res.status(200).json({
      message: "Product deleted successfully",
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      message: "Server Error",
    });
  }
};
const getLowStockProducts = async (req, res) => {
  try {
    const products = await Product.find({
      quantity: { $lt: 5 },
    }).sort({ quantity: 1 });

    res.status(200).json(products);
  } catch (error) {
    res.status(500).json({
      message: "Server Error",
    });
  }
};

module.exports = {
  addProduct,
  getProducts,
  updateProduct,
  deleteProduct,
  getLowStockProducts,
};