# 테이블 명세서

DBMS: SQLite · 파일: `config/data/contacts.sqlite` · 문자셋: UTF-8

## USERS (회원)

| 컬럼 | 데이터 타입 | NULL | 키/제약 | 기본값 | 설명 |
| --- | --- | --- | --- | --- | --- |
| id | INTEGER | N | PK, AUTOINCREMENT | 순번 생성 | 내부 회원 식별자 |
| username | TEXT | N | UNIQUE | - | 로컬 닉네임 또는 카카오 표시 이름 |
| password | TEXT | Y | - | - | 로컬 계정 bcrypt 해시, 소셜 계정은 난수 값 |
| kakaoId | TEXT | Y | UNIQUE | - | 카카오 계정 고유 ID |
| profileImage | TEXT | Y | - | NULL | 카카오 프로필 이미지 URL |
| createdAt | TEXT | N | - | `datetime('now')` | 가입 시각(UTC) |

## POSTS (동네 소식)

| 컬럼 | 데이터 타입 | NULL | 키/제약 | 기본값 | 설명 |
| --- | --- | --- | --- | --- | --- |
| id | INTEGER | N | PK, AUTOINCREMENT | 순번 생성 | 게시물 식별자 |
| userId | INTEGER | Y | FK → USERS.id, ON DELETE SET NULL | NULL | 작성 회원 |
| storeName | TEXT | N | - | - | 가게 이름 |
| region | TEXT | N | 허용 지역 값 | `미지정` | 가게 소재 지역 |
| imageUrl | TEXT | N | 업로드 파일 경로 | - | `/uploads/<UUID>.<ext>`; 샘플 HTTPS URL 호환 |
| caption | TEXT | N | 최대 1,000자(API) | - | 홍보/소식 내용 |
| tags | TEXT | N | 최대 200자(API) | - | 공백으로 구분한 해시태그 |
| createdAt | TEXT | N | - | `datetime('now')` | 작성 시각(UTC) |

## COMMENTS (댓글)

| 컬럼 | 데이터 타입 | NULL | 키/제약 | 기본값 | 설명 |
| --- | --- | --- | --- | --- | --- |
| id | INTEGER | N | PK, AUTOINCREMENT | 순번 생성 | 댓글 식별자 |
| postId | INTEGER | N | FK → POSTS.id, ON DELETE CASCADE | - | 댓글 대상 |
| userId | INTEGER | N | FK → USERS.id, ON DELETE CASCADE | - | 댓글 작성자 |
| content | TEXT | N | 1~500자(API) | - | 댓글 내용 |
| createdAt | TEXT | N | - | `datetime('now')` | 작성 시각(UTC) |

## LIKES (좋아요)

| 컬럼 | 데이터 타입 | NULL | 키/제약 | 기본값 | 설명 |
| --- | --- | --- | --- | --- | --- |
| id | INTEGER | N | PK, AUTOINCREMENT | 순번 생성 | 좋아요 식별자 |
| postId | INTEGER | N | FK → POSTS.id, ON DELETE CASCADE | - | 대상 게시물 |
| userId | INTEGER | N | FK → USERS.id, ON DELETE CASCADE | - | 누른 회원 |
| createdAt | TEXT | N | - | `datetime('now')` | 생성 시각(UTC) |
| (postId, userId) | - | - | 복합 UNIQUE | - | 회원별 게시물 좋아요 중복 방지 |

## 인덱스 및 시퀀스

- `users_username_unique`, `users_kakao_id_unique`: 계정 중복 방지
- `posts_region_id_idx`: 지역 피드 정렬/검색 지원
- `likes(postId, userId)` 복합 UNIQUE: 좋아요 중복 방지
- 댓글/좋아요는 게시물 삭제 시 함께 삭제, 게시물은 회원 삭제 시 작성자 FK를 NULL 처리
- SQLite는 별도 SEQUENCE 객체 대신 `INTEGER PRIMARY KEY AUTOINCREMENT`로 키 순번을 생성합니다.
- 이전 `contacts.sqlite`의 users 테이블은 보존하고 `kakaoId`, `profileImage` 컬럼을 추가합니다.
- 이전 `posts` 테이블은 보존하고 `region` 컬럼을 `미지정` 기본값으로 추가합니다.
- 업로드 파일은 `public/uploads/`에 저장하며 JPG/PNG/WEBP만 허용하고 파일당 5MB로 제한합니다.
