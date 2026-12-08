const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

function sendToken(res, user, status = 200) {
  const token = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: "2h",
  });
  res.status(status).json({ token, name: user.name, role: user.role });
}

exports.register = async (req, res) => {
  const { name, email, password } = req.body || {};
  if (typeof name !== "string" || typeof email !== "string" ||
      typeof password !== "string" || password.length < 8) {
    return res.status(400).json({ message: "Name, email and a password of 8+ characters are required" });
  }
  // The role is never read from the request, so nobody can sign up as admin.
  const user = await User.create({ name, email, passwordHash: await bcrypt.hash(password, 10) });
  sendToken(res, user, 201);
};

exports.login = async (req, res) => {
  const { email, password } = req.body || {};
  if (typeof email !== "string" || typeof password !== "string") {
    return res.status(400).json({ message: "Email and password are required" });
  }
  const user = await User.findOne({ email: email.toLowerCase().trim() });
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    return res.status(401).json({ message: "Wrong email or password" });
  }
  sendToken(res, user);
};
