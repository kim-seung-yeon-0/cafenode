const asyncHandler = require("express-async-handler");
const User = require("../models/userModel");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const crypto = require("node:crypto");

const cookieOptions = { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/" };
const publicUser = (user) => ({ id: user.id, username: user.username, profileImage: user.profileImage || null });
const issueSession = (res, user) => {
  const token = jwt.sign({ id: user.id, username: user.username }, process.env.JWT_SECRET, { expiresIn: "7d" });
  res.cookie("token", token, { ...cookieOptions, maxAge: 7 * 24 * 60 * 60 * 1000 });
};

const registerUser = asyncHandler(async (req, res) => {
  const username = String(req.body.username || "").trim();
  const password = String(req.body.password || "");
  if (username.length < 2 || username.length > 30 || password.length < 8) {
    return res.status(400).json({ message: "닉네임은 2~30자, 비밀번호는 8자 이상이어야 합니다." });
  }
  if (password !== req.body.password2) return res.status(400).json({ message: "비밀번호가 일치하지 않습니다." });
  if (User.findByUsername(username)) return res.status(409).json({ message: "이미 사용 중인 닉네임입니다." });
  const user = User.createLocal({ username, password: await bcrypt.hash(password, 12) });
  issueSession(res, user);
  return res.status(201).json({ user: publicUser(user) });
});

const loginUser = asyncHandler(async (req, res) => {
  const user = User.findByUsername(String(req.body.username || "").trim());
  if (!user || !user.password || !(await bcrypt.compare(String(req.body.password || ""), user.password))) {
    return res.status(401).json({ message: "아이디 또는 비밀번호를 확인해 주세요." });
  }
  issueSession(res, user);
  return res.json({ user: publicUser(user) });
});

const kakaoStart = (req, res) => {
  if (!process.env.KAKAO_REST_API_KEY || !process.env.KAKAO_REDIRECT_URI) {
    return res.status(503).json({ message: "카카오 로그인을 사용하려면 KAKAO_REST_API_KEY와 KAKAO_REDIRECT_URI를 설정해 주세요." });
  }
  const state = crypto.randomBytes(24).toString("hex");
  res.cookie("kakao_state", state, { ...cookieOptions, maxAge: 10 * 60 * 1000 });
  const query = new URLSearchParams({ client_id: process.env.KAKAO_REST_API_KEY, redirect_uri: process.env.KAKAO_REDIRECT_URI, response_type: "code", state });
  return res.redirect(`https://kauth.kakao.com/oauth/authorize?${query}`);
};

const kakaoCallback = asyncHandler(async (req, res) => {
  const { code, state, error } = req.query;
  const expectedState = req.cookies.kakao_state;
  res.clearCookie("kakao_state", cookieOptions);
  if (error || !code || !expectedState || state !== expectedState) return res.redirect("/?authError=kakao");
  const tokenResponse = await fetch("https://kauth.kakao.com/oauth/token", {
    method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded;charset=utf-8" },
    body: new URLSearchParams({ grant_type: "authorization_code", client_id: process.env.KAKAO_REST_API_KEY, redirect_uri: process.env.KAKAO_REDIRECT_URI, code: String(code), ...(process.env.KAKAO_CLIENT_SECRET ? { client_secret: process.env.KAKAO_CLIENT_SECRET } : {}) }),
  });
  if (!tokenResponse.ok) return res.redirect("/?authError=kakao");
  const tokenData = await tokenResponse.json();
  const profileResponse = await fetch("https://kapi.kakao.com/v2/user/me", { headers: { Authorization: `Bearer ${tokenData.access_token}` } });
  if (!profileResponse.ok) return res.redirect("/?authError=kakao");
  const profile = await profileResponse.json();
  const kakaoId = String(profile.id);
  const nickname = String(profile.kakao_account?.profile?.nickname || `카카오사용자${kakaoId.slice(-6)}`).slice(0, 30);
  const user = User.findByKakaoId(kakaoId) || User.createKakao({ kakaoId, username: `${nickname.slice(0, 18)} · ${kakaoId}`, profileImage: profile.kakao_account?.profile?.profile_image_url });
  issueSession(res, user);
  return res.redirect("/");
});

const me = (req, res) => {
  if (!req.cookies.token) return res.json({ user: null });
  try {
    const decoded = jwt.verify(req.cookies.token, process.env.JWT_SECRET);
    const user = User.findById(decoded.id);
    if (!user) throw new Error("User no longer exists");
    return res.json({ user: publicUser(user) });
  } catch {
    res.clearCookie("token", cookieOptions);
    return res.json({ user: null });
  }
};

const logout = (req, res) => { res.clearCookie("token", cookieOptions); return res.json({ ok: true }); };
module.exports = { registerUser, loginUser, kakaoStart, kakaoCallback, me, logout };
