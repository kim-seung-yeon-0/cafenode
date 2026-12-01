const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const multer = require("multer");

const uploadDirectory = path.join(__dirname, "..", "public", "uploads");
fs.mkdirSync(uploadDirectory, { recursive: true });
const extensions = { "image/jpeg": ".jpg", "image/png": ".png", "image/webp": ".webp" };

const upload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, callback) => callback(null, uploadDirectory),
    filename: (_req, file, callback) => callback(null, `${crypto.randomUUID()}${extensions[file.mimetype] || ".img"}`),
  }),
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter: (_req, file, callback) => {
    if (!extensions[file.mimetype]) {
      const error = new Error("JPG, PNG, WEBP 이미지 파일만 업로드할 수 있습니다.");
      error.status = 400;
      return callback(error);
    }
    return callback(null, true);
  },
});

const uploadPostImage = (req, res, next) => upload.single("image")(req, res, (error) => {
  if (!error) return next();
  if (error.code === "LIMIT_FILE_SIZE") error.message = "사진은 5MB 이하로 업로드해 주세요.";
  if (error.code === "LIMIT_UNEXPECTED_FILE") { error.status = 400; error.message = "사진은 한 장만 업로드할 수 있습니다."; }
  if (!error.status) error.status = 400;
  return next(error);
});

function removeUploadedImage(imageUrl) {
  if (typeof imageUrl !== "string" || !imageUrl.startsWith("/uploads/")) return;
  const filename = path.basename(imageUrl);
  const filePath = path.join(uploadDirectory, filename);
  try { fs.unlinkSync(filePath); } catch (error) { if (error.code !== "ENOENT") throw error; }
}

module.exports = { uploadPostImage, removeUploadedImage };
