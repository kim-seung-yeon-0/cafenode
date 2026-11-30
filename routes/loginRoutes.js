const express = require("express");
const router = express.Router();
const auth = require("../controllers/loginController");

router.get("/auth/me", auth.me);
router.post("/auth/register", auth.registerUser);
router.post("/auth/login", auth.loginUser);
router.get("/auth/kakao", auth.kakaoStart);
router.get("/auth/kakao/callback", auth.kakaoCallback);
router.post("/auth/logout", auth.logout);
module.exports = router;
