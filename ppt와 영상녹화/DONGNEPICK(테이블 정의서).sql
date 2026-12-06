-- 동네픽 테이블 정의서
-- DBMS: SQLite 3 (Node.js node:sqlite)
-- 실행 순서: 이 파일로 테이블을 준비한 다음 게시물 INSERT 파일을 실행합니다.
-- 주의: 기존 테이블을 DROP하지 않아 현재 프로젝트 데이터를 보존합니다.

PRAGMA foreign_keys = ON;

BEGIN TRANSACTION;

-- 회원: 로컬 계정과 Kakao 계정을 함께 관리
CREATE TABLE IF NOT EXISTS users (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    username     TEXT NOT NULL,
    password     TEXT,
    kakaoId      TEXT UNIQUE,
    profileImage TEXT,
    createdAt    TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE UNIQUE INDEX IF NOT EXISTS users_username_unique
    ON users (username);
CREATE UNIQUE INDEX IF NOT EXISTS users_kakao_id_unique
    ON users (kakaoId);

-- 게시물: 동네 가게의 홍보/이벤트 소식
CREATE TABLE IF NOT EXISTS posts (
    id        INTEGER PRIMARY KEY AUTOINCREMENT,
    userId    INTEGER,
    storeName TEXT NOT NULL,
    region    TEXT NOT NULL DEFAULT '미지정',
    imageUrl  TEXT NOT NULL,
    caption   TEXT NOT NULL,
    tags      TEXT NOT NULL,
    createdAt TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (userId) REFERENCES users(id) ON DELETE SET NULL
);
CREATE INDEX IF NOT EXISTS posts_region_id_idx ON posts (region, id DESC);

-- imageUrl에는 업로드 파일 경로(/uploads/파일명)가 저장됩니다.
-- 기존 샘플 이미지의 HTTPS URL도 이전 데이터 호환을 위해 표시할 수 있습니다.

-- 댓글: 게시물 또는 회원 삭제 시 댓글 제거
CREATE TABLE IF NOT EXISTS comments (
    id        INTEGER PRIMARY KEY AUTOINCREMENT,
    postId    INTEGER NOT NULL,
    userId    INTEGER NOT NULL,
    content   TEXT NOT NULL,
    createdAt TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (postId) REFERENCES posts(id) ON DELETE CASCADE,
    FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE
);

-- 좋아요: 회원 한 명은 게시물 하나에 한 번만 좋아요 가능
CREATE TABLE IF NOT EXISTS likes (
    id        INTEGER PRIMARY KEY AUTOINCREMENT,
    postId    INTEGER NOT NULL,
    userId    INTEGER NOT NULL,
    createdAt TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (postId) REFERENCES posts(id) ON DELETE CASCADE,
    FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE (postId, userId)
);

COMMIT;

-- SQLite는 별도 CREATE SEQUENCE 대신 INTEGER PRIMARY KEY AUTOINCREMENT로 순번을 생성합니다.
-- 외래 키 검사는 연결마다 PRAGMA foreign_keys = ON 설정이 필요합니다.
-- 이전 DB에 posts 테이블이 이미 있다면 앱을 한 번 실행해 region 컬럼을 자동 추가합니다.
