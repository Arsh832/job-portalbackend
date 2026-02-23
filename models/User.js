const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    firstName: String,
    lastName: String,
    education: String,
    photo: String,
resume: String,

    email: {
      type: String,
      unique: true,
    },
    phone: String,
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);
