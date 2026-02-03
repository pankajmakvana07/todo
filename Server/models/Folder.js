const mongoose = require("mongoose");

// Item Schema (unified for folders and files)
const itemSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    type: {
      type: String,
      enum: ["folder", "file"],
      required: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    parentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Item",
      default: null, // null means it's a root level item
    },
    // Only for files - stores file extension
    extension: {
      type: String,
      default: null,
    },
  },
  { timestamps: true }
);

// Index for better query performance
itemSchema.index({ userId: 1, parentId: 1 });
itemSchema.index({ userId: 1, type: 1 });

module.exports = mongoose.model("Item", itemSchema);
