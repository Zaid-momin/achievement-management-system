const crypto = require("crypto");
const fs = require("fs/promises");
const path = require("path");
const multer = require("multer");

const UPLOAD_DIR = path.join(__dirname, "..", "..", "uploads");
const TYPES = { "application/pdf": ".pdf", "image/png": ".png", "image/jpeg": ".jpg" };

// Keeps the file in memory, limited to 2 MB and three file types.
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter: (req, file, done) => {
    if (TYPES[file.mimetype]) return done(null, true);
    done(Object.assign(new Error("Only PDF, PNG or JPG files"), { status: 400 }));
  },
});

// Saves to Cloudinary if configured, otherwise to the local uploads folder.
async function saveCertificate(file) {
  if (process.env.CLOUDINARY_URL) {
    const cloudinary = require("cloudinary").v2;
    return new Promise((resolve, reject) => {
      cloudinary.uploader
        .upload_stream({ folder: "certificates", resource_type: "auto" }, (error, result) =>
          error ? reject(error) : resolve(result.secure_url))
        .end(file.buffer);
    });
  }
  const name = crypto.randomUUID() + TYPES[file.mimetype];
  await fs.mkdir(UPLOAD_DIR, { recursive: true });
  await fs.writeFile(path.join(UPLOAD_DIR, name), file.buffer);
  return `/uploads/${name}`;
}

module.exports = { upload, saveCertificate, UPLOAD_DIR };
