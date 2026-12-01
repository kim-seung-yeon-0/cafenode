-- 동네픽 샘플 게시물 INSERT
-- DBMS: SQLite 3
-- 테이블 정의서 실행 후 이 파일을 실행합니다.
-- 샘플 작성자 ID는 고정하지 않고 NULL로 두어 USERS 샘플 계정을 만들지 않습니다.
-- 같은 파일을 여러 번 실행해도 같은 가게명/본문의 샘플은 중복 삽입하지 않습니다.
-- 실제 업로드 사진은 /uploads/고유파일명 경로로 저장됩니다.
-- 아래 공개 HTTPS 사진은 DB에 포함된 샘플 게시물용 예시 이미지입니다.

PRAGMA foreign_keys = ON;

BEGIN TRANSACTION;

INSERT INTO posts (storeName, region, imageUrl, caption, tags)
SELECT
    '오후의 정원',
    '서울 종로구',
    'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=1000&q=85',
    '동네에서 찾은 달콤한 케이크와 오늘의 작은 할인 소식 🍰',
    '#동네카페 #오늘의할인 #디저트'
WHERE NOT EXISTS (
    SELECT 1 FROM posts
    WHERE storeName = '오후의 정원'
      AND caption = '동네에서 찾은 달콤한 케이크와 오늘의 작은 할인 소식 🍰'
);

INSERT INTO posts (storeName, region, imageUrl, caption, tags)
SELECT
    '소소한 식탁',
    '서울 마포구',
    'https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=1000&q=85',
    '점심 메뉴와 이번 주말 이벤트를 소개합니다.',
    '#동네맛집 #주말이벤트 #점심'
WHERE NOT EXISTS (
    SELECT 1 FROM posts
    WHERE storeName = '소소한 식탁'
      AND caption = '점심 메뉴와 이번 주말 이벤트를 소개합니다.'
);

INSERT INTO posts (storeName, region, imageUrl, caption, tags)
SELECT
    '커피와 페이지',
    '서울 성동구',
    'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=1000&q=85',
    '고소한 라떼와 여유로운 동네 카페.',
    '#카페 #라떼 #동네소식'
WHERE NOT EXISTS (
    SELECT 1 FROM posts
    WHERE storeName = '커피와 페이지'
      AND caption = '고소한 라떼와 여유로운 동네 카페.'
);

COMMIT;

-- 댓글/좋아요는 로그인한 실제 테스트 계정으로 웹 화면에서 등록합니다.
-- 비밀번호가 없는 가짜 사용자를 SQL에 만들지 않습니다.
