const bcrypt = require("bcryptjs");
const User = require("../models/User");

// Admins cannot sign up through the website; they come from server settings.
module.exports = async function createAdmin() {
  const { ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
  if (!ADMIN_EMAIL || !ADMIN_PASSWORD) return;
  if (await User.exists({ email: ADMIN_EMAIL.toLowerCase() })) return;
  await User.create({
    name: "Admin",
    email: ADMIN_EMAIL,
    passwordHash: await bcrypt.hash(ADMIN_PASSWORD, 10),
    role: "admin",
  });
};
