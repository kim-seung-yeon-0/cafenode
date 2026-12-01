# 동네픽

동네 가게가 메뉴·할인·이벤트 소식을 홍보하고 주민이 검색, 좋아요, 댓글로 소통하는 모바일 우선 SNS입니다. 백엔드는 Node.js 22.5+와 Express, 화면은 React 18과 Vite, DB는 SQLite를 사용합니다.

## 실행 방법

1. Node.js 22.5 이상 설치
2. 프로젝트 폴더에서 `npm install`
3. `.env.example`을 `.env`로 복사하고 `JWT_SECRET`을 32자 이상의 무작위 값으로 교체
4. Kakao Developers에서 앱을 만들고 REST API 키를 `KAKAO_REST_API_KEY`에 입력
5. Kakao Login 사용 설정을 켜고, Redirect URI `http://localhost:3000/api/auth/kakao/callback`을 REST API 키 설정에 등록
6. 닉네임/프로필 동의 항목을 앱 설정에서 켭니다. Client Secret을 사용하도록 설정한 경우 `KAKAO_CLIENT_SECRET`도 입력합니다.
7. `npm run build` 후 `npm start`, `http://localhost:3000` 접속

개발 시 서버와 화면을 각각 `npm run dev:server`, `npm run dev:client`로 실행합니다. Vite는 5173번 포트에서 실행되고 API는 3000번으로 프록시됩니다. 카카오 키가 비어 있으면 카카오 로그인은 설정 안내를 반환합니다. 비밀 키는 저장소에 추가하지 말고 `.env`에 보관하세요.

SQLite 파일은 기존 경로인 `config/data/contacts.sqlite`에 생성됩니다. 이전 DB가 있으면 카카오 ID와 프로필 이미지 컬럼을 추가하며 기존 데이터를 삭제하지 않습니다.

## 핵심 기능

- 카카오 OAuth 가입/로그인, 로컬 계정 가입/로그인, 로그아웃
- 소식 피드, 해시태그/본문 검색, 서울 4개 구 지역 필터
- JPG/PNG/WEBP 사진 업로드(최대 5MB), 미리보기, 작성자 전용 게시물 수정/삭제
- 좋아요, 댓글
- 작은 화면 대응, 모바일 하단 내비게이션, 터치 친화 폼

## 과제 문서

- [요구분석 및 기능정의서](docs/requirements-and-functions.md)
- [DB 설계](docs/database-design.md)
- [테이블 명세서](docs/table-specification.md)
- [데이터 명세서](docs/data-dictionary.md)
- [테이블 정의서 SQL](deliverables/DONGNEPICK(테이블 정의서).sql)
- [샘플 게시물 INSERT SQL](deliverables/DONGNEPICK(게시물 INSERT).sql)
- [UCASE 및 SEQUENCE](docs/ucase-sequence.md)

PowerPoint 결과보고서는 `npm run report:build`로 생성되며 `deliverables/동네픽_프로젝트_결과보고서_역할별발표본.pptx`에 저장됩니다. 발표 대본은 `deliverables/동네픽_프로젝트_발표대본.txt`입니다. 팀원은 김승연, 민하연, 소강민, 노경빈이며, 백엔드와 React 화면을 모두 경험하도록 기능별 풀스택 역할로 나눴습니다.

SQL 파일은 SQLite용이며, 새 DB에서는 테이블 정의서 → 샘플 게시물 INSERT 순서로 실행합니다. 기존 DB를 사용하면 테이블 정의서 실행 후 앱을 한 번 시작해 `region` 마이그레이션을 적용하고, 샘플 INSERT를 실행하세요. 테이블 정의서는 기존 데이터를 삭제하지 않으며 샘플 데이터는 중복 삽입을 피합니다. 댓글과 좋아요는 앱에서 로그인한 계정으로 등록합니다.

업로드 사진은 `public/uploads/`에 저장되고 DB에는 `/uploads/<UUID>.<ext>` 경로가 들어갑니다. 이전 DB 게시물에는 앱 실행 시 `region` 컬럼이 자동 추가되며 기존 사진 URL은 계속 표시할 수 있습니다.

## API

| Method | Path | 설명 |
| --- | --- | --- |
| GET | `/api/auth/me` | 로그인 사용자 조회 |
| POST | `/api/auth/register` | 로컬 계정 가입 |
| POST | `/api/auth/login` | 로컬 계정 로그인 |
| GET | `/api/auth/kakao` | 카카오 인증 시작 |
| GET | `/api/auth/kakao/callback` | 카카오 콜백 |
| POST | `/api/auth/logout` | 로그아웃 |
| GET | `/api/posts?tag=&region=` | 지역/키워드 피드 검색 |
| POST | `/api/posts` | 사진 첨부 소식 작성 (multipart/form-data) |
| PATCH | `/api/posts/:id` | 본인 소식 수정, 사진 교체 선택 |
| DELETE | `/api/posts/:id` | 본인 소식 삭제 |
| POST | `/api/posts/:id/like` | 좋아요 토글 |
| POST | `/api/posts/:id/comments` | 댓글 등록 |

## 발표 전 설정/개선

Kakao 앱 키, Redirect URI, 앱 도메인과 동의 항목(닉네임/프로필)을 실제 배포 환경에 맞게 등록하세요. 사진 업로드·지역별 기본 필터·게시물 수정/삭제는 구현되어 있습니다. 실제 서비스라면 지도/반경 검색, 가게 프로필·영업시간, 신고/관리자 검토, 개인정보 처리 안내와 HTTPS 배포를 추가하는 것이 좋습니다.
