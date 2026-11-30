# UCASE 및 SEQUENCE

## UCASE — 유스케이스 다이어그램

```mermaid
flowchart LR
  Visitor[비회원 방문자]
  Member[지역 주민 회원]
  Owner[가게 운영자 회원]
  Kakao[Kakao OAuth]
  Feed((동네 소식 조회))
  Search((키워드/태그 검색))
  Join((회원가입/로그인))
  Logout((로그아웃))
  Write((가게 소식 작성))
  Like((좋아요))
  Comment((댓글 작성))
  Visitor --> Feed
  Visitor --> Search
  Visitor --> Join
  Member --> Feed
  Member --> Search
  Member --> Logout
  Member --> Like
  Member --> Comment
  Owner --> Write
  Owner --> Like
  Owner --> Comment
  Kakao --> Join
```

## 유스케이스 명세

| UC | 액터 | 사전 조건 | 기본 흐름 | 예외/결과 |
| --- | --- | --- | --- | --- |
| UC-01 카카오 인증 | 방문자, Kakao | 앱 키와 Redirect URI 설정 | 로그인 → state 생성 → Kakao 동의 → state 검증 → 토큰/프로필 조회 → 회원 조회/생성 → 쿠키 발급 | 취소·불일치·Kakao 오류 시 오류 안내 |
| UC-02 소식 탐색 | 전체 방문자 | 앱 접속 | 피드/검색 요청 → 게시물 조회 → 카드 표시 | 결과가 없으면 빈 상태 표시 |
| UC-03 소식 발행 | 가게 운영자 회원 | 로그인 | 폼 입력 → 유효성 확인 → DB 저장 → 피드 갱신 | 미로그인은 로그인 모달, 입력 오류는 메시지 |
| UC-04 반응 참여 | 회원 | 로그인 | 좋아요 토글 또는 댓글 저장 → 피드 갱신 | 공백/길이 초과 댓글 거부 |
| UC-05 로그아웃 | 회원 | 세션 쿠키 존재 | 로그아웃 API → 쿠키 제거 | 비회원 상태로 전환 |

## SEQUENCE — 카카오 회원가입/로그인

```mermaid
sequenceDiagram
  actor U as 방문자
  participant R as React 화면
  participant E as Express API
  participant K as Kakao OAuth/API
  participant D as SQLite
  U->>R: 카카오로 시작하기 선택
  R->>E: GET /api/auth/kakao
  E->>E: state 생성 및 HttpOnly 쿠키 설정
  E-->>U: Kakao 인증 페이지 이동
  U->>K: 동의 및 로그인
  K-->>E: callback code와 state
  E->>E: 저장 state와 응답 state 비교
  E->>K: 인가 코드로 토큰 교환
  K-->>E: access_token
  E->>K: 사용자 프로필 조회
  K-->>E: Kakao ID, 닉네임, 프로필 사진
  E->>D: kakaoId로 회원 조회
  alt 첫 로그인
    E->>D: 회원 레코드 생성
  else 기존 회원
    D-->>E: 기존 회원 반환
  end
  E->>E: JWT 발급
  E-->>U: HttpOnly 쿠키 설정 후 홈 이동
  R->>E: GET /api/auth/me
  E-->>R: 로그인 사용자 정보
```

## SEQUENCE — 소식 게시

```mermaid
sequenceDiagram
  actor O as 가게 운영자
  participant R as React 화면
  participant E as Express API
  participant M as 로그인 미들웨어
  participant D as SQLite
  O->>R: 가게명, 사진, 소개, 태그 입력
  R->>E: POST /api/posts + 세션 쿠키
  E->>M: JWT 쿠키 검증
  M->>D: 회원 존재 확인
  D-->>M: 회원 정보
  M-->>E: 인증 사용자 전달
  E->>E: 필수값, 길이, URL 검증
  E->>D: 게시물 INSERT
  D-->>E: 게시물 ID
  E-->>R: 201 Created
  R->>E: GET /api/posts
  E->>D: 게시물과 좋아요/댓글 집계 조회
  D-->>E: 피드 데이터
  E-->>R: JSON 게시물 목록
  R-->>O: 새 게시물 표시
```
