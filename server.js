require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB Connected"))
  .catch(err => console.log(err));

app.use("/api/auth", require("./routes/auth"));
app.use("/api/jobs", require("./routes/Job"));
app.use("/api/stats", require("./routes/stats"));
app.use("/uploads", express.static("uploads"));


app.listen(5000, "0.0.0.0", () => {
  console.log("Server running on 5000");
});
