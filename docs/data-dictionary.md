# 데이터 명세서 (Data Dictionary)

## 공통 규칙

| 항목 | 정의 |
| --- | --- |
| DB | SQLite (`config/data/contacts.sqlite`) |
| 인코딩 | UTF-8 |
| 키 생성 | 정수 PK는 AUTOINCREMENT, 외부 식별자는 문자열 |
| 시각 | SQLite `datetime('now')`의 UTC 텍스트 |
| 입력 원칙 | 문자열 trim, 필수값/길이 검증, 이미지는 JPG/PNG/WEBP 및 5MB 이하 |

## 사용자 도메인

| 논리명 | 물리명 | 타입 | 규칙/범위 | 예시 | 비고 |
| --- | --- | --- | --- | --- | --- |
| 회원번호 | users.id | INTEGER | 1 이상, 자동 증가 | 12 | 내부 PK |
| 닉네임 | users.username | TEXT | 로컬가입 2~30자, UNIQUE | 동네산책 | 카카오 사용자는 닉네임+ID로 유일화 |
| 비밀번호 | users.password | TEXT | 로컬가입 bcrypt 해시 | `$2a$...` | 카카오 계정은 로그인용 암호 없음 |
| 카카오ID | users.kakaoId | TEXT | NULL 또는 카카오 고유 ID, UNIQUE | 4567890123 | OAuth 계정 연결 키 |
| 프로필사진 | users.profileImage | TEXT | NULL 또는 URL | `https://...` | Kakao 프로필 사진 |
| 가입시각 | users.createdAt | TEXT | UTC datetime | `2026-11-30 12:00:00` | DB 기본값 생성 |

## 게시물 도메인

| 논리명 | 물리명 | 타입 | 규칙/범위 | 예시 | 비고 |
| --- | --- | --- | --- | --- | --- |
| 게시물번호 | posts.id | INTEGER | 1 이상, 자동 증가 | 31 | 내부 PK |
| 작성회원번호 | posts.userId | INTEGER | NULL 또는 users.id | 12 | 회원 삭제 시 NULL |
| 가게명 | posts.storeName | TEXT | 필수, 최대 80자 | 오후의 정원 | 홍보 주체 |
| 가게지역 | posts.region | TEXT | 허용 지역 중 1개 | 서울 종로구 | 현재 서울 종로구·중구·마포구·성동구 |
| 사진경로 | posts.imageUrl | TEXT | 서버 업로드 후 내부 경로 | `/uploads/uuid.jpg` | 기존 샘플 HTTPS 이미지 호환 |
| 소개글 | posts.caption | TEXT | 필수, 최대 1,000자 | 오늘의 디저트 할인! | 홍보 내용 |
| 해시태그 | posts.tags | TEXT | 필수, 최대 200자 | `#동네카페 #오늘할인` | 공백 구분 저장 |
| 작성시각 | posts.createdAt | TEXT | UTC datetime | `2026-11-30 12:00:00` | DB 기본값 생성 |

## 상호작용 도메인

| 논리명 | 물리명 | 타입 | 규칙/범위 | 예시 | 비고 |
| --- | --- | --- | --- | --- | --- |
| 댓글번호 | comments.id | INTEGER | 1 이상, 자동 증가 | 82 | 내부 PK |
| 댓글대상 | comments.postId | INTEGER | 필수 FK | 31 | 게시물 삭제 시 CASCADE |
| 댓글작성자 | comments.userId | INTEGER | 필수 FK | 12 | 회원 삭제 시 CASCADE |
| 댓글내용 | comments.content | TEXT | 1~500자 | 꼭 가보고 싶어요! | trim 후 저장 |
| 댓글시각 | comments.createdAt | TEXT | UTC datetime | `2026-11-30 12:10:00` | DB 기본값 생성 |
| 좋아요번호 | likes.id | INTEGER | 1 이상, 자동 증가 | 99 | 내부 PK |
| 좋아요대상 | likes.postId | INTEGER | 필수 FK | 31 | 게시물 삭제 시 CASCADE |
| 좋아요회원 | likes.userId | INTEGER | 필수 FK | 12 | 회원 삭제 시 CASCADE |
| 좋아요시각 | likes.createdAt | TEXT | UTC datetime | `2026-11-30 12:12:00` | DB 기본값 생성 |
| 중복방지키 | likes(postId,userId) | 복합 키 | UNIQUE | `(31,12)` | 한 사용자는 한 게시물에 한 번만 좋아요 |

## API 데이터 계약

| API | 요청 데이터 | 성공 응답 | 대표 오류 |
| --- | --- | --- | --- |
| POST `/api/auth/register` | `username`, `password`, `password2` | `201 { user }` | `400` 입력오류, `409` 닉네임 중복 |
| POST `/api/auth/login` | `username`, `password` | `200 { user }`, HttpOnly 쿠키 | `401` 인증 실패 |
| GET `/api/auth/kakao/callback` | Kakao `code`, `state` | 쿠키 발급 후 홈 redirect | state 또는 Kakao 인증 오류 |
| GET `/api/posts?tag=&region=` | 선택 검색어와 지역 | `{ posts: [...], regions: [...] }` | 빈 목록은 200 |
| POST `/api/posts` | multipart `storeName`, `region`, `caption`, `tags`, `image` | `201 { id }` | `400` 검증/파일 오류, `401` 비로그인 |
| PATCH `/api/posts/:id` | multipart 게시물 필드, 선택 사진 | `{ ok: true }` | `403` 작성자 아님, `404` 없음 |
| DELETE `/api/posts/:id` | 세션 쿠키 | `{ ok: true }` | 작성자만 삭제 |
| POST `/api/posts/:id/like` | 세션 쿠키 | `{ liked: boolean }` | `401` 비로그인 |
| POST `/api/posts/:id/comments` | `content` | `201 { ok: true }` | `400` 길이/내용 오류, `401` 비로그인 |
