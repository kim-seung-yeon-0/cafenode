const asyncHandler = require("express-async-handler");
const jwt = require("jsonwebtoken");
const Post = require("../models/postModel");

const listPosts = asyncHandler((req, res) => {
  const tag = typeof req.query.tag === "string" ? req.query.tag.trim().slice(0, 50) : "";
  let userId = null;
  try { if (req.cookies?.token) userId = jwt.verify(req.cookies.token, process.env.JWT_SECRET).id; } catch { /* Feed remains public when the session expires. */ }
  return res.json({ posts: Post.findAll({ userId, tag }) });
});

const createPost = asyncHandler((req, res) => {
  const fields = Object.fromEntries(["storeName", "imageUrl", "caption", "tags"].map((key) => [key, String(req.body[key] || "").trim()]));
  if (Object.values(fields).some((value) => !value)) return res.status(400).json({ message: "가게 이름, 사진 주소, 소개와 해시태그를 모두 입력해 주세요." });
  if (fields.storeName.length > 80 || fields.caption.length > 1000 || fields.tags.length > 200) return res.status(400).json({ message: "입력 글자 수를 확인해 주세요." });
  try { new URL(fields.imageUrl); } catch { return res.status(400).json({ message: "올바른 사진 URL을 입력해 주세요." }); }
  if (!/^https?:/.test(fields.imageUrl)) return res.status(400).json({ message: "사진 주소는 http 또는 https로 시작해야 합니다." });
  const result = Post.create({ ...fields, userId: req.user.id });
  return res.status(201).json({ id: Number(result.lastInsertRowid) });
});

const toggleLike = asyncHandler((req, res) => {
  const postId = Number(req.params.id);
  if (!Number.isSafeInteger(postId) || postId < 1) return res.status(400).json({ message: "게시물을 찾을 수 없습니다." });
  return res.json({ liked: Post.toggleLike({ postId, userId: req.user.id }) });
});

const addComment = asyncHandler((req, res) => {
  const postId = Number(req.params.id);
  const content = String(req.body.content || "").trim();
  if (!Number.isSafeInteger(postId) || postId < 1 || !content || content.length > 500) return res.status(400).json({ message: "댓글을 1~500자 입력해 주세요." });
  Post.addComment({ postId, userId: req.user.id, content });
  return res.status(201).json({ ok: true });
});

module.exports = { listPosts, createPost, toggleLike, addComment };
