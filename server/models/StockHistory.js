const mongoose = require("mongoose");

const stockHistorySchema = new mongoose.Schema(
  {
    productId: {
      type: String,
      required: true,
    },

    productName: {
      type: String,
      required: true,
    },

    action: {
      type: String,
      enum: [
        "Product Added",
        "Product Updated",
        "Product Deleted",
        "Product Sold",
        "Stock Restored",
      ],
      required: true,
    },

    quantityChanged: {
      type: Number,
      required: true,
    },

    previousStock: {
      type: Number,
      required: true,
    },

    newStock: {
      type: Number,
      required: true,
    },

    doneBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("StockHistory", stockHistorySchema);