const mongoose = require("mongoose");

const folderschema = mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Folder", folderschema);



/* const mongoose = require("mongoose");

const fileschema = mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    folderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Folder",
      required: true,
    },
  },
  { timestamps: true },
);

module.exports = mongoose.model("File", fileschema);
 */
