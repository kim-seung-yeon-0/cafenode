const jwt = require("jsonwebtoken");
const User = require("../models/userModel");

const checkLogin = (req, res, next) => {
  const token = req.cookies?.token;
  if (!token) return res.status(401).json({ message: "로그인이 필요합니다." });
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = User.findById(decoded.id);
    if (!user) return res.status(401).json({ message: "계정을 찾을 수 없습니다. 다시 로그인해 주세요." });
    req.user = user;
    req.userId = user.id;
    req.username = user.username;
    return next();
  } catch {
    return res.status(401).json({ message: "로그인이 만료되었습니다. 다시 로그인해 주세요." });
  }
};

module.exports = checkLogin;
