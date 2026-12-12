const mongoose = require("mongoose");

const farmSchema = new mongoose.Schema(
  {
    farmer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },

    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100
    },

    location: {
      type: {
        type: String,
        enum: ["point"],
        default: "Point"
      },
      coordinates: {
        type: [Number],  // [longitude, latitude]
        validate: [
          (coord) => coord && coord.length === 2,
          "Coordinates must be [longitude, latitude]"
        ]
      },
      district: {
        type: String,
        trim: true,
        maxlength: 50
      }
    },

    landSizeAcres: {
      type: Number,
      min: 0,
      default: 0
    },

    soilType: {
      type: String,
      enum: ["loamy", "clay", "sandy", "black", "alluvial", "other"],
      default: "other"
    },

    waterSource: {
      type: String,
      enum: ["well", "canal", "river", "borewell", "rainfed", "other"],
      default: "rainfed"
    },

    crops: [
      {
        cropName: { type: String, required: true },
        sowingDate: Date,
        expectedHarvest: Date,
        status: {
          type: String,
          enum: ["planned", "growing", "ready", "harvested", "cancelled"],
          default: "planned"
        }
      }
    ],

    totalAreaUnderCrop: {
      type: Number,
      min: 0,
      default: 0
    }
  },
  {
    timestamps: true
  }
);

// Index for geospatial queries (2dsphere)
farmSchema.index({ location: "2dsphere" });

module.exports = mongoose.model("Farm", farmSchema);