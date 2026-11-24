const mongoose = require("mongoose");

const meterReadingSchema = new mongoose.Schema(
  {
    roomId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Room",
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

    electricityOld: {
      type: Number,
      required: true,
      min: 0,
    },

    electricityNew: {
      type: Number,
      required: true,
      min: 0,
    },

    waterOld: {
      type: Number,
      required: true,
      min: 0,
    },

    waterNew: {
      type: Number,
      required: true,
      min: 0,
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

meterReadingSchema.index(
  { roomId: 1, month: 1, year: 1 },
  { unique: true }
);

module.exports = mongoose.model(
  "MeterReading",
  meterReadingSchema
);