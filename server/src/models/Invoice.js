const mongoose = require("mongoose");

const invoiceSchema = new mongoose.Schema(
  {
    contractId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Contract",
      required: true,
    },

    roomId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Room",
      required: true,
    },

    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    month: {
      type: Number,
      required: true,
      min: 1,
      max: 12,
    },

    year: {
      type: Number,
      required: true,
    },

    roomFee: {
      type: Number,
      required: true,
      min: 0,
    },

    electricityFee: {
      type: Number,
      default: 0,
      min: 0,
    },

    waterFee: {
      type: Number,
      default: 0,
      min: 0,
    },

    otherFee: {
      type: Number,
      default: 0,
      min: 0,
    },

    totalAmount: {
      type: Number,
      required: true,
      min: 0,
    },

    dueDate: {
      type: Date,
      required: true,
    },

    paidAt: {
      type: Date,
      default: null,
    },

    status: {
      type: String,
      enum: ["unpaid", "paid", "overdue"],
      default: "unpaid",
    },

    note: {
      type: String,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

invoiceSchema.index(
  { contractId: 1, month: 1, year: 1 },
  { unique: true }
);

module.exports = mongoose.model("Invoice", invoiceSchema);