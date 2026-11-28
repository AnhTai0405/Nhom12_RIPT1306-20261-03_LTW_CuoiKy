const mongoose = require("mongoose");

const contactSchema = new mongoose.Schema(
  {
    roomId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Room",
      required: true,
    },

    ownerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    type: {
      type: String,
      enum: ["contact", "rental"],
      default: "contact",
    },

    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 100,
    },

    phone: {
      type: String,
      required: true,
      trim: true,
      match: /^(\+84|0)\d{9}$/,
    },

    message: {
      type: String,
      required: true,
      trim: true,
      minlength: 10,
      maxlength: 1000,
    },

    status: {
      type: String,
      enum: ["new", "contacted", "closed"],
      default: "new",
    },
  },
  {
    timestamps: true,
  }
);

contactSchema.index({
  ownerId: 1,
  status: 1,
  createdAt: -1,
});

contactSchema.index(
  { tenantId: 1, roomId: 1 },
  {
    unique: true,
    partialFilterExpression: {
      type: "rental",
      status: { $in: ["new", "contacted"] },
    },
  }
);

module.exports = mongoose.model("Contact", contactSchema);