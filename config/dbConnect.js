const fs = require("node:fs");
const path = require("node:path");
const { DatabaseSync } = require("node:sqlite");

const dataDirectory = path.join(__dirname, "data");
fs.mkdirSync(dataDirectory, { recursive: true });
const database = new DatabaseSync(path.join(dataDirectory, "contacts.sqlite"));
database.exec("PRAGMA foreign_keys = ON");
database.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT NOT NULL,
    password TEXT,
    kakaoId TEXT UNIQUE,
    profileImage TEXT,
    createdAt TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE UNIQUE INDEX IF NOT EXISTS users_username_unique ON users(username);
  CREATE TABLE IF NOT EXISTS posts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    userId INTEGER REFERENCES users(id) ON DELETE SET NULL,
    storeName TEXT NOT NULL,
    region TEXT NOT NULL DEFAULT '미지정',
    imageUrl TEXT NOT NULL,
    caption TEXT NOT NULL,
    tags TEXT NOT NULL,
    createdAt TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE TABLE IF NOT EXISTS comments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    postId INTEGER NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
    userId INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    createdAt TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE TABLE IF NOT EXISTS likes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    postId INTEGER NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
    userId INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    createdAt TEXT NOT NULL DEFAULT (datetime('now')),
    UNIQUE(postId, userId)
  );
`);
// Upgrade databases created by the earlier local-feed version without deleting user content.
const userColumns = new Set(database.prepare("PRAGMA table_info(users)").all().map((column) => column.name));
if (!userColumns.has("kakaoId")) database.exec("ALTER TABLE users ADD COLUMN kakaoId TEXT");
if (!userColumns.has("profileImage")) database.exec("ALTER TABLE users ADD COLUMN profileImage TEXT");
database.exec("CREATE UNIQUE INDEX IF NOT EXISTS users_kakao_id_unique ON users(kakaoId)");
const postColumns = new Set(database.prepare("PRAGMA table_info(posts)").all().map((column) => column.name));
if (!postColumns.has("region")) database.exec("ALTER TABLE posts ADD COLUMN region TEXT NOT NULL DEFAULT '미지정'");
database.exec("CREATE INDEX IF NOT EXISTS posts_region_id_idx ON posts(region, id DESC)");
const migrateSampleRegion = database.prepare("UPDATE posts SET region = ? WHERE userId IS NULL AND storeName = ? AND region = '미지정'");
migrateSampleRegion.run("서울 종로구", "오후의 정원");
migrateSampleRegion.run("서울 마포구", "소소한 식탁");
migrateSampleRegion.run("서울 성동구", "커피와 페이지");

const count = database.prepare("SELECT COUNT(*) AS count FROM posts").get().count;
if (count === 0) {
  const seed = database.prepare("INSERT INTO posts (storeName, region, imageUrl, caption, tags) VALUES (?, ?, ?, ?, ?)");
  seed.run("오후의 정원", "서울 종로구", "https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=1000&q=85", "동네에서 찾은 달콤한 케이크와 오늘의 작은 할인 소식 🍰", "#동네카페 #오늘의할인 #디저트");
  seed.run("소소한 식탁", "서울 마포구", "https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=1000&q=85", "점심 메뉴와 이번 주말 이벤트를 소개합니다.", "#동네맛집 #주말이벤트 #점심");
  seed.run("커피와 페이지", "서울 성동구", "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=1000&q=85", "고소한 라떼와 여유로운 동네 카페.", "#카페 #라떼 #동네소식");
}

module.exports = () => database;
