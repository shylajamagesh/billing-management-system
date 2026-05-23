const mongoose = require("mongoose");

const billItemSchema = new mongoose.Schema({
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Product",
    required: true,
  },

  productId: {
    type: String,
    required: true,
  },

  productName: {
    type: String,
    required: true,
  },

  quantity: {
    type: Number,
    required: true,
  },

  price: {
    type: Number,
    required: true,
  },

  amount: {
    type: Number,
    required: true,
  },

  gst: {
    type: Number,
    required: true,
  },

  gstAmount: {
    type: Number,
    required: true,
  },

  total: {
    type: Number,
    required: true,
  },
});

const billSchema = new mongoose.Schema(
  {
    billId: {
      type: String,
      required: true,
      unique: true,
    },

    phone: {
      type: String,
      required: true,
    },

    items: [billItemSchema],

    subTotal: {
      type: Number,
      required: true,
    },

    totalGst: {
      type: Number,
      required: true,
    },

    grandTotal: {
      type: Number,
      required: true,
    },

    status: {
      type: String,
      enum: ["Purchased", "Cancelled"],
      default: "Purchased",
    },

    billedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    cancelledBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },

    cancelledAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Bill", billSchema);