const router = require("express").Router();
const auth = require("../controllers/authController");
const achievements = require("../controllers/achievementController");
const { requireLogin, requireRole } = require("../middleware/auth");
const { upload } = require("../config/storage");

router.post("/auth/register", auth.register);
router.post("/auth/login", auth.login);

router.get("/achievements", requireLogin, achievements.list);
router.post("/achievements", requireLogin, requireRole("student"),
  upload.single("certificate"), achievements.create);
router.patch("/achievements/:id", requireLogin, requireRole("admin"), achievements.review);

module.exports = router;
