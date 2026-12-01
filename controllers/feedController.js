const asyncHandler = require("express-async-handler");
const jwt = require("jsonwebtoken");
const Post = require("../models/postModel");
const { removeUploadedImage } = require("../middlewares/uploadImage");
const REGIONS = ["서울 종로구", "서울 중구", "서울 마포구", "서울 성동구"];

const listPosts = asyncHandler((req, res) => {
  const tag = typeof req.query.tag === "string" ? req.query.tag.trim().slice(0, 50) : "";
  const region = typeof req.query.region === "string" && REGIONS.includes(req.query.region) ? req.query.region : "";
  let userId = null;
  try { if (req.cookies?.token) userId = jwt.verify(req.cookies.token, process.env.JWT_SECRET).id; } catch { /* Public feed remains available when a session expires. */ }
  return res.json({ posts: Post.findAll({ userId, tag, region }), regions: REGIONS });
});

function getFields(body = {}) {
  return Object.fromEntries(["storeName", "region", "caption", "tags"].map((key) => [key, String(body[key] || "").trim()]));
}

function validateFields(fields) {
  if (Object.values(fields).some((value) => !value)) return "가게명, 지역, 소개와 해시태그를 모두 입력해 주세요.";
  if (!REGIONS.includes(fields.region)) return "목록에 있는 지역을 선택해 주세요.";
  if (fields.storeName.length > 80 || fields.caption.length > 1000 || fields.tags.length > 200) return "입력 글자 수를 확인해 주세요.";
  return null;
}

const createPost = asyncHandler(async (req, res) => {
  const fields = getFields(req.body);
  const error = validateFields(fields);
  if (!req.file || error) {
    if (req.file) removeUploadedImage(`/uploads/${req.file.filename}`);
    return res.status(400).json({ message: error || "가게 사진을 업로드해 주세요." });
  }
  const result = Post.create({ ...fields, imageUrl: `/uploads/${req.file.filename}`, userId: req.user.id });
  return res.status(201).json({ id: Number(result.lastInsertRowid) });
});

const updatePost = asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isSafeInteger(id) || id < 1) return res.status(400).json({ message: "게시물 번호가 올바르지 않습니다." });
  const fields = getFields(req.body);
  const error = validateFields(fields);
  if (error) {
    if (req.file) removeUploadedImage(`/uploads/${req.file.filename}`);
    return res.status(400).json({ message: error });
  }
  const result = Post.update({ ...fields, id, userId: req.user.id, imageUrl: req.file ? `/uploads/${req.file.filename}` : null });
  if (result.status === "not_found") {
    if (req.file) removeUploadedImage(`/uploads/${req.file.filename}`);
    return res.status(404).json({ message: "게시물을 찾을 수 없습니다." });
  }
  if (result.status === "forbidden") {
    if (req.file) removeUploadedImage(`/uploads/${req.file.filename}`);
    return res.status(403).json({ message: "작성자만 게시물을 수정할 수 있습니다." });
  }
  if (req.file && result.previousImageUrl !== `/uploads/${req.file.filename}`) removeUploadedImage(result.previousImageUrl);
  return res.json({ ok: true });
});

const deletePost = asyncHandler((req, res) => {
  const id = Number(req.params.id);
  if (!Number.isSafeInteger(id) || id < 1) return res.status(400).json({ message: "게시물 번호가 올바르지 않습니다." });
  const result = Post.deleteById({ id, userId: req.user.id });
  if (result.status === "not_found") return res.status(404).json({ message: "게시물을 찾을 수 없습니다." });
  if (result.status === "forbidden") return res.status(403).json({ message: "작성자만 게시물을 삭제할 수 있습니다." });
  removeUploadedImage(result.imageUrl);
  return res.json({ ok: true });
});

const toggleLike = asyncHandler((req, res) => {
  const postId = Number(req.params.id);
  if (!Number.isSafeInteger(postId) || postId < 1) return res.status(400).json({ message: "게시물 번호가 올바르지 않습니다." });
  if (!Post.findById(postId)) return res.status(404).json({ message: "게시물을 찾을 수 없습니다." });
  return res.json({ liked: Post.toggleLike({ postId, userId: req.user.id }) });
});

const addComment = asyncHandler((req, res) => {
  const postId = Number(req.params.id);
  const content = String(req.body.content || "").trim();
  if (!Number.isSafeInteger(postId) || postId < 1 || !content || content.length > 500) return res.status(400).json({ message: "댓글을 1~500자 입력해 주세요." });
  if (!Post.findById(postId)) return res.status(404).json({ message: "게시물을 찾을 수 없습니다." });
  Post.addComment({ postId, userId: req.user.id, content });
  return res.status(201).json({ ok: true });
});

module.exports = { listPosts, createPost, updatePost, deletePost, toggleLike, addComment };
