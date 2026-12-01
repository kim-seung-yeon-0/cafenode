const pptxgen = require("pptxgenjs");
const path = require("node:path");
const fs = require("node:fs");
const pptx = new pptxgen();
pptx.defineLayout({ name: "DONGNE_WIDE", width: 13.333, height: 7.5 });
pptx.layout = "DONGNE_WIDE";
pptx.author = "동네픽 프로젝트 팀";
pptx.subject = "역할별 발표 흐름으로 재구성한 프로젝트 결과보고서";
pptx.title = "동네픽 프로젝트 결과보고서 · 역할별 발표";
pptx.lang = "ko-KR";
pptx.theme = { headFontFace: "맑은 고딕", bodyFontFace: "맑은 고딕", lang: "ko-KR" };
pptx.margin = 0;
const ST = pptx.ShapeType, FONT = "맑은 고딕";
const C = { bg:"FAF8F2", paper:"FFFFFF", ink:"29372F", green:"496653", orange:"E47852", peach:"F8E9DF", sage:"E8EEE6", gold:"E4BE6B", text:"4D554F", muted:"858A81", line:"E6E3DB", pale:"F2F0E9" };
function sh(s,t,x,y,w,h,fill,stroke=fill,r=0){s.addShape(t,{x,y,w,h,rectRadius:r,fill:{color:fill},line:{color:stroke,transparency:stroke===fill?100:0,width:.8}})}
function box(s,x,y,w,h,fill=C.paper,stroke=C.line){sh(s,ST.roundRect,x,y,w,h,fill,stroke,.12)}
function tx(s,v,x,y,w,h,o={}){s.addText(String(v),{x,y,w,h,fontFace:FONT,fontSize:o.size||12,color:o.color||C.ink,bold:!!o.bold,margin:0,breakLine:false,valign:o.valign||"mid",align:o.align||"left",fit:"shrink",isTextBox:true})}
function ln(s,x1,y1,x2,y2,color=C.line,width=1,arrow=false){s.addShape(ST.line,{x:Math.min(x1,x2),y:Math.min(y1,y2),w:Math.abs(x2-x1),h:Math.abs(y2-y1),flipH:x2<x1,flipV:y2<y1,line:{color,width,endArrowType:arrow?"triangle":"none"}})}
function dot(s,x,y,d,fill){sh(s,ST.ellipse,x,y,d,d,fill)}
function head(s,title,section,n,sub=""){s.background={color:C.bg};dot(s,.52,.29,.28,C.orange);tx(s,"동",.52,.29,.28,.28,{size:10,bold:true,color:C.paper,align:"center"});tx(s,"DONGNEPICK / ROLE-BASED REPORT",.9,.31,5,.18,{size:8,bold:true,color:C.muted});tx(s,section.toUpperCase(),9,.31,3.7,.18,{size:8,bold:true,color:C.orange,align:"right"});tx(s,title,.56,.72,12,.45,{size:24,bold:true});if(sub)tx(s,sub,.58,1.24,11.9,.24,{size:10,color:C.muted});ln(s,.55,1.62,12.78,1.62);tx(s,"동네픽 · 역할별 프로젝트 결과보고",.56,7.17,6,.16,{size:7.5,color:C.muted});tx(s,String(n).padStart(2,"0"),12.1,7.15,.65,.2,{size:9,bold:true,color:C.orange,align:"right"})}
function card(s,x,y,w,h,k,title,body,accent=C.green){box(s,x,y,w,h);sh(s,ST.rect,x,y,.07,h,accent);tx(s,k,x+.22,y+.18,.55,.22,{size:9,bold:true,color:accent});tx(s,title,x+.85,y+.15,w-1.08,.3,{size:13,bold:true});tx(s,body,x+.22,y+.58,w-.44,h-.72,{size:10,color:C.text,valign:"top"})}
function tbl(s,x,y,widths,heads,rows,rh=.58){let xx=x;const hh=.42;heads.forEach((v,i)=>{sh(s,ST.rect,xx,y,widths[i],hh,C.green);tx(s,v,xx+.09,y+.03,widths[i]-.18,hh-.06,{size:9,bold:true,color:C.paper});xx+=widths[i]});rows.forEach((row,r)=>{let cx=x;row.forEach((v,i)=>{sh(s,ST.rect,cx,y+hh+r*rh,widths[i],rh,r%2?"F5F4EE":C.paper,C.line);tx(s,v,cx+.09,y+hh+r*rh+.04,widths[i]-.18,rh-.08,{size:9,bold:i===0,color:C.text});cx+=widths[i]})})}
function slide(title,sec,sub=""){const s=pptx.addSlide();head(s,title,sec,pptx._slides.length,sub);return s}

// 김승연 1–5: 프로젝트 소개와 인증
{
 const s=pptx.addSlide();s.background={color:C.ink};sh(s,ST.rect,0,0,13.333,7.5,C.ink);dot(s,8.5,.4,4.1,"35493D");dot(s,10.2,1.4,1.8,C.gold);sh(s,ST.roundRect,8.25,4.35,3.9,1.85,"EDE8D9","EDE8D9",.12);sh(s,ST.roundRect,8.05,4.02,4.3,.48,C.orange,C.orange,.1);tx(s,"TEAM PROJECT III · 48 HOURS",.82,.7,5,.24,{size:10,bold:true,color:C.gold});tx(s,"프로젝트 결과보고서",.82,2.05,6,.4,{size:18,bold:true,color:"D9DFD7"});tx(s,"동네픽",.78,2.55,6.8,1.05,{size:58,bold:true,color:C.paper});tx(s,"가까운 가게의 좋은 소식을\n이웃과 나누는 모바일 SNS",.85,3.85,6.4,.82,{size:20,color:"D9DFD7",valign:"top"});ln(s,.85,5.25,6.6,5.25,"607365",1.2);tx(s,"Node.js · React · SQLite · Kakao OAuth",.87,5.5,6.7,.3,{size:11,bold:true,color:C.gold});tx(s,"김승연 발표 · 프로젝트 개요 및 회원 인증",.87,6.72,7,.22,{size:9,color:"C1C9C0"})
}
{
 const s=slide("프로젝트 개요 · 왜 동네픽인가","김승연 / OVERVIEW","가게의 홍보 소식과 주민의 발견 경험을 연결합니다");
 card(s,.75,2,3.7,3.9,"문제","흩어진 동네 정보","소상공인은 이벤트를 알릴 채널이 부족하고, 주민은 내 주변의 새로운 가게 소식을 찾기 어렵습니다.",C.orange);
 card(s,4.82,2,3.7,3.9,"해결","지역 기반 SNS","가게가 사진과 지역을 포함한 소식을 올리면 주민은 지역 피드와 검색으로 정보를 발견합니다.",C.green);
 card(s,8.9,2,3.7,3.9,"대상","가게와 주민","홍보가 필요한 소상공인과 가까운 가게·이벤트를 찾는 주민을 주요 사용자로 설정했습니다.",C.gold);
 tx(s,"핵심 흐름",.84,6.35,1.2,.24,{size:10,bold:true,color:C.orange});tx(s,"카카오 로그인 → 동네 소식 탐색 → 사진 게시 → 좋아요·댓글",2.08,6.35,9.8,.24,{size:12,bold:true,color:C.green})
}
{
 const s=slide("네 명의 역할 · 기능별 풀스택","김승연 / TEAM","각자 한 기능을 백엔드와 React 화면 양쪽에서 다룹니다");
 const rs=[["김승연","회원 인증","BE OAuth·JWT·인증 API\nFE 로그인·가입 화면",C.orange],["민하연","피드·검색","BE 피드·지역 검색 API\nFE 검색·지역 필터",C.green],["소강민","DB·게시물","BE SQLite·업로드·CRUD\nFE 사진 작성·수정 폼",C.gold],["노경빈","소통·모바일","BE 좋아요·댓글 API\nFE 반응·반응형 화면","68816C"]];
 rs.forEach((r,i)=>card(s,.72+i*3.16,2.14,2.85,3.5,"0"+(i+1),r[0]+" · "+r[1],r[2],r[3]));
 box(s,.78,6.02,11.75,.55,C.sage,C.sage);tx(s,"공통",1,6.17,.75,.18,{size:9,bold:true,color:C.green});tx(s,"API 계약 · 통합 · 코드 리뷰 · 실제 기여 내용은 팀원별 최종 확인",1.9,6.13,10.2,.24,{size:10,color:C.text})
}
{
 const s=slide("김승연 담당 · 인증 백엔드와 화면","김승연 / FULL-STACK","카카오 계정을 서비스 회원으로 연결하는 흐름");
 card(s,.78,2,5.55,3.95,"BACKEND","Express 인증 API","• OAuth state 생성과 콜백 검증\n• 인가 코드로 토큰 교환\n• Kakao 프로필 조회 후 회원 검색/생성\n• JWT를 HttpOnly 쿠키로 발급",C.orange);
 card(s,6.98,2,5.55,3.95,"FRONTEND","React 로그인 경험","• 카카오 로그인 시작 화면 제공\n• 로컬 가입·로그인 폼 연결\n• 인증 사용자 상태를 조회해 화면 갱신\n• 로그인 오류를 사용자에게 안내",C.green);
 tx(s,"보안 기준",.88,6.35,1.15,.22,{size:10,bold:true,color:C.orange});tx(s,"JWT 비밀키는 환경변수로 관리하고, 쿠키는 HttpOnly / SameSite 설정",2.08,6.35,10.2,.22,{size:9.5,color:C.text})
}
{
 const s=slide("SEQUENCE · 카카오 회원가입/로그인","김승연 / AUTH FLOW","OAuth 인가 코드와 state 검증을 거쳐 서비스 세션을 발급");
 const acts=["사용자","React","Express","Kakao","SQLite"],xs=[1.35,3.95,6.55,9.15,11.75];
 acts.forEach((a,i)=>{box(s,xs[i]-.68,2,1.36,.5,i===3?C.peach:C.paper);tx(s,a,xs[i]-.6,2.14,1.2,.2,{size:9,bold:true,align:"center",color:i===3?C.orange:C.green});ln(s,xs[i],2.5,xs[i],6.42,"C8CBC3",.8)});
 const steps=[[0,1,"로그인 선택"],[1,2,"인증 시작 · state 저장"],[2,3,"Kakao 인증 페이지"],[3,2,"code + state 콜백"],[2,2,"state 일치 검증"],[2,3,"토큰·프로필 요청"],[2,4,"회원 조회 또는 생성"],[2,2,"JWT 쿠키 발급"],[2,0,"서비스 화면 이동"]];
 steps.forEach((m,i)=>{const y=2.85+i*.39,x1=xs[m[0]],x2=xs[m[1]];if(m[0]===m[1]){ln(s,x1,y,x1+.4,y,C.orange,.9,true);tx(s,m[2],x1+.45,y-.1,2.15,.18,{size:7.5,color:C.text})}else{ln(s,x1,y,x2,y,C.orange,.9,true);tx(s,m[2],Math.min(x1,x2)+.05,y-.16,Math.abs(x2-x1)-.1,.14,{size:7.2,color:C.text,align:"center"})}});
 tx(s,"실제 카카오 계정 시연 전 REST API 키와 Redirect URI를 Kakao Developers에 등록해야 합니다.",.85,6.65,11.5,.2,{size:8.5,bold:true,color:C.orange})
}

// 민하연 6–10: 피드와 검색
{
 const s=slide("민하연 담당 · 피드와 지역 검색","민하연 / FULL-STACK","주민이 원하는 소식을 빠르게 찾도록 합니다");
 card(s,.78,2,5.55,3.95,"BACKEND","피드·검색 API","• 가게명·소개·태그 검색\n• 지역을 선택 조건으로 전달\n• 게시물과 좋아요·댓글 수 조회\n• 지역별 최신순 피드를 반환",C.green);
 card(s,6.98,2,5.55,3.95,"FRONTEND","검색·지역 탐색 UI","• 검색어 입력과 결과 카드 표시\n• 서울 4개 구 지역 필터 제공\n• 지역 변경 시 피드 갱신\n• 게시물이 없을 때 빈 상태 안내",C.orange);
 tx(s,"대상 지역",.88,6.35,1.15,.22,{size:10,bold:true,color:C.green});tx(s,"서울 종로구 · 중구 · 마포구 · 성동구",2.08,6.35,6,.22,{size:10,bold:true,color:C.text})
}
{
 const s=slide("요구분석 · 소식 탐색의 기준","민하연 / REQUIREMENTS","요구사항을 화면과 API의 완료 기준으로 구체화했습니다");
 tbl(s,.78,2,[1.25,3.15,4,3],["ID","요구사항","처리","완료 기준"],[["FR-03","소식 조회","가게·소개·태그·작성자 정보 표시","카드 피드에서 확인"],["FR-04","검색","가게명·본문·해시태그 검색","조건에 맞는 목록"],["FR-10","지역 피드","서울 4개 구 필터","선택 지역만 표시"],["FR-08","오류 안내","검색 입력·조회 상태 확인","결과에 맞는 안내 표시"]],.72);
 tx(s,"비회원은 탐색할 수 있고, 게시물 반응은 로그인 후 이용합니다.",.86,5.85,11.6,.3,{size:11,bold:true,color:C.green})
}
{
 const s=slide("피드 검색 · 요청부터 카드 표시까지","민하연 / API FLOW","지역과 검색 조건을 API에 전달하고 결과를 화면에 연결");
 const a=[["01","검색 입력","키워드·지역 선택"],["02","API 요청","GET /api/posts?tag=&region="],["03","쿼리 처리","게시물·작성자·반응 조회"],["04","화면 갱신","조건에 맞는 피드 카드"]];
 a.forEach((v,i)=>{const x=.78+i*3.16;card(s,x,2.25,2.8,2.75,v[0],v[1],v[2],i%2?C.green:C.orange);if(i<3)ln(s,x+2.82,3.62,x+3.12,3.62,C.gold,1.4,true)});
 box(s,.82,5.62,11.7,.75,C.sage,C.sage);tx(s,"API 응답",1.05,5.86,1.05,.2,{size:10,bold:true,color:C.green});tx(s,"{ posts: [...], regions: [...] }",2.2,5.84,4.4,.24,{size:11,bold:true,color:C.text});tx(s,"검색 결과가 없으면 빈 상태를 안내합니다.",7,5.85,4.8,.22,{size:9.5,color:C.text})
}
{
 const s=slide("UCASE · 주민의 탐색과 참여","민하연 / USE CASE","사용자 유형에 따라 공개 기능과 로그인 기능을 구분");
 [["비회원 방문자",.9,C.orange],["주민 회원",4.75,C.green],["가게 운영 회원",8.6,C.gold]].forEach(v=>{box(s,v[1],2.05,3.2,.58,C.paper);tx(s,v[0],v[1]+.12,2.21,2.96,.22,{size:11,bold:true,color:v[2],align:"center"})});
 [["소식 조회 / 검색",.9,3.05,C.sage],["지역별 피드",4.75,3.05,C.sage],["좋아요 / 댓글",4.75,4.02,C.peach],["사진 소식 작성",8.6,3.05,C.peach],["내 게시물 관리",8.6,4.02,C.peach],["카카오 로그인",4.75,5,C.pale]].forEach(v=>{box(s,v[1],v[2],3.2,.62,v[3]);tx(s,v[0],v[1]+.12,v[2]+.17,2.96,.25,{size:10,bold:true,align:"center"})});
 tx(s,"탐색은 전체 공개",.95,6.15,2.6,.24,{size:10,bold:true,color:C.green});tx(s,"작성·반응·관리는 로그인 및 작성자 권한 확인",4.65,6.15,6.9,.24,{size:10,bold:true,color:C.orange})
}
{
 const s=slide("화면 연결 · 지역 피드와 검색","민하연 / REACT UI","피드 카드에서 가게·지역·태그·반응 정보를 확인");
 box(s,.8,2,7.5,4.25,C.paper,C.line);sh(s,ST.roundRect,.8,2,7.5,.5,C.ink,C.ink,.08);tx(s,"동네픽     둘러보기     가게 홍보하기",1.05,2.15,6.9,.18,{size:9,color:C.paper,bold:true});
 box(s,1.1,2.82,6.9,.62,C.peach,C.peach);tx(s,"[ 동네 검색어 입력 ]   [ 지역 선택 ▾ ]",1.35,3.02,6.35,.2,{size:10,bold:true,color:C.text});
 box(s,1.1,3.72,6.9,2.12,C.paper,C.line);sh(s,ST.roundRect,1.32,3.95,1.65,1.64,C.sage,C.sage,.08);tx(s,"사진",1.32,4.62,1.65,.25,{size:12,bold:true,color:C.green,align:"center"});tx(s,"오후의 정원",3.25,3.94,3.9,.25,{size:12,bold:true});tx(s,"서울 종로구 · 오늘의 디저트 소식",3.25,4.3,4.1,.22,{size:9,color:C.green,bold:true});tx(s,"#동네카페  #오늘의할인",3.25,4.72,3.9,.22,{size:9,color:C.text});tx(s,"♡ 12    댓글 3",3.25,5.2,3.9,.22,{size:9,color:C.muted});
 card(s,8.75,2,3.75,4.25,"화면 동작","탐색 경험","지역 변경 → 피드 재조회\n키워드 입력 → 검색 결과 표시\n카드에서 지역과 게시물 내용 확인",C.green)
}

// 소강민 11–15: DB·게시물·사진
{
 const s=slide("소강민 담당 · DB와 게시물 구조","소강민 / FULL-STACK","BE: SQLite·게시물 API  ·  FE: React 사진 선택·미리보기 화면");
 const es=[["USERS","id PK\nusername UNIQUE\nkakaoId UNIQUE\npassword · profileImage",.8,C.green],["POSTS","id PK · userId FK\nstoreName · region\nimageUrl · caption · tags",4,C.orange],["COMMENTS","id PK\npostId FK · userId FK\ncontent · createdAt",7.5,"5E7B86"],["LIKES","id PK\npostId FK · userId FK\nUNIQUE(postId,userId)",10,"B28A37"]];
 es.forEach(v=>{box(s,v[2],2.1,2.6,2.25,C.paper);sh(s,ST.rect,v[2],2.1,2.6,.42,v[3]);tx(s,v[0],v[2]+.15,2.2,2.3,.2,{size:10,bold:true,color:C.paper});tx(s,v[1],v[2]+.16,2.78,2.28,1.25,{size:9,color:C.text,valign:"top"})});
 ln(s,3.4,3.15,4,3.15,C.green,1.3);ln(s,6.6,3.15,7.5,3.15,C.orange,1.3);ln(s,6.6,3.68,10,3.68,C.orange,1.3);
 card(s,.9,5,5.5,1.25,"삭제 정책","참조 무결성","게시물 삭제 시 댓글·좋아요 CASCADE",C.green);card(s,6.8,5,5.5,1.25,"키 정책","자동 순번과 중복 방지","AUTOINCREMENT · 좋아요 복합 UNIQUE",C.orange)
}
{
 const s=slide("테이블·데이터 명세 · 게시물 중심","소강민 / DATA DICTIONARY","자료형과 입력 규칙을 API·화면 검증 기준에 맞춥니다");
 tbl(s,.8,2,[1.75,2.05,1.35,3.25,3.25],["논리명","컬럼","자료형","규칙","예시"],[["회원번호","users.id","INTEGER","PK · 자동증가","12"],["카카오 ID","users.kakaoId","TEXT","NULL · UNIQUE","4567890123"],["가게 / 지역","storeName / region","TEXT","필수 · 지역 4종","오후의 정원 / 종로구"],["사진 경로","posts.imageUrl","TEXT","업로드 경로","/uploads/uuid.jpg"],["소개 / 태그","caption / tags","TEXT","필수 · 길이 제한","신메뉴 할인 / #동네카페"]],.59);
 tx(s,"새 DB: 테이블 정의서 → 샘플 INSERT. 기존 DB: 앱 실행 후 region 마이그레이션 적용.",.88,5.8,11.6,.35,{size:9.5,bold:true,color:C.green})
}
{
 const s=slide("사진 업로드 · 검증과 저장","소강민 / UPLOAD","파일 자체와 DB 경로를 분리해 관리합니다");
 [["01","화면","파일 선택·미리보기"],["02","API","로그인·필수값 검사"],["03","검증","MIME·확장자·5MB"],["04","저장","UUID 파일명 생성"],["05","DB","/uploads 경로 기록"]].forEach((v,i)=>{const x=.72+i*2.55;card(s,x,2.25,2.22,2.4,v[0],v[1],v[2],i<2?C.green:C.orange);if(i<4)ln(s,x+2.23,3.48,x+2.5,3.48,C.gold,1.2,true)});
 box(s,.85,5.35,11.65,.8,C.peach,C.peach);tx(s,"DB에는 /uploads/<UUID>.<ext> 경로를 저장하고 실제 파일은 public/uploads에서 제공합니다.",1.1,5.6,11.1,.26,{size:10,bold:true,color:C.text,align:"center"})
}
{
 const s=slide("SEQUENCE · 사진 게시와 지역 피드 반영","소강민 / POST FLOW","검증·파일 저장·DB 기록 뒤 게시물이 피드에 나타납니다");
 const acts=["운영자","React","Express","SQLite","파일 저장소"],xs=[1.15,3.85,6.55,9.25,11.85];acts.forEach((a,i)=>{box(s,xs[i]-.65,2,1.3,.5,i===4?C.peach:C.paper);tx(s,a,xs[i]-.58,2.14,1.16,.2,{size:8.5,bold:true,color:i===4?C.orange:C.green,align:"center"});ln(s,xs[i],2.5,xs[i],6.3,"C8CBC3",.8)});
 const ms=[[0,1,"지역·본문·사진 입력"],[1,2,"multipart POST + 쿠키"],[2,2,"인증·필수값·파일 검증"],[2,4,"UUID 파일 저장"],[2,3,"게시물 + 사진 경로 INSERT"],[3,2,"생성 ID 반환"],[2,1,"201 Created"],[1,2,"GET /api/posts?region=..."],[2,3,"지역별 게시물 조회"],[2,1,"새 게시물 카드 표시"]];ms.forEach((m,i)=>{const y=2.85+i*.32,x1=xs[m[0]],x2=xs[m[1]];if(m[0]===m[1]){ln(s,x1,y,x1+.38,y,C.green,.9,true);tx(s,m[2],x1+.43,y-.1,2.2,.17,{size:7.3,color:C.text})}else{ln(s,x1,y,x2,y,C.orange,.9,true);tx(s,m[2],Math.min(x1,x2)+.04,y-.16,Math.abs(x2-x1)-.08,.14,{size:7.2,color:C.text,align:"center"})}})
}
{
 const s=slide("작성자 전용 게시물 관리","소강민 / CRUD","수정·삭제 요청은 서버에서 작성자 권한을 확인합니다");
 card(s,.8,2.05,3.72,3.6,"수정","PATCH /api/posts/:id","작성자 확인 → 본문·지역 갱신 → 사진을 바꾸면 새 파일 저장 후 이전 파일 정리",C.green);
 card(s,4.82,2.05,3.72,3.6,"삭제","DELETE /api/posts/:id","작성자 확인 → 게시물 삭제 → 댓글·좋아요 CASCADE → 업로드 사진 정리",C.orange);
 card(s,8.85,2.05,3.72,3.6,"권한","403 / 404 처리","다른 회원의 게시물은 변경 불가. 없는 게시물은 찾을 수 없음으로 응답.",C.gold);
 tx(s,"다음은 좋아요·댓글과 모바일 화면을 노경빈 팀원이 설명하겠습니다.",.9,6.15,11.5,.28,{size:11,bold:true,color:C.green,align:"center"})
}

// 노경빈 16–20: 상호작용·모바일·결과
{
 const s=slide("노경빈 담당 · 소통 기능과 모바일","노경빈 / FULL-STACK","주민 반응 기능을 백엔드와 모바일 화면으로 연결");
 card(s,.78,2,5.55,3.95,"BACKEND","좋아요·댓글 API","• 로그인 회원인지 확인\n• 좋아요 중복 방지와 토글 처리\n• 댓글 1~500자 검증\n• 게시물별 반응 수 갱신",C.green);
 card(s,6.98,2,5.55,3.95,"FRONTEND","반응·모바일 UI","• 카드에서 좋아요·댓글 조작\n• 등록 후 목록과 개수 갱신\n• 터치하기 쉬운 버튼과 폼\n• 모바일 메뉴와 반응형 레이아웃",C.orange)
}
{
 const s=slide("상호작용 데이터와 기능 명세","노경빈 / INTERACTIONS","좋아요와 댓글의 입력·제약·응답을 정의합니다");
 tbl(s,.82,2,[2,2.6,3.6,3.7],["기능","입력","백엔드 처리","화면 결과"],[["좋아요","게시물 ID","회원 인증 · 중복 확인 · 토글","상태와 개수 갱신"],["댓글","게시물 ID · 내용","1~500자 검증 후 저장","댓글 목록 표시"],["로그아웃","세션 쿠키","쿠키 만료 처리","비회원 상태로 전환"]],.78);
 box(s,.9,5.45,11.5,.65,C.sage,C.sage);tx(s,"API 예시",1.12,5.67,1,.2,{size:9,bold:true,color:C.green});tx(s,"POST /api/posts/:id/like  ·  POST /api/posts/:id/comments",2.25,5.65,9.7,.22,{size:10,bold:true,color:C.text})
}
{
 const s=slide("모바일 화면 · 탐색과 반응","노경빈 / MOBILE UI","작은 화면에서도 피드와 주요 조작을 이어갑니다");
 box(s,.85,1.95,5.25,4.55,C.paper,C.line);sh(s,ST.roundRect,.85,1.95,5.25,.48,C.ink,C.ink,.08);tx(s,"동네픽   둘러보기   소식 작성",1.08,2.1,4.75,.18,{size:8.5,bold:true,color:C.paper});
 box(s,1.12,2.75,4.7,.62,C.peach,C.peach);tx(s,"검색어 입력       지역 선택",1.3,2.95,4.3,.2,{size:9,bold:true,color:C.text});
 box(s,1.12,3.62,4.7,2.15,C.paper,C.line);sh(s,ST.roundRect,1.32,3.84,1.42,1.7,C.sage,C.sage,.08);tx(s,"사진",1.32,4.52,1.42,.24,{size:11,bold:true,color:C.green,align:"center"});tx(s,"오후의 정원",2.98,3.85,2.55,.22,{size:10,bold:true});tx(s,"서울 종로구 · 디저트 소식",2.98,4.2,2.55,.2,{size:8.5,color:C.green});tx(s,"#동네카페  #오늘의할인",2.98,4.62,2.55,.2,{size:8,color:C.text});tx(s,"♡ 좋아요    댓글 보기",2.98,5.08,2.55,.2,{size:8,bold:true,color:C.orange});
 card(s,6.65,2.02,5.7,1.25,"반응형","320px 이상 대응","카드와 입력 폼을 작은 화면에 맞게 배치",C.green);card(s,6.65,3.55,5.7,1.25,"접근성","터치·입력 고려","버튼 크기, 라벨, 오류 안내를 고려",C.orange);card(s,6.65,5.08,5.7,1.25,"탐색","하단 내비게이션","홈·검색·작성·내 정보 메뉴",C.gold)
}
{
 const s=slide("구현 결과와 발표 전 점검","노경빈 / RESULTS","설계 산출물과 주요 기능을 하나의 시연 흐름으로 정리");
 [["01","설계","요구분석 · DB · 명세 · UCASE · SEQUENCE"],["02","기능","인증 · 검색 · 업로드 · CRUD · 좋아요·댓글"],["03","화면","모바일 반응형 · 빌드 확인 · PPT/SQL"]].forEach((v,i)=>card(s,.82,1.95+i*1.18,7.1,.92,v[0],v[1],v[2],i===1?C.orange:C.green));
 box(s,8.35,1.95,4.05,4.55,C.ink,C.ink);tx(s,"시연 체크",8.68,2.25,3.3,.32,{size:16,bold:true,color:C.paper});["JWT_SECRET .env 설정","카카오 REST 키 등록","Redirect URI 일치","모바일 사진 선택","작성자 권한·반응 확인"].forEach((v,i)=>{dot(s,8.72,2.94+i*.58,.14,C.gold);tx(s,v,9.02,2.91+i*.58,3,.2,{size:9.5,color:C.paper})});
 tx(s,"카카오 실계정 로그인은 콘솔 키와 Redirect URI 설정 후 최종 확인합니다.",.9,6.65,11.4,.2,{size:8.5,bold:true,color:C.orange})
}
{
 const s=slide("자체 평가와 다음 단계","노경빈 / CLOSING","과제 범위를 구현하고 실제 서비스 확장 방향을 제안합니다");
 card(s,.82,2,5.55,3.9,"이번 결과","과제 범위 구현","• 요구사항·API·화면을 연결\n• 네 명이 BE·FE 역할을 나눠 구성\n• 모바일에서 탐색과 반응 제공",C.green);
 card(s,6.95,2,5.55,3.9,"향후 개선","서비스 확장","• 지도·반경 기반 검색\n• 가게 프로필·영업시간\n• 신고·관리자 검토\n• 개인정보 안내·HTTPS·백업",C.orange);
 tx(s,"이상으로 발표를 마치겠습니다. 감사합니다.",.95,6.35,11.4,.34,{size:17,bold:true,color:C.green,align:"center"})
}
const outDir=path.join(__dirname,"..","deliverables");fs.mkdirSync(outDir,{recursive:true});
const outFile=path.join(outDir,"동네픽_프로젝트_결과보고서_역할별발표본.pptx");
pptx.writeFile({fileName:outFile}).then(()=>console.log("Created "+outFile)).catch(e=>{console.error(e);process.exitCode=1});
