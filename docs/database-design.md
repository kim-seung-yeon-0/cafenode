# DB 설계서

SQLite 파일: `config/data/contacts.sqlite` (이전 경로를 유지해 저장 데이터를 보존). 정수 기본키는 `INTEGER PRIMARY KEY AUTOINCREMENT`를 사용합니다. SQLite는 독립적인 `CREATE SEQUENCE` 객체가 없으므로 AUTOINCREMENT가 시퀀스 역할을 합니다.

실행 가능한 SQL 산출물은 [`deliverables/DONGNEPICK(테이블 정의서).sql`](../deliverables/DONGNEPICK%28테이블%20정의서%29.sql), [`deliverables/DONGNEPICK(게시물 INSERT).sql`](../deliverables/DONGNEPICK%28게시물%20INSERT%29.sql)입니다. 스키마를 만든 뒤 샘플 게시물을 넣는 순서로 실행합니다.

## ERD

```mermaid
erDiagram
  USERS ||--o{ POSTS : writes
  USERS ||--o{ COMMENTS : writes
  USERS ||--o{ LIKES : reacts
  POSTS ||--o{ COMMENTS : has
  POSTS ||--o{ LIKES : receives
  USERS {
    INTEGER id PK
    TEXT username UK
    TEXT password
    TEXT kakaoId UK
    TEXT profileImage
    TEXT createdAt
  }
  POSTS {
    INTEGER id PK
    INTEGER userId FK
    TEXT storeName
    TEXT region
    TEXT imageUrl
    TEXT caption
    TEXT tags
    TEXT createdAt
  }
  COMMENTS {
    INTEGER id PK
    INTEGER postId FK
    INTEGER userId FK
    TEXT content
    TEXT createdAt
  }
  LIKES {
    INTEGER id PK
    INTEGER postId FK
    INTEGER userId FK
    TEXT createdAt
  }
```

## 테이블 정의

### users — 회원

| 컬럼 | 타입 | 제약 | 설명 |
| --- | --- | --- | --- |
| id | INTEGER | PK, AUTOINCREMENT | 내부 회원 ID |
| username | TEXT | NOT NULL, UNIQUE | 표시 닉네임 |
| password | TEXT | 로컬 계정은 bcrypt 해시 | 소셜 계정은 로그인 불가 임의 문자열 |
| kakaoId | TEXT | UNIQUE, NULL 허용 | Kakao 사용자 고유 ID |
| profileImage | TEXT | NULL 허용 | Kakao 프로필 이미지 |
| createdAt | TEXT | 기본 현재 시각 | 가입 시각 |

### posts — 소식 게시물

| 컬럼 | 타입 | 제약 | 설명 |
| --- | --- | --- | --- |
| id | INTEGER | PK, AUTOINCREMENT | 게시물 ID |
| userId | INTEGER | FK → users.id, 삭제 시 NULL | 작성자 |
| storeName | TEXT | NOT NULL | 가게 이름 |
| region | TEXT | NOT NULL, 기본값 `미지정` | 가게 소재 지역 (현재 서울 4개 구) |
| imageUrl | TEXT | NOT NULL | 업로드 경로 `/uploads/...`; 기존 샘플 HTTPS URL 호환 |
| caption | TEXT | NOT NULL | 소식/홍보 본문 |
| tags | TEXT | NOT NULL | 공백 구분 태그 |
| createdAt | TEXT | 기본 현재 시각 | 작성 시각 |

### comments — 댓글

| 컬럼 | 타입 | 제약 | 설명 |
| --- | --- | --- | --- |
| id | INTEGER | PK, AUTOINCREMENT | 댓글 ID |
| postId | INTEGER | FK → posts.id, 삭제 시 CASCADE | 대상 게시물 |
| userId | INTEGER | FK → users.id, 삭제 시 CASCADE | 작성 회원 |
| content | TEXT | NOT NULL | 최대 500자 댓글 |
| createdAt | TEXT | 기본 현재 시각 | 작성 시각 |

### likes — 좋아요

| 컬럼 | 타입 | 제약 | 설명 |
| --- | --- | --- | --- |
| id | INTEGER | PK, AUTOINCREMENT | 좋아요 ID |
| postId | INTEGER | FK → posts.id, 삭제 시 CASCADE | 대상 게시물 |
| userId | INTEGER | FK → users.id, 삭제 시 CASCADE | 누른 회원 |
| createdAt | TEXT | 기본 현재 시각 | 생성 시각 |
| postId + userId | 복합 UNIQUE | 회원별 중복 좋아요 방지 |

## 관계와 주요 제약

- 한 회원은 여러 게시물·댓글·좋아요를 가질 수 있습니다.
- 게시물 삭제 시 댓글과 좋아요를 CASCADE 삭제합니다. 회원 삭제 시 게시물 작성자는 NULL, 댓글/좋아요는 CASCADE 처리합니다.
- `users.username`, `users.kakaoId`, `likes(postId,userId)`에 유니크 제약이 있습니다.
- `posts_region_id_idx(region, id DESC)`는 지역별 최신 피드 조회를 지원합니다.
- 사진은 `public/uploads/`에 저장하고 DB에는 `/uploads/<UUID>.<ext>` 상대 경로를 둡니다.
- 기존 `posts` 테이블에는 `region` 컬럼을 `미지정` 기본값으로 자동 추가합니다.
- 연결 시 `PRAGMA foreign_keys = ON`을 설정합니다.
- 기존 SQLite 파일은 유지하고 누락된 카카오 식별자/프로필 컬럼만 추가합니다.

```sql
-- AUTOINCREMENT 순번으로 회원 생성
INSERT INTO users (username, password) VALUES (?, ?);
-- Kakao 고유 ID로 계정 조회
SELECT id, username, profileImage FROM users WHERE kakaoId = ?;
-- 복합 유니크 제약으로 중복 좋아요 방지
INSERT INTO likes (postId, userId) VALUES (?, ?);
```
