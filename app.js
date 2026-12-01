require("dotenv").config({ path: require("node:path").join(__dirname, ".env") });
const express = require("express");
const cookieParser = require("cookie-parser");
const path = require("node:path");
const fs = require("node:fs");
const dbConnect = require("./config/dbConnect");

if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
  throw new Error("JWT_SECRET must be set to a random value of at least 32 characters in .env");
}

const app = express();
const port = Number(process.env.PORT) || 3000;
dbConnect();
app.disable("x-powered-by");
app.use((req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("Cross-Origin-Resource-Policy", "same-origin");
  next();
});
app.use(express.json({ limit: "100kb" }));
app.use(express.urlencoded({ extended: false, limit: "100kb" }));
app.use(cookieParser());
app.use("/api", require("./routes/loginRoutes"));
app.use("/api", require("./routes/feedRoutes"));
app.use("/api", (req, res) => res.status(404).json({ message: "API 경로를 찾을 수 없습니다." }));

app.use(express.static(path.join(__dirname, "public"), { fallthrough: true }));
const clientDist = path.join(__dirname, "client", "dist");
if (fs.existsSync(clientDist)) {
  app.use(express.static(clientDist, { index: false }));
  app.get("*", (req, res) => res.sendFile(path.join(clientDist, "index.html")));
} else {
  app.get("/", (req, res) => {
    if (process.env.NODE_ENV !== "production") return res.redirect(302, `http://localhost:5173${req.originalUrl}`);
    return res.status(503).send("React 화면을 준비하려면 먼저 npm run build를 실행해 주세요.");
  });
}

app.use((err, req, res, next) => {
  console.error(err);
  if (res.headersSent) return next(err);
  const status = err.status || 500;
  const message = status >= 500 ? "서버 오류가 발생했습니다." : err.message;
  return res.status(status).json({ message });
});

app.listen(port, "0.0.0.0", () => console.log(`동네픽 server listening on http://localhost:${port}`));
