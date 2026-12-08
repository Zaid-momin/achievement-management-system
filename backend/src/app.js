const express = require("express");
const cors = require("cors");
const routes = require("./routes");
const { UPLOAD_DIR } = require("./config/storage");

const app = express();
app.use(cors({ origin: process.env.FRONTEND_URL || "http://localhost:3000" }));
app.use(express.json());
app.use("/uploads", express.static(UPLOAD_DIR));
app.use("/api", routes);

// One place that turns errors into JSON responses.
app.use((error, req, res, next) => {
  if (error.code === 11000) {
    return res.status(409).json({ message: "Email already registered" });
  }
  const badInput = ["ValidationError", "CastError", "MulterError"].includes(error.name);
  const status = badInput ? 400 : error.status || 500;
  if (status === 500) console.error(error);
  res.status(status).json({ message: status === 500 ? "Server error" : error.message });
});

module.exports = app;
