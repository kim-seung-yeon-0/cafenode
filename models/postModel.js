const database = require("../config/dbConnect")();
const REGIONS = ["서울 종로구", "서울 중구", "서울 마포구", "서울 성동구"];

const Post = {
  findAll({ userId = null, tag = "", region = "" } = {}) {
    const searchTag = tag.trim();
    const posts = database.prepare(`
      SELECT posts.*, users.username AS author,
        (SELECT COUNT(*) FROM likes WHERE likes.postId = posts.id) AS likeCount,
        (SELECT COUNT(*) FROM comments WHERE comments.postId = posts.id) AS commentCount,
        EXISTS(SELECT 1 FROM likes WHERE likes.postId = posts.id AND likes.userId = ?) AS liked
      FROM posts
      LEFT JOIN users ON users.id = posts.userId
      WHERE (? = '' OR posts.region = ?)
        AND (? = '' OR posts.tags LIKE ? OR posts.storeName LIKE ? OR posts.caption LIKE ?)
      ORDER BY posts.id DESC
    `).all(userId, region, region, searchTag, `%${searchTag}%`, `%${searchTag}%`, `%${searchTag}%`);

    const getComments = database.prepare(`
      SELECT comments.content, comments.createdAt, users.username AS author
      FROM comments JOIN users ON users.id = comments.userId
      WHERE comments.postId = ? ORDER BY comments.id
    `);
    return posts.map((post) => ({ ...post, comments: getComments.all(post.id) }));
  },

  findById(id) {
    return database.prepare("SELECT id, userId, imageUrl FROM posts WHERE id = ?").get(Number(id)) || null;
  },

  create({ userId, storeName, region, imageUrl, caption, tags }) {
    const clean = {
      storeName: String(storeName || "").trim(),
      region: String(region || "").trim(),
      imageUrl: String(imageUrl || "").trim(),
      caption: String(caption || "").trim(),
      tags: String(tags || "").trim(),
    };
    if (!clean.storeName || !REGIONS.includes(clean.region) || !clean.imageUrl || !clean.caption || !clean.tags) {
      throw new Error("가게명, 지역, 사진, 소개와 해시태그를 확인해 주세요.");
    }
    if (!clean.imageUrl.startsWith("/uploads/")) {
      const url = new URL(clean.imageUrl);
      if (!["http:", "https:"].includes(url.protocol)) throw new Error("사진 경로가 올바르지 않습니다.");
    }
    return database.prepare(`
      INSERT INTO posts (userId, storeName, region, imageUrl, caption, tags)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(userId, clean.storeName, clean.region, clean.imageUrl, clean.caption, clean.tags);
  },

  update({ id, userId, storeName, region, imageUrl, caption, tags }) {
    const existing = this.findById(id);
    if (!existing) return { status: "not_found" };
    if (Number(existing.userId) !== Number(userId)) return { status: "forbidden" };
    const clean = {
      storeName: String(storeName || "").trim(), region: String(region || "").trim(),
      caption: String(caption || "").trim(), tags: String(tags || "").trim(),
    };
    if (!clean.storeName || !REGIONS.includes(clean.region) || !clean.caption || !clean.tags) throw new Error("가게명, 지역, 소개와 해시태그를 확인해 주세요.");
    database.prepare(`
      UPDATE posts SET storeName = ?, region = ?, imageUrl = COALESCE(?, imageUrl), caption = ?, tags = ?
      WHERE id = ? AND userId = ?
    `).run(clean.storeName, clean.region, imageUrl || null, clean.caption, clean.tags, Number(id), Number(userId));
    return { status: "updated", previousImageUrl: existing.imageUrl };
  },

  deleteById({ id, userId }) {
    const existing = this.findById(id);
    if (!existing) return { status: "not_found" };
    if (Number(existing.userId) !== Number(userId)) return { status: "forbidden" };
    database.prepare("DELETE FROM posts WHERE id = ? AND userId = ?").run(Number(id), Number(userId));
    return { status: "deleted", imageUrl: existing.imageUrl };
  },

  toggleLike({ postId, userId }) {
    const existing = database.prepare("SELECT id FROM likes WHERE postId = ? AND userId = ?").get(postId, userId);
    if (existing) {
      database.prepare("DELETE FROM likes WHERE id = ?").run(existing.id);
      return false;
    }
    database.prepare("INSERT INTO likes (postId, userId) VALUES (?, ?)").run(postId, userId);
    return true;
  },

  addComment({ postId, userId, content }) {
    const cleanContent = String(content || "").trim();
    if (!cleanContent) throw new Error("댓글 내용을 입력해 주세요.");
    database.prepare("INSERT INTO comments (postId, userId, content) VALUES (?, ?, ?)").run(postId, userId, cleanContent);
  },
};

module.exports = Post;
