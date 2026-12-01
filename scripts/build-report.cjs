const pptxgen = require("pptxgenjs");
const path = require("node:path");
const fs = require("node:fs");

const pptx = new pptxgen();
pptx.layout = "LAYOUT_WIDE";
pptx.author = "동네픽 프로젝트 팀";
pptx.subject = "프로젝트 결과보고서, DB 명세서 및 기능 설계";
pptx.title = "동네픽 프로젝트 결과보고서";
pptx.company = "동네픽 팀 프로젝트";
pptx.lang = "ko-KR";
pptx.theme = { headFontFace: "맑은 고딕", bodyFontFace: "맑은 고딕", lang: "ko-KR" };
pptx.defineLayout({ name: "DONGNE_WIDE", width: 13.333, height: 7.5 });
pptx.layout = "DONGNE_WIDE";
pptx.margin = 0;

const W = 13.333, H = 7.5;
const C = {
  bg: "FAF8F2", paper: "FFFFFF", ink: "29372F", green: "496653", green2: "68816C",
  orange: "E47852", peach: "F8E9DF", sage: "E8EEE6", gold: "E4BE6B",
  text: "4D554F", muted: "858A81", line: "E6E3DB", pale: "F2F0E9", blue: "DCE8EB",
};
const FONT = "맑은 고딕";
const ST = pptx.ShapeType;

function rect(slide, x, y, w, h, fill, opts = {}) {
  slide.addShape(opts.radius ? ST.roundRect : ST.rect, {
    x, y, w, h, rectRadius: opts.radius || 0.1,
    fill: { color: fill, transparency: opts.transparency || 0 },
    line: { color: opts.line || fill, transparency: opts.line ? 0 : 100, width: opts.lineWidth || 0.5 },
    radius: opts.radius,
  });
}
function txt(slide, value, x, y, w, h, opts = {}) {
  slide.addText(String(value), {
    x, y, w, h, fontFace: opts.fontFace || FONT, fontSize: opts.size || 13,
    color: opts.color || C.ink, bold: opts.bold || false,
    margin: opts.margin === undefined ? 0 : opts.margin,
    breakLine: false, valign: opts.valign || "mid", align: opts.align || "left",
    paraSpaceAfterPt: opts.paraSpaceAfterPt || 0,
    charSpacing: opts.charSpacing || 0,
    bullet: opts.bullet,
    fit: "shrink", transparency: opts.transparency || 0,
    isTextBox: true,
  });
}
function line(slide, x1, y1, x2, y2, color = C.line, width = 1, arrow = false) {
  const x = Math.min(x1, x2), y = Math.min(y1, y2);
  slide.addShape(ST.line, {
    x, y, w: Math.abs(x2 - x1), h: Math.abs(y2 - y1),
    flipH: x2 < x1, flipV: y2 < y1,
    line: { color, width, endArrowType: arrow ? "triangle" : "none" },
  });
}
function circle(slide, x, y, d, fill, lineColor = fill) {
  slide.addShape(ST.ellipse, { x, y, w: d, h: d, fill: { color: fill }, line: { color: lineColor, transparency: lineColor === fill ? 100 : 0 } });
}
function card(slide, x, y, w, h, fill = C.paper, stroke = C.line) {
  slide.addShape(ST.roundRect, { x, y, w, h, rectRadius: 0.12, fill: { color: fill }, line: { color: stroke, width: 0.8 } });
}
function header(slide, title, section, page, subtitle = "") {
  slide.background = { color: C.bg };
  circle(slide, 0.52, 0.28, 0.28, C.orange);
  txt(slide, "동", 0.52, 0.28, 0.28, 0.28, { size: 10, bold: true, color: C.paper, align: "center" });
  txt(slide, "DONGNEPICK  /  PROJECT REPORT", 0.9, 0.3, 4.2, 0.18, { size: 8, color: C.muted, bold: true, charSpacing: 1.1 });
  txt(slide, section.toUpperCase(), 10.6, 0.3, 2.2, 0.18, { size: 8, color: C.orange, bold: true, align: "right", charSpacing: 1 });
  txt(slide, title, 0.55, 0.72, 11.9, 0.48, { size: 25, bold: true, color: C.ink });
  if (subtitle) txt(slide, subtitle, 0.57, 1.25, 11.8, 0.25, { size: 10, color: C.muted });
  line(slide, 0.55, 1.62, 12.78, 1.62, C.line, 1);
  txt(slide, "동네픽  ·  팀별 프로젝트 결과보고서", 0.56, 7.18, 6, 0.16, { size: 7.5, color: C.muted });
  txt(slide, String(page).padStart(2, "0"), 12.1, 7.15, 0.65, 0.2, { size: 9, color: C.orange, bold: true, align: "right" });
}
function pill(slide, value, x, y, w, fill = C.sage, color = C.green) {
  rect(slide, x, y, w, 0.28, fill, { radius: 0.08 });
  txt(slide, value, x + 0.06, y + 0.01, w - 0.12, 0.24, { size: 8, color, bold: true, align: "center" });
}
function drawTable(slide, x, y, widths, headers, rows, opts = {}) {
  const totalW = widths.reduce((a, b) => a + b, 0);
  const headH = opts.headH || 0.42;
  const rowH = opts.rowH || 0.48;
  let cx = x;
  headers.forEach((h, i) => {
    rect(slide, cx, y, widths[i], headH, opts.headerFill || C.green, { line: C.green });
    txt(slide, h, cx + 0.09, y + 0.03, widths[i] - 0.18, headH - 0.06, { size: opts.headSize || 9, color: C.paper, bold: true, align: opts.align?.[i] || "left" });
    cx += widths[i];
  });
  rows.forEach((row, ri) => {
    let px = x;
    const yy = y + headH + ri * rowH;
    row.forEach((cell, ci) => {
      const fill = ri % 2 === 0 ? C.paper : "F5F4EE";
      rect(slide, px, yy, widths[ci], rowH, fill, { line: C.line, lineWidth: 0.5 });
      txt(slide, cell, px + 0.09, yy + 0.035, widths[ci] - 0.18, rowH - 0.07, {
        size: opts.rowSize || 8.5, color: ci === 0 ? C.ink : C.text,
        bold: ci === 0, valign: opts.valign || "mid", align: opts.align?.[ci] || "left",
      });
      px += widths[ci];
    });
  });
  return { width: totalW, height: headH + rows.length * rowH };
}
function infoCard(slide, x, y, w, h, num, title, body, accent = C.orange) {
  card(slide, x, y, w, h, C.paper, C.line);
  rect(slide, x, y, 0.07, h, accent);
  txt(slide, num, x + 0.22, y + 0.17, 0.42, 0.26, { size: 11, bold: true, color: accent });
  txt(slide, title, x + 0.72, y + 0.15, w - 0.95, 0.3, { size: 13, bold: true });
  txt(slide, body, x + 0.22, y + 0.57, w - 0.44, h - 0.7, { size: 9.5, color: C.text, valign: "top" });
}
function drawEntity(slide, x, y, w, h, name, fields, accent) {
  card(slide, x, y, w, h, C.paper, C.line);
  rect(slide, x, y, w, 0.38, accent);
  txt(slide, name, x + 0.14, y + 0.06, w - 0.28, 0.24, { size: 11, color: C.paper, bold: true });
  fields.forEach((f, i) => {
    const yy = y + 0.5 + i * 0.3;
    if (f.key) pill(slide, f.key, x + 0.13, yy + 0.01, 0.34, f.key === "PK" ? C.peach : C.sage, f.key === "PK" ? C.orange : C.green);
    txt(slide, f.name, x + 0.55, yy, w - 0.68, 0.22, { size: 8.8, color: f.key ? C.ink : C.text, bold: f.key === "PK" });
  });
}
function slide() { return pptx.addSlide(); }

// 01 — Cover
{
  const s = slide(); s.background = { color: C.ink };
  rect(s, 0, 0, W, H, C.ink);
  circle(s, 8.4, 0.4, 4.2, "35493D");
  circle(s, 9.45, 1.48, 2.15, C.gold);
  circle(s, 10.55, 3.75, 1.2, C.orange);
  rect(s, 8.35, 4.55, 3.55, 1.85, "EDE8D9", { radius: 0.08 });
  rect(s, 8.12, 4.2, 4.0, 0.5, C.orange, { radius: 0.08 });
  for (let i = 0; i < 5; i++) rect(s, 8.18 + i * 0.78, 4.2, 0.39, 0.5, i % 2 ? C.gold : C.paper, { radius: 0.06 });
  rect(s, 8.75, 5.28, 0.78, 1.12, C.green, { radius: 0.04 });
  rect(s, 9.75, 5.1, 1.62, 0.98, "D4DED1", { radius: 0.04 });
  txt(s, "DONGNEPICK  ·  LOCAL SNS", 0.78, 0.68, 4.8, 0.24, { size: 10, color: C.gold, bold: true, charSpacing: 1.8 });
  rect(s, 0.78, 1.25, 0.57, 0.57, C.orange, { radius: 0.14 });
  txt(s, "동", 0.78, 1.27, 0.57, 0.52, { size: 25, color: C.paper, bold: true, align: "center" });
  txt(s, "프로젝트 결과보고서", 0.8, 2.25, 6.8, 0.45, { size: 18, color: "D9DFD7", bold: true });
  txt(s, "동네픽", 0.75, 2.78, 7, 1.15, { size: 59, color: C.paper, bold: true });
  txt(s, "가까운 가게의 좋은 소식을\n이웃과 나누는 모바일 SNS", 0.83, 4.08, 6.6, 0.95, { size: 21, color: "D9DFD7", valign: "top" });
  line(s, 0.82, 5.55, 6.7, 5.55, "607365", 1.2);
  txt(s, "Node.js  ·  React  ·  SQLite  ·  Kakao OAuth", 0.84, 5.78, 6.3, 0.3, { size: 11, color: C.gold, bold: true });
  txt(s, "TEAM PROJECT Ⅲ   /   48 HOURS", 0.84, 6.72, 5.6, 0.2, { size: 8.5, color: "C1C9C0", charSpacing: 1 });
  txt(s, "4인 팀 역할 분담안 포함", 9.0, 6.65, 3.1, 0.22, { size: 8.5, color: C.ink, bold: true, align: "center" });
}

// 02 — Contents
{
  const s = slide(); header(s, "목차", "Contents", 2, "48시간 프로젝트의 설계부터 구현 결과까지 한눈에 정리합니다.");
  const items = [
    ["01", "프로젝트 개요", "목표 · 문제 정의 · 기대효과"], ["02", "팀 구성 및 역할", "4개 역할 트랙"],
    ["03", "수행 절차와 개발환경", "48시간 계획 · 기술 구성"], ["04", "DB 설계와 명세", "ERD · 테이블 · 데이터 사전"],
    ["05", "UCASE / SEQUENCE", "인증 · 게시물 흐름"], ["06", "기능 구현과 결과", "React 화면 · API · 모바일"],
  ];
  items.forEach((it, i) => {
    const col = i % 2, row = Math.floor(i / 2), x = 0.65 + col * 6.1, y = 1.95 + row * 1.42;
    infoCard(s, x, y, 5.75, 1.12, it[0], it[1], it[2], i % 2 ? C.green : C.orange);
  });
  pill(s, "PROJECT SCOPE", 0.72, 6.45, 1.32, C.peach, C.orange);
  txt(s, "회원 인증  →  동네 소식 탐색  →  게시물·반응  →  모바일 사용", 2.18, 6.44, 8.7, 0.27, { size: 11, bold: true, color: C.green });
}

// 03 — Overview
{
  const s = slide(); header(s, "프로젝트 개요", "01  Overview", 3, "동네 가게의 홍보 콘텐츠와 주민의 발견 경험을 연결하는 지역 기반 SNS");
  card(s, 0.65, 1.9, 4.15, 4.72, C.ink, C.ink);
  txt(s, "WHY  LOCAL?", 0.95, 2.23, 2.5, 0.22, { size: 9, color: C.gold, bold: true, charSpacing: 1.4 });
  txt(s, "좋은 가게 소식이\n가까운 이웃에게\n잘 닿도록", 0.94, 2.75, 3.4, 1.55, { size: 26, color: C.paper, bold: true, valign: "top" });
  txt(s, "가게의 이벤트와 혜택은 여러 채널에 흩어지고, 주민은 내 주변의 새로운 정보를 찾기 어렵습니다.", 0.96, 4.62, 3.3, 0.85, { size: 11, color: "D8DDD5", valign: "top" });
  pill(s, "홍보와 발견을 한 곳에", 0.97, 5.8, 1.9, "3F5447", C.gold);
  infoCard(s, 5.12, 1.9, 3.52, 2.05, "01", "기획 목표", "가게 소식 작성과 지역 피드 탐색을 단순하게 연결", C.orange);
  infoCard(s, 8.86, 1.9, 3.81, 2.05, "02", "핵심 사용자", "홍보가 필요한 소상공인과 가까운 가게를 찾는 주민", C.green);
  infoCard(s, 5.12, 4.25, 3.52, 2.05, "03", "핵심 가치", "해시태그 검색, 좋아요, 댓글로 소식에 참여", C.gold);
  infoCard(s, 8.86, 4.25, 3.81, 2.05, "04", "기대 효과", "저비용 홍보 접점과 동네 단골 관계 형성 지원", C.orange);
}

// 04 — Team roles
{
  const s = slide(); header(s, "팀 구성 및 역할 분담", "02  Team", 4, "네 명 모두 기능별 백엔드와 React 화면을 함께 구현하고 통합·리뷰를 공동 진행합니다.");
  const roles = [
    ["김승연", "풀스택 · 회원 인증", "BE: OAuth·JWT·인증 API\nFE: React 가입/로그인 UI\n공통: 요구사항·통합 리뷰", C.orange],
    ["민하연", "풀스택 · 피드/검색", "BE: 피드·검색 API/쿼리\nFE: React 피드·검색 UI\n공통: API 계약·통합 리뷰", C.green],
    ["소강민", "풀스택 · 게시물", "BE: SQLite·게시물 CRUD\nFE: React 소식 작성 폼\n공통: DB·기능 문서 리뷰", C.gold],
    ["노경빈", "풀스택 · 소통/모바일", "BE: 좋아요·댓글 API\nFE: React 반응·모바일 UI\n공통: 반응형 QA·통합 리뷰", "78918A"],
  ];
  roles.forEach((r, i) => {
    const x = 0.67 + i * 3.14;
    card(s, x, 2.12, 2.82, 3.55, C.paper, C.line);
    circle(s, x + 0.2, 2.37, 0.58, r[3]);
    txt(s, String(i + 1).padStart(2, "0"), x + 0.2, 2.48, 0.58, 0.25, { size: 11, bold: true, color: C.paper, align: "center" });
    txt(s, r[0], x + 0.22, 3.15, 2.35, 0.2, { size: 8, bold: true, color: C.muted, charSpacing: 1 });
    txt(s, r[1], x + 0.22, 3.5, 2.4, 0.38, { size: 13, bold: true });
    line(s, x + 0.22, 4.04, x + 2.57, 4.04, C.line, 1);
    txt(s, r[2], x + 0.22, 4.25, 2.38, 1.12, { size: 10, color: C.text, valign: "top", breakLine: true });
  });
  rect(s, 0.7, 6.05, 11.9, 0.52, C.sage, { radius: 0.1 });
  txt(s, "협업 원칙", 0.92, 6.18, 1, 0.18, { size: 9, color: C.green, bold: true });
  txt(s, "전원 백엔드 API와 React 화면을 함께 구현하고, 코드 리뷰·통합·시연을 공동 수행", 2.02, 6.14, 9.8, 0.25, { size: 10, color: C.text });
}

// 05 — 48 hour plan
{
  const s = slide(); header(s, "프로젝트 수행 절차 및 방법", "03  Process", 5, "전체 48시간을 분석·설계·구현·점검·발표 준비로 나눈 실행 계획");
  const phases = [
    ["01", "요구분석", "0–4h", "사용자·문제\n기능 범위", C.orange],
    ["02", "DB / UX 설계", "4–8h", "ERD·UCASE\n화면·API 정의", C.gold],
    ["03", "기반 구현", "8–20h", "Express·SQLite\n인증·React 틀", C.green],
    ["04", "기능 완성", "20–36h", "피드·검색·좋아요\n댓글·모바일", C.green2],
    ["05", "정리·발표", "36–48h", "통합 점검·보완\n문서·시연", C.orange],
  ];
  line(s, 1.25, 3.11, 11.95, 3.11, "D8D4C9", 2);
  phases.forEach((p, i) => {
    const cx = 1.28 + i * 2.68;
    circle(s, cx - 0.24, 2.87, 0.48, p[4]);
    txt(s, p[0], cx - 0.24, 2.98, 0.48, 0.21, { size: 9, color: C.paper, bold: true, align: "center" });
    txt(s, p[2], cx - 0.68, 2.15, 1.36, 0.26, { size: 12, color: p[4], bold: true, align: "center" });
    card(s, cx - 1.02, 3.64, 2.04, 1.58, C.paper, C.line);
    txt(s, p[1], cx - 0.88, 3.87, 1.76, 0.3, { size: 11, bold: true, align: "center" });
    txt(s, p[3], cx - 0.88, 4.3, 1.76, 0.62, { size: 9, color: C.text, align: "center", valign: "top" });
  });
  pill(s, "48 HOURS", 0.8, 5.82, 1.15, C.peach, C.orange);
  txt(s, "각 단계에 산출물과 검토 시점을 두어 범위가 커지는 것을 방지", 2.15, 5.84, 8.6, 0.22, { size: 11, color: C.text, bold: true });
  txt(s, "※ 일정은 48시간 과제 기준 제안안", 9.62, 6.56, 2.85, 0.18, { size: 8, color: C.muted, align: "right" });
}

// 06 — Stack and architecture
{
  const s = slide(); header(s, "개발환경 및 서비스 구조", "03  Stack", 6, "React SPA와 Express API를 분리하고, SQLite와 Kakao OAuth를 연결");
  const nodes = [
    ["사용자", "모바일 / PC 브라우저", 0.72, 2.32, 2.1, C.peach, C.orange],
    ["React + Vite", "화면 · 상태 · API 요청", 3.35, 2.32, 2.25, C.sage, C.green],
    ["Node.js + Express", "REST API · JWT 쿠키", 6.25, 2.32, 2.45, C.blue, "5E7B86"],
    ["SQLite", "회원 · 게시물 · 반응", 9.35, 2.32, 2.2, "F5EEDB", "B28A37"],
  ];
  nodes.forEach((n) => { card(s, n[2], n[3], n[4], 1.12, n[5], n[6]); txt(s, n[0], n[2] + 0.12, n[3] + 0.2, n[4] - 0.24, 0.3, { size: 14, bold: true, align: "center" }); txt(s, n[1], n[2] + 0.12, n[3] + 0.63, n[4] - 0.24, 0.22, { size: 8.5, color: C.text, align: "center" }); });
  line(s, 2.84, 2.88, 3.28, 2.88, C.orange, 1.5, true); line(s, 5.62, 2.88, 6.18, 2.88, C.green, 1.5, true); line(s, 8.72, 2.88, 9.28, 2.88, "B28A37", 1.5, true);
  card(s, 5.98, 4.25, 2.4, 1.08, C.paper, C.line);
  txt(s, "Kakao OAuth", 6.18, 4.45, 2.0, 0.28, { size: 13, bold: true, color: C.ink, align: "center" });
  txt(s, "인가 코드 · 사용자 프로필", 6.14, 4.83, 2.1, 0.2, { size: 8, color: C.muted, align: "center" });
  line(s, 7.48, 3.48, 7.48, 4.18, C.orange, 1.4, true);
  card(s, 9.08, 4.25, 2.42, 1.08, C.paper, C.line);
  txt(s, "이미지 저장소", 9.25, 4.45, 2.08, 0.28, { size: 12, bold: true, color: C.ink, align: "center" });
  txt(s, "public/uploads · 최대 5MB", 9.2, 4.83, 2.18, 0.2, { size: 8, color: C.muted, align: "center" });
  line(s, 7.48, 3.48, 9.08, 4.55, C.green, 1.2, true);
  pill(s, "RUNTIME", 0.82, 5.88, 1.1, C.peach, C.orange);
  txt(s, "Node.js 22.5+  /  Express 4  /  React 18  /  Vite 5  /  SQLite (node:sqlite)", 2.12, 5.89, 9.7, 0.24, { size: 10, bold: true, color: C.text });
  txt(s, "카카오 REST API 키·Redirect URI는 .env와 Kakao Developers 콘솔에서 별도 설정", 2.12, 6.26, 9.8, 0.22, { size: 9, color: C.muted });
}

// 07 — ERD
{
  const s = slide(); header(s, "DB 설계 · ERD", "04  Database", 7, "4개 핵심 엔티티와 외래키·삭제 정책을 정의했습니다.");
  drawEntity(s, 0.7, 2.02, 2.55, 2.7, "USERS  ·  회원", [{name:"id",key:"PK"},{name:"username",key:"UK"},{name:"password"},{name:"kakaoId",key:"UK"},{name:"profileImage"},{name:"createdAt"}], C.green);
  drawEntity(s, 4.08, 2.02, 2.55, 2.7, "POSTS  ·  소식", [{name:"id",key:"PK"},{name:"userId",key:"FK"},{name:"storeName / region"},{name:"imageUrl"},{name:"caption / tags"},{name:"createdAt"}], C.orange);
  drawEntity(s, 8.02, 1.92, 2.1, 2.42, "COMMENTS", [{name:"id",key:"PK"},{name:"postId",key:"FK"},{name:"userId",key:"FK"},{name:"content"},{name:"createdAt"}], "5E7B86");
  drawEntity(s, 10.72, 1.92, 2.1, 2.42, "LIKES", [{name:"id",key:"PK"},{name:"postId",key:"FK"},{name:"userId",key:"FK"},{name:"createdAt"},{name:"UNIQUE pair"}], "B28A37");
  line(s, 3.25, 2.82, 4.02, 2.82, C.green, 1.7); txt(s, "1 : N", 3.34, 2.55, 0.57, 0.18, { size: 8, color: C.green, bold: true, align: "center" });
  line(s, 6.63, 2.84, 7.94, 2.84, C.orange, 1.7); line(s, 6.63, 3.72, 10.65, 3.72, C.orange, 1.7);
  txt(s, "1 : N", 7.0, 2.57, 0.6, 0.18, { size: 8, color: C.orange, bold: true, align: "center" });
  card(s, 0.78, 5.25, 5.7, 1.05, C.sage, C.sage);
  txt(s, "참조 무결성", 1.0, 5.47, 1.4, 0.24, { size: 11, bold: true, color: C.green });
  txt(s, "게시물 삭제 → 댓글/좋아요 CASCADE\n회원 삭제 → 게시물 작성자 NULL, 반응 데이터 CASCADE", 2.48, 5.38, 3.72, 0.58, { size: 9, color: C.text });
  card(s, 6.78, 5.25, 5.76, 1.05, C.peach, C.peach);
  txt(s, "순번 / UNIQUE", 7.0, 5.47, 1.5, 0.24, { size: 11, bold: true, color: C.orange });
  txt(s, "PK: INTEGER AUTOINCREMENT\n좋아요 (postId, userId) 복합 UNIQUE", 8.57, 5.38, 3.65, 0.58, { size: 9, color: C.text });
}

// 08 — Table specification
{
  const s = slide(); header(s, "테이블 명세서", "04  Database", 8, "테이블별 목적, 키, 관계 및 데이터 보존 정책");
  const rows = [
    ["USERS", "회원 / 로그인 식별자", "id (PK, 자동증가)\nusername UNIQUE\nkakaoId UNIQUE", "password, profileImage, createdAt", "SNS 계정과 로컬 계정을 한 사용자 테이블로 관리"],
    ["POSTS", "가게 홍보 게시물", "id (PK)\nuserId (FK → USERS)", "storeName, region, imageUrl, caption, tags, createdAt", "작성자 NULL; 수정/삭제는 작성자만"],
    ["COMMENTS", "게시물 댓글", "id (PK)\npostId (FK), userId (FK)", "content, createdAt", "게시물/회원 삭제 시 CASCADE"],
    ["LIKES", "게시물 반응", "id (PK)\npostId (FK), userId (FK)", "createdAt", "(postId, userId) 복합 UNIQUE; 삭제 시 CASCADE"],
  ];
  drawTable(s, 0.68, 2.03, [1.45, 2.15, 2.55, 2.65, 3.13], ["테이블", "목적", "PK / FK", "주요 컬럼", "제약·삭제 규칙"], rows, { rowH: 0.83, headH: 0.43, rowSize: 8.3, headSize: 9 });
  pill(s, "DATABASE", 0.76, 5.98, 1.12, C.sage, C.green);
  txt(s, "SQLite  ·  config/data/contacts.sqlite  ·  UTF-8  ·  PRAGMA foreign_keys = ON", 2.05, 6.0, 9.5, 0.2, { size: 10, color: C.text, bold: true });
  txt(s, "기존 DB 경로와 회원 데이터를 유지하며 Kakao 식별자 컬럼만 비파괴 추가", 2.05, 6.3, 9.6, 0.2, { size: 8.5, color: C.muted });
}

// 09 — Dictionary users/posts
{
  const s = slide(); header(s, "데이터 명세서 · 회원과 게시물", "04  Data Dictionary", 9, "주요 필드의 논리명, 물리명, 자료형, 제약 조건과 예시");
  const userRows = [
    ["회원번호", "users.id", "INTEGER", "PK · 자동증가", "12"],
    ["닉네임", "users.username", "TEXT", "필수 · UNIQUE · 로컬 2~30자", "동네산책"],
    ["비밀번호", "users.password", "TEXT", "로컬은 bcrypt 해시", "$2a$…"],
    ["카카오ID", "users.kakaoId", "TEXT", "NULL 허용 · UNIQUE", "4567890123"],
    ["프로필 사진", "users.profileImage", "TEXT", "NULL 허용 URL", "https://…"],
    ["가입시각", "users.createdAt", "TEXT", "UTC · DB 기본값", "2026-11-30 12:00:00"],
  ];
  drawTable(s, 0.67, 1.92, [1.45, 2.4, 1.25, 4.55, 2.15], ["논리명", "물리명", "타입", "규칙", "예시"], userRows, { rowH: 0.35, headH: 0.38, rowSize: 7.7, headSize: 8.5 });
  txt(s, "POSTS  ·  동네 소식", 0.72, 4.65, 3.3, 0.25, { size: 13, bold: true, color: C.green });
  const postRows = [
    ["게시물번호", "posts.id", "INTEGER", "PK · 자동증가", "31"],
    ["작성회원번호", "posts.userId", "INTEGER", "FK · 삭제 시 NULL", "12 / NULL"],
    ["가게명 / 지역", "storeName / region", "TEXT", "필수 · 지역 4종", "오후의 정원 / 종로구"],
    ["사진경로", "posts.imageUrl", "TEXT", "JPG/PNG/WEBP · 5MB 이하", "/uploads/uuid.jpg"],
    ["소개글 / 태그", "caption / tags", "TEXT", "필수 · 1,000 / 200자", "신메뉴 할인 / #동네카페"],
    ["작성시각", "posts.createdAt", "TEXT", "UTC · DB 기본값", "2026-11-30 12:00:00"],
  ];
  drawTable(s, 0.67, 4.98, [1.45, 2.4, 1.25, 4.55, 2.15], ["논리명", "물리명", "타입", "규칙", "예시"], postRows, { rowH: 0.27, headH: 0.32, rowSize: 7, headSize: 8 });
}

// 10 — Dictionary interactions/API
{
  const s = slide(); header(s, "데이터 명세서 · 상호작용과 API", "04  Data Dictionary", 10, "게시물 반응 데이터와 주요 API 입·출력 계약");
  const rows = [
    ["댓글번호", "comments.id", "INTEGER", "PK · 자동증가"],
    ["댓글대상 / 작성자", "postId / userId", "INTEGER", "필수 FK · 대상/회원 삭제 시 CASCADE"],
    ["댓글내용", "comments.content", "TEXT", "필수 · trim · 1~500자"],
    ["좋아요 번호", "likes.id", "INTEGER", "PK · 자동증가"],
    ["좋아요 대상/회원", "postId + userId", "INTEGER pair", "FK · 복합 UNIQUE"],
    ["생성시각", "createdAt", "TEXT", "UTC datetime 기본값"],
  ];
  drawTable(s, 0.68, 1.92, [1.85, 3.0, 1.7, 5.3], ["논리명", "물리명", "타입", "규칙"], rows, { rowH: 0.39, headH: 0.4, rowSize: 8.2, headSize: 8.8 });
  txt(s, "API CONTRACT", 0.73, 4.7, 2.3, 0.23, { size: 10, color: C.orange, bold: true, charSpacing: 1 });
  const apiRows = [
    ["인증", "POST /auth/register, /auth/login", "JWT 쿠키 · 입력/인증 오류 JSON"],
    ["Kakao", "GET /auth/kakao → callback", "state 검증 후 계정 연결"],
    ["피드", "GET /posts?tag=&region=", "{ posts, regions }"],
    ["게시물", "POST/PATCH/DELETE /posts", "사진 multipart · 작성자 권한"],
    ["반응", "POST /posts/:id/like, /comments", "좋아요 토글 · 댓글 저장"],
  ];
  drawTable(s, 0.68, 5.02, [2.0, 5.25, 4.6], ["기능", "API", "계약 요약"], apiRows, { rowH: 0.29, headH: 0.32, rowSize: 7.4, headSize: 8 });
  txt(s, "인증 쿠키: HttpOnly · SameSite=Lax · 운영 환경 Secure", 0.72, 6.92, 7.4, 0.15, { size: 7.5, color: C.muted });
}

// 11 — UCASE
{
  const s = slide(); header(s, "UCASE · 유스케이스 다이어그램", "05  UCASE", 11, "비회원, 주민 회원, 가게 운영자의 대표 서비스 이용 흐름");
  const actorX = 1.45, actorW = 1.72;
  const actors = [[2.14, "비회원 방문자", C.orange], [3.57, "지역 주민 회원", C.green], [5.0, "가게 운영 회원", "66806A"]];
  actors.forEach(([y, label, color]) => { circle(s, actorX + 0.58, y, 0.5, color); txt(s, "●", actorX + 0.58, y + 0.06, 0.5, 0.3, { size: 12, color: C.paper, align: "center" }); line(s, actorX + 0.83, y + 0.5, actorX + 0.83, y + 1.03, color, 1.5); line(s, actorX + 0.42, y + 0.73, actorX + 1.24, y + 0.73, color, 1.5); line(s, actorX + 0.83, y + 1.03, actorX + 0.39, y + 1.42, color, 1.5); line(s, actorX + 0.83, y + 1.03, actorX + 1.26, y + 1.42, color, 1.5); txt(s, label, actorX - 0.04, y + 1.48, actorW, 0.24, { size: 9, color: C.ink, bold: true, align: "center" }); });
  card(s, 4.15, 1.92, 8.35, 4.78, C.paper, C.line);
  txt(s, "동네픽 서비스", 4.4, 2.08, 2.0, 0.25, { size: 10, color: C.green, bold: true });
  const cases = [
    ["소식 조회", 5.1, 2.5, C.sage], ["지역/키워드 검색", 8.65, 2.5, C.sage],
    ["카카오 가입·로그인", 5.1, 3.4, C.peach], ["로컬 가입·로그인", 8.65, 3.4, C.peach],
    ["좋아요 / 댓글", 5.1, 4.3, "F5EEDB"], ["사진 소식 작성", 8.65, 4.3, "F5EEDB"],
    ["내 게시물 수정/삭제", 5.1, 5.2, C.pale], ["로그아웃", 8.65, 5.2, C.pale],
  ];
  cases.forEach(([label, x, y, fill]) => { s.addShape(ST.ellipse, { x, y, w: 2.5, h: 0.55, fill: { color: fill }, line: { color: C.line, width: 0.7 } }); txt(s, label, x + 0.08, y + 0.12, 2.34, 0.27, { size: 9, bold: true, align: "center" }); });
  line(s, 3.2, 2.93, 5.05, 2.84, "A7ACA4", 0.9); line(s, 3.2, 2.93, 8.6, 2.84, "A7ACA4", 0.9);
  line(s, 3.2, 4.3, 5.05, 2.84, "A7ACA4", 0.9); line(s, 3.2, 4.3, 8.6, 2.84, "A7ACA4", 0.9);
  line(s, 3.2, 4.3, 5.05, 3.84, "A7ACA4", 0.9); line(s, 3.2, 4.3, 8.6, 3.84, "A7ACA4", 0.9);
  line(s, 3.2, 4.3, 5.05, 4.84, "A7ACA4", 0.9); line(s, 3.2, 4.3, 8.6, 4.84, "A7ACA4", 0.9);
  line(s, 3.2, 5.73, 8.1, 5.84, "A7ACA4", 0.9); line(s, 3.2, 5.73, 8.6, 4.84, "A7ACA4", 0.9);
  pill(s, "전체 공개", 0.78, 6.75, 1.18, C.sage, C.green);
  pill(s, "로그인 필요", 2.08, 6.75, 1.34, C.peach, C.orange);
}

// 12 — Kakao sequence
{
  const s = slide(); header(s, "SEQUENCE · 카카오 인증", "05  Sequence", 12, "인가 코드 교환과 state 검증을 거쳐 서비스 세션을 발급");
  const xs = [1.02, 3.8, 6.58, 9.36, 12.08], labels = ["사용자", "React", "Express", "Kakao", "SQLite"];
  xs.forEach((x, i) => { card(s, x - 0.76, 1.95, 1.52, 0.55, i === 3 ? C.peach : C.paper, C.line); txt(s, labels[i], x - 0.68, 2.11, 1.36, 0.2, { size: 10, bold: true, align: "center", color: i === 3 ? C.orange : C.green }); line(s, x, 2.5, x, 6.67, "C8CBC3", 1); });
  const msgs = [
    [1, 2, "카카오 로그인 선택"], [2, 3, "GET /api/auth/kakao · state 생성"], [3, 4, "인가 페이지 redirect"],
    [1, 4, "카카오 로그인 / 동의"], [4, 3, "callback: code + state"], [3, 3, "state 쿠키 비교"],
    [3, 4, "인가 코드 → access_token"], [3, 4, "사용자 프로필 조회"], [3, 5, "kakaoId로 회원 조회/생성"],
    [3, 3, "JWT 서명 · HttpOnly 쿠키"], [3, 1, "서비스 홈으로 이동"],
  ];
  const ys = [2.88, 3.22, 3.56, 3.9, 4.24, 4.58, 4.92, 5.26, 5.6, 5.94, 6.28];
  msgs.forEach((m, i) => {
    const x1 = xs[m[0] - 1], x2 = xs[m[1] - 1], y = ys[i];
    if (m[0] === m[1]) { line(s, x1, y, x1 + 0.44, y, C.orange, 1.1, true); txt(s, m[2], x1 + 0.48, y - 0.1, 2.0, 0.18, { size: 7.4, color: C.text }); }
    else { line(s, x1, y, x2, y, i === 8 ? C.green : C.orange, 1.1, true); txt(s, m[2], Math.min(x1, x2) + 0.08, y - 0.18, Math.abs(x2 - x1) - 0.16, 0.16, { size: 7, color: C.text, align: "center" }); }
  });
  txt(s, "앱 키·Redirect URI 등록 후 실제 Kakao 계정으로 최종 연동 확인 필요", 0.86, 6.84, 8.6, 0.18, { size: 8.5, color: C.orange, bold: true });
}

// 13 — Post sequence
{
  const s = slide(); header(s, "SEQUENCE · 사진 첨부 소식 게시", "05  Sequence", 13, "사진 파일을 서버에 저장하고 경로·지역 정보를 DB 및 피드에 반영");
  const xs = [0.92, 3.18, 5.45, 7.72, 9.98, 12.15], labels = ["가게 운영자", "React 화면", "Express API", "로그인 검증", "SQLite", "파일 저장소"];
  xs.forEach((x, i) => { card(s, x - 0.75, 1.95, 1.5, 0.58, i === 5 ? C.peach : C.paper, C.line); txt(s, labels[i], x - 0.7, 2.13, 1.4, 0.22, { size: 8, bold: true, align: "center", color: i === 5 ? C.orange : C.green }); line(s, x, 2.53, x, 6.73, "C8CBC3", 1); });
  const steps = [
    [0, 1, "지역·게시물 내용·사진 선택"], [1, 2, "multipart POST /api/posts + 쿠키"], [2, 3, "JWT 로그인 검증"],
    [2, 2, "지역·필수값·MIME·5MB 검사"], [2, 5, "UUID 파일을 public/uploads에 저장"],
    [2, 4, "INSERT: 지역 + /uploads 경로"], [4, 2, "생성된 게시물 ID"], [2, 1, "201 Created"],
    [1, 2, "GET /api/posts?region=..."], [2, 4, "지역 피드·좋아요·댓글 조회"],
    [4, 2, "필터된 피드 반환"], [2, 1, "지역 게시물 카드 표시"],
  ];
  steps.forEach((m, i) => {
    const y = 2.9 + i * 0.28, x1 = xs[m[0]], x2 = xs[m[1]];
    if (m[0] === m[1]) { line(s, x1, y, x1 + 0.45, y, C.green, 1, true); txt(s, m[2], x1 + 0.48, y - 0.1, 2.1, 0.16, { size: 7.2, color: C.text }); }
    else { line(s, x1, y, x2, y, i === 5 ? C.green : C.orange, 1, true); txt(s, m[2], Math.min(x1, x2) + 0.06, y - 0.17, Math.abs(x2 - x1) - 0.12, 0.15, { size: 7, color: C.text, align: "center" }); }
  });
  pill(s, "UPLOAD", 0.85, 6.83, 1.02, C.peach, C.orange);
  txt(s, "JPG/PNG/WEBP · 5MB 이하 · 고유 파일명 · 수정/삭제는 작성자 권한 확인", 2.02, 6.84, 9.5, 0.18, { size: 8.5, color: C.text });
}

// 14 — Functional specification auth/feed
{
  const s = slide(); header(s, "기능정의서 · 회원과 소식 탐색", "06  Functions", 14, "화면 입력, 서버 처리, 정상 결과와 권한을 기능별로 명시");
  const rows = [
    ["카카오 로그인", "인가 code / state", "state 확인 → 토큰 교환\n프로필 조회 → 회원 연결", "HttpOnly JWT 쿠키\n전체 사용자"],
    ["로컬 가입/로그인", "닉네임·비밀번호", "중복/길이 확인·bcrypt\n해시 비교", "JWT 쿠키\n비회원/회원"],
    ["피드 / 검색", "검색어·태그·지역", "가게·본문·지역 필터\n좋아요·댓글 집계", "지역 피드 JSON\n전체 사용자"],
    ["소식 발행", "지역·텍스트·이미지", "MIME·5MB·길이 검증\n파일 저장 + DB 경로", "201 생성\n로그인 회원"],
    ["소식 수정/삭제", "게시물 ID·필드", "작성자 권한 확인\n사진 교체/연결 데이터 삭제", "본인 글만 처리\n작성 회원"],
    ["로그아웃", "현재 쿠키", "쿠키 만료 처리", "비회원 상태\n로그인 회원"],
  ];
  drawTable(s, 0.68, 1.9, [1.62, 2.25, 4.55, 2.85], ["기능", "입력", "서버 처리", "결과 / 권한"], rows, { rowH: 0.69, headH: 0.4, rowSize: 7.9, headSize: 8.7 });
  card(s, 0.74, 6.62, 11.5, 0.38, C.sage, C.sage);
  txt(s, "인증 원칙", 0.93, 6.72, 1.1, 0.18, { size: 8.5, color: C.green, bold: true });
  txt(s, "JWT 키는 환경변수 · HttpOnly/SameSite=Lax · 운영 HTTPS에서 Secure", 2.15, 6.71, 9.6, 0.18, { size: 8.5, color: C.text });
}

// 15 — Functional specification interactions
{
  const s = slide(); header(s, "기능정의서 · 홍보와 소통", "06  Functions", 15, "가게 운영자가 소식을 발행하고 주민이 발견·반응하는 핵심 기능");
  const features = [
    ["01", "사진·지역 발행", "가게명 · 지역\n사진 파일 · 소개 · 태그", "로그인 확인\nJPG/PNG/WEBP · 5MB 이하", "파일 저장 → 경로 기록\n지역 피드에 게시", C.orange],
    ["02", "좋아요·댓글", "게시물 ID · 반응\n댓글은 1~500자", "로그인 확인\n내용·게시물 유효성", "좋아요 토글 · 댓글 등록\nDB에서 중복 방지", C.green],
    ["03", "수정·삭제", "내 게시물\n수정 필드·선택 사진", "작성자 ID 대조\n서버 권한 검사", "본인 게시물만 변경\n삭제 시 사진도 정리", "B28A37"],
  ];
  features.forEach((f, i) => {
    const x = 0.7 + i * 4.08;
    card(s, x, 2.0, 3.72, 3.55, C.paper, C.line);
    pill(s, f[0], x + 0.2, 2.22, 0.46, f[5] === C.orange ? C.peach : C.sage, f[5]);
    txt(s, f[1], x + 0.82, 2.2, 2.5, 0.3, { size: 15, bold: true });
    const labels = [["입력", f[2]], ["검증", f[3]], ["결과", f[4]]];
    labels.forEach((it, j) => { const yy = 2.86 + j * 0.8; txt(s, it[0], x + 0.22, yy, 0.62, 0.18, { size: 8.5, color: f[5], bold: true }); txt(s, it[1], x + 0.92, yy - 0.02, 2.53, 0.55, { size: 8.8, color: C.text, valign: "top" }); if (j < 2) line(s, x + 0.22, yy + 0.62, x + 3.48, yy + 0.62, C.line, 0.7); });
  });
  txt(s, "공통 오류", 0.78, 5.98, 1.1, 0.25, { size: 10, color: C.orange, bold: true });
  txt(s, "401 인증 필요   ·   400 입력 검증   ·   404 잘못된 API 경로   ·   화면에서 사용자 안내 표시", 2.02, 5.98, 9.6, 0.25, { size: 9.5, color: C.text });
}

// 16 — Screen and mobile
{
  const s = slide(); header(s, "화면 구현 · 모바일 브라우저", "06  UI / Mobile", 16, "지역 필터, 사진 업로드, 작성자 전용 관리까지 모바일 화면에 연결");
  // Responsive desktop preview
  card(s, 0.72, 1.95, 7.3, 4.7, C.paper, C.line);
  rect(s, 0.72, 1.95, 7.3, 0.48, C.ink, { radius: 0.08 });
  txt(s, "동네픽", 0.97, 2.08, 1.3, 0.2, { size: 10, color: C.paper, bold: true });
  txt(s, "둘러보기       가게 홍보하기", 5.45, 2.1, 2.2, 0.16, { size: 7.5, color: "D9DFD7", align: "right" });
  rect(s, 0.9, 2.62, 6.94, 1.1, C.peach, { radius: 0.08 });
  txt(s, "우리 동네의 좋은 곳, 함께 발견해요.", 1.18, 2.85, 4.9, 0.28, { size: 16, bold: true });
  txt(s, "가게 소식 · 오늘의 이벤트 · 이웃의 추천", 1.2, 3.24, 4.7, 0.18, { size: 8.3, color: C.text });
  card(s, 0.92, 3.95, 4.36, 2.25, C.paper, C.line);
  rect(s, 1.1, 4.14, 1.2, 1.85, "DCE6D9", { radius: 0.08 });
  circle(s, 1.48, 4.55, 0.48, C.gold); rect(s, 1.33, 5.08, 0.75, 0.62, C.green, { radius: 0.05 });
  txt(s, "오후의 정원", 2.5, 4.2, 2.4, 0.22, { size: 10, bold: true });
  txt(s, "서울 종로구 · 오늘의 동네 소식", 2.5, 4.48, 2.42, 0.18, { size: 7.5, color: C.green, bold: true });
  txt(s, "오늘의 디저트와 가게 소식을\n이웃과 함께 나눠요.", 2.5, 4.78, 2.42, 0.58, { size: 8.7, color: C.text, valign: "top" });
  txt(s, "#동네카페   #오늘의할인", 2.5, 5.48, 2.45, 0.18, { size: 7.4, color: C.green });
  txt(s, "♡  12     댓글 3", 2.5, 5.8, 2.45, 0.18, { size: 7.5, color: C.muted });
  card(s, 5.52, 3.95, 2.3, 2.25, C.sage, C.sage);
  txt(s, "새 소식 작성", 5.72, 4.17, 1.9, 0.24, { size: 10, bold: true });
  txt(s, "지역  서울 종로구", 5.72, 4.58, 1.9, 0.18, { size: 7.5, color: C.text });
  rect(s, 5.72, 4.92, 1.9, 0.68, C.paper, { line: "D9DED4", radius: 0.06 });
  txt(s, "＋  사진 선택 · 미리보기", 5.82, 5.15, 1.7, 0.2, { size: 7, color: C.green, bold: true, align: "center" });
  rect(s, 5.72, 5.76, 1.9, 0.26, C.green, { radius: 0.05 });
  txt(s, "가게 소식 올리기", 5.82, 5.81, 1.7, 0.15, { size: 7.2, color: C.paper, bold: true, align: "center" });
  // Phone preview
  card(s, 9.0, 1.85, 2.62, 4.95, C.ink, C.ink);
  rect(s, 9.13, 2.03, 2.36, 4.6, C.bg, { radius: 0.13 });
  rect(s, 9.83, 2.11, 0.95, 0.09, C.ink, { radius: 0.04 });
  txt(s, "동네픽", 9.32, 2.34, 0.8, 0.22, { size: 9, bold: true });
  rect(s, 9.31, 2.73, 2.0, 0.78, C.peach, { radius: 0.08 });
  txt(s, "가까운 소식을\n찾아보세요", 9.47, 2.88, 1.56, 0.46, { size: 10, bold: true });
  rect(s, 9.3, 3.68, 2.01, 1.8, C.paper, { line: C.line, radius: 0.08 });
  rect(s, 9.43, 3.82, 1.75, 0.72, "DCE6D9", { radius: 0.05 });
  txt(s, "오후의 정원", 9.44, 4.57, 1.7, 0.19, { size: 8, bold: true });
  txt(s, "서울 종로구", 9.44, 4.81, 1.72, 0.17, { size: 6.8, color: C.green, bold: true });
  txt(s, "오늘의 디저트 소식", 9.44, 5.04, 1.72, 0.17, { size: 7.2, color: C.text });
  txt(s, "♡ 12   댓글", 9.44, 5.29, 1.72, 0.15, { size: 6.6, color: C.muted });
  rect(s, 9.31, 6.28, 2.0, 0.25, C.green, { radius: 0.06 });
  txt(s, "홈     검색     ＋     내 정보", 9.37, 6.32, 1.9, 0.14, { size: 6.2, color: C.paper, align: "center" });
  txt(s, "320px 이상 반응형 · 하단 고정 메뉴 · 세로 카드 · 안전영역 고려", 0.86, 6.9, 8.2, 0.17, { size: 8.7, color: C.green, bold: true });
}

// 17 — Results and readiness
{
  const s = slide(); header(s, "프로젝트 수행 결과 및 점검", "07  Results", 17, "구현 범위와 실제 연동 전에 필요한 설정을 구분해 정리");
  const left = [
    ["01", "설계 산출물", "요구분석 · 기능정의 · ERD\n테이블/데이터 명세 · UCASE\n2개 SEQUENCE 흐름", C.green],
    ["02", "주요 기능", "지역 피드 · 사진 업로드\n작성자 전용 수정·삭제\n좋아요·댓글 및 인증 API", C.orange],
    ["03", "화면/빌드", "모바일 반응형 레이아웃\n사용자 확인 기준으로 npm run build 성공", "B28A37"],
  ];
  left.forEach((it, i) => infoCard(s, 0.72, 1.95 + i * 1.42, 6.2, 1.16, it[0], it[1], it[2], it[3]));
  card(s, 7.34, 1.95, 5.18, 4.99, C.ink, C.ink);
  txt(s, "실제 시연 전 체크", 7.7, 2.3, 3.9, 0.35, { size: 18, color: C.paper, bold: true });
  const checks = [
    ["01", "`.env`에 32자 이상 JWT_SECRET"],
    ["02", "Kakao REST API 키 입력"],
    ["03", "Redirect URI 콘솔 등록 일치"],
    ["04", "Kakao 로그인 사용 설정 ON"],
    ["05", "실제 카카오 계정 인증 확인"],
  ];
  checks.forEach((c, i) => {
    const y = 2.98 + i * 0.67;
    circle(s, 7.72, y, 0.28, i < 4 ? "526A58" : C.orange);
    txt(s, c[0], 7.72, y + 0.04, 0.28, 0.17, { size: 6.5, color: C.paper, bold: true, align: "center" });
    txt(s, c[1], 8.15, y + 0.02, 3.95, 0.23, { size: 9, color: "E0E5DE" });
  });
  rect(s, 7.72, 6.42, 4.26, 0.3, "3F5447", { radius: 0.06 });
  txt(s, "OAuth 실계정 연동은 키 설정 후 최종 확인", 7.86, 6.48, 3.98, 0.17, { size: 8, color: C.gold, bold: true, align: "center" });
}

// 18 — Evaluation and next steps
{
  const s = slide(); header(s, "자체 평가 및 다음 단계", "08  Review", 18, "과제 범위의 완성도를 정리하고 실제 서비스화를 위한 개선 방향을 제안");
  card(s, 0.72, 1.96, 5.72, 4.78, C.paper, C.line);
  pill(s, "SELF REVIEW", 1.0, 2.25, 1.34, C.peach, C.orange);
  txt(s, "이번 프로젝트에서 확인한 점", 1.0, 2.76, 4.8, 0.37, { size: 17, bold: true });
  const review = [
    "설계 문서와 구현 API를 연결해 설명할 수 있도록 정리했다.",
    "OAuth 키·Redirect URI 등 외부 서비스 설정도 기능의 일부임을 확인했다.",
    "모바일 우선 화면에서 입력과 탐색을 단순하게 구성했다.",
  ];
  review.forEach((r, i) => { circle(s, 1.04, 3.46 + i * 0.78, 0.24, i === 1 ? C.gold : C.green); txt(s, "✓", 1.04, 3.49 + i * 0.78, 0.24, 0.17, { size: 8, color: C.paper, bold: true, align: "center" }); txt(s, r, 1.42, 3.43 + i * 0.78, 4.45, 0.5, { size: 10, color: C.text, valign: "top" }); });
  card(s, 6.78, 1.96, 5.76, 4.78, C.sage, C.sage);
  pill(s, "ROADMAP", 7.08, 2.25, 1.12, C.paper, C.green);
  txt(s, "실서비스로 넓히기", 7.08, 2.76, 4.6, 0.37, { size: 17, bold: true });
  const next = [
    ["01", "지도·반경 기반 동네 탐색"], ["02", "가게 프로필·영업시간"],
    ["03", "신고·운영자 검토 기능"], ["04", "HTTPS 배포·개인정보 안내·백업"],
  ];
  next.forEach((n, i) => { const y = 3.42 + i * 0.6; pill(s, n[0], 7.1, y, 0.42, C.paper, C.green); txt(s, n[1], 7.72, y + 0.01, 4.1, 0.23, { size: 10, color: C.text, bold: true }); });
  txt(s, "동네의 좋은 발견이 단골과 가게를 잇는 시작이 되도록.", 1.0, 6.12, 10.5, 0.34, { size: 15, color: C.green, bold: true, align: "center" });
}

const outDir = path.join(__dirname, "..", "deliverables");
fs.mkdirSync(outDir, { recursive: true });
const outFile = path.join(outDir, "동네픽_프로젝트_결과보고서_기능확장본.pptx");
pptx.writeFile({ fileName: outFile }).then(() => {
  console.log(`Created ${outFile}`);
}).catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
