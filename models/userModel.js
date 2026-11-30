const database = require("../config/dbConnect")();

const User = {
  createLocal({ username, password }) {
    const result = database.prepare("INSERT INTO users (username, password) VALUES (?, ?)").run(username, password);
    return this.findById(Number(result.lastInsertRowid));
  },
  findByUsername(username) {
    return database.prepare("SELECT id, username, password, profileImage FROM users WHERE username = ?").get(username) || null;
  },
  findByKakaoId(kakaoId) {
    return database.prepare("SELECT id, username, kakaoId, profileImage FROM users WHERE kakaoId = ?").get(String(kakaoId)) || null;
  },
  createKakao({ kakaoId, username, profileImage }) {
    const result = database.prepare("INSERT INTO users (username, password, kakaoId, profileImage) VALUES (?, ?, ?, ?)").run(username, require("node:crypto").randomBytes(48).toString("hex"), String(kakaoId), profileImage || null);
    return this.findById(Number(result.lastInsertRowid));
  },
  findById(id) {
    return database.prepare("SELECT id, username, profileImage FROM users WHERE id = ?").get(Number(id)) || null;
  },
};

module.exports = User;
