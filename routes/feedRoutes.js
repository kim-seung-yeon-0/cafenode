const express = require("express");
const router = express.Router();
const checkLogin = require("../middlewares/checkLogin");
const { uploadPostImage } = require("../middlewares/uploadImage");
const { listPosts, createPost, updatePost, deletePost, toggleLike, addComment } = require("../controllers/feedController");

router.get("/posts", listPosts);
router.post("/posts", checkLogin, uploadPostImage, createPost);
router.patch("/posts/:id", checkLogin, uploadPostImage, updatePost);
router.delete("/posts/:id", checkLogin, deletePost);
router.post("/posts/:id/like", checkLogin, toggleLike);
router.post("/posts/:id/comments", checkLogin, addComment);
module.exports = router;
