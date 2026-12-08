const Achievement = require("../models/Achievement");
const { saveCertificate } = require("../config/storage");

exports.create = async (req, res) => {
  const { title, category } = req.body || {};
  const achievement = new Achievement({ student: req.user.id, title, category });
  await achievement.validate(); // check the fields before saving any file
  if (req.file) achievement.certificateUrl = await saveCertificate(req.file);
  await achievement.save();
  res.status(201).json(achievement);
};

// Students see their own records; admins see everyone's.
exports.list = async (req, res) => {
  const { search, status, category } = req.query;
  const filter = req.user.role === "admin" ? {} : { student: req.user.id };
  if (typeof status === "string" && status) filter.status = status;
  if (typeof category === "string" && category) filter.category = category;
  if (typeof search === "string" && search) {
    const safe = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    filter.title = { $regex: safe, $options: "i" };
  }
  const items = await Achievement.find(filter)
    .populate("student", "name email")
    .sort({ createdAt: -1 });
  res.json(items);
};

exports.review = async (req, res) => {
  const { status } = req.body || {};
  if (!["approved", "rejected"].includes(status)) {
    return res.status(400).json({ message: "Status must be approved or rejected" });
  }
  const item = await Achievement.findByIdAndUpdate(req.params.id, { status }, { new: true });
  if (!item) return res.status(404).json({ message: "Not found" });
  res.json(item);
};
