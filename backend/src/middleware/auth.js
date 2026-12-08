const jwt = require("jsonwebtoken");

// Authentication: is the token valid?
function requireLogin(req, res, next) {
  const token = (req.headers.authorization || "").replace("Bearer ", "");
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ message: "Please log in" });
  }
}

// Authorization: is this role allowed?
const requireRole = (role) => (req, res, next) =>
  req.user.role === role ? next() : res.status(403).json({ message: "Not allowed" });

module.exports = { requireLogin, requireRole };
