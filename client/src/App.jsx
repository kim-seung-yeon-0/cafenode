import React, { useEffect, useMemo, useRef, useState } from "react";

const REGIONS = ["서울 종로구", "서울 중구", "서울 마포구", "서울 성동구"];
const blankPost = { storeName: "", region: REGIONS[0], caption: "", tags: "" };

async function api(url, options = {}) {
  const headers = { ...(options.headers || {}) };
  if (!(options.body instanceof FormData)) headers["Content-Type"] = "application/json";
  const response = await fetch(`/api${url}`, { credentials: "same-origin", ...options, headers });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || "요청을 처리하지 못했습니다.");
  return data;
}

function useImagePreview(file) {
  const [preview, setPreview] = useState("");
  useEffect(() => {
    if (!file) { setPreview(""); return undefined; }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);
  return preview;
}

function App() {
  const [user, setUser] = useState(null);
  const [posts, setPosts] = useState([]);
  const [search, setSearch] = useState("");
  const [regionFilter, setRegionFilter] = useState("");
  const [form, setForm] = useState(blankPost);
  const [imageFile, setImageFile] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [editDraft, setEditDraft] = useState(blankPost);
  const [editImage, setEditImage] = useState(null);
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState("login");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const postFormRef = useRef(null);
  const imagePreview = useImagePreview(imageFile);
  const editPreview = useImagePreview(editImage);

  async function load(tag = search, region = regionFilter) {
    const params = new URLSearchParams();
    if (tag) params.set("tag", tag);
    if (region) params.set("region", region);
    const query = params.toString();
    try { setPosts((await api(`/posts${query ? `?${query}` : ""}`)).posts); }
    catch (error) { setMessage(error.message); }
  }

  useEffect(() => {
    api("/auth/me").then(({ user: current }) => setUser(current)).catch(() => {});
    load("", "");
    if (new URLSearchParams(location.search).has("authError")) setMessage("카카오 로그인에 실패했어요. 앱 설정과 Redirect URI를 확인해 주세요.");
  }, []);

  const searchTags = useMemo(() => [...new Set(posts.flatMap((post) => String(post.tags || "").match(/#[^\s#]+/g) || []))].slice(0, 8), [posts]);
  const requireLogin = () => {
    if (user) return true;
    setAuthMode("login"); setAuthOpen(true); return false;
  };

  async function submitAuth(event) {
    event.preventDefault(); setBusy(true); setMessage("");
    const payload = Object.fromEntries(new FormData(event.currentTarget).entries());
    try {
      const result = await api(authMode === "login" ? "/auth/login" : "/auth/register", { method: "POST", body: JSON.stringify(payload) });
      setUser(result.user); setAuthOpen(false); setMessage("동네픽에 오신 걸 환영해요!"); await load();
    } catch (error) { setMessage(error.message); }
    finally { setBusy(false); }
  }

  async function publish(event) {
    event.preventDefault(); if (!requireLogin()) return;
    if (!imageFile) { setMessage("가게 사진을 선택해 주세요."); return; }
    setBusy(true); setMessage("");
    const payload = new FormData();
    Object.entries(form).forEach(([key, value]) => payload.append(key, value));
    payload.append("image", imageFile);
    try {
      await api("/posts", { method: "POST", body: payload });
      setForm(blankPost); setImageFile(null); postFormRef.current?.reset();
      await load(search, regionFilter); setMessage("가게 소식을 올렸어요.");
    } catch (error) { setMessage(error.message); }
    finally { setBusy(false); }
  }

  async function like(postId) {
    if (!requireLogin()) return;
    try { await api(`/posts/${postId}/like`, { method: "POST", body: "{}" }); await load(); }
    catch (error) { setMessage(error.message); }
  }

  async function comment(event, postId) {
    event.preventDefault(); if (!requireLogin()) return;
    const input = event.currentTarget.elements.content;
    try { await api(`/posts/${postId}/comments`, { method: "POST", body: JSON.stringify({ content: input.value }) }); input.value = ""; await load(); }
    catch (error) { setMessage(error.message); }
  }

  function startEdit(post) {
    setEditingId(post.id);
    setEditDraft({ storeName: post.storeName, region: post.region, caption: post.caption, tags: post.tags });
    setEditImage(null);
  }

  async function saveEdit(event, postId) {
    event.preventDefault(); setBusy(true);
    const payload = new FormData();
    Object.entries(editDraft).forEach(([key, value]) => payload.append(key, value));
    if (editImage) payload.append("image", editImage);
    try {
      await api(`/posts/${postId}`, { method: "PATCH", body: payload });
      setEditingId(null); setEditImage(null); await load(); setMessage("게시물을 수정했어요.");
    } catch (error) { setMessage(error.message); }
    finally { setBusy(false); }
  }

  async function deletePost(postId) {
    if (!window.confirm("이 게시물을 삭제할까요? 사진과 댓글, 좋아요도 함께 삭제됩니다.")) return;
    try { await api(`/posts/${postId}`, { method: "DELETE" }); await load(); setMessage("게시물을 삭제했어요."); }
    catch (error) { setMessage(error.message); }
  }

  async function logout() {
    try { await api("/auth/logout", { method: "POST", body: "{}" }); setUser(null); await load(); setMessage("로그아웃했어요."); }
    catch (error) { setMessage(error.message); }
  }

  return <div className="app-shell">
    <header className="topbar">
      <a href="#home" className="brand" aria-label="동네픽 홈"><span className="brand-mark">동</span><span>동네픽<small>우리 동네의 발견</small></span></a>
      <nav className="desktop-nav"><a className="active" href="#feed">둘러보기</a><a href="#write">가게 홍보하기</a></nav>
      <div className="account">{user ? <><span className="user-name">{user.username}님</span><button className="text-button" onClick={logout}>로그아웃</button></> : <><button className="text-button" onClick={() => { setAuthMode("login"); setAuthOpen(true); }}>로그인</button><button className="small-primary" onClick={() => { setAuthMode("register"); setAuthOpen(true); }}>시작하기</button></>}</div>
    </header>

    <main id="home">
      <section className="hero">
        <div className="hero-copy"><span className="eyebrow">LOCAL PICKS · LOCAL STORIES</span><h1>우리 동네의 좋은 곳,<br /><em>함께 발견해요.</em></h1><p>동네 가게의 소식부터 특별한 이벤트까지<br className="desktop-only" /> 이웃과 나누고 가까운 곳에서 만나보세요.</p><a className="hero-cta" href="#feed">동네 소식 둘러보기 <span>↘</span></a></div>
        <div className="hero-art" aria-hidden="true"><div className="sun"></div><div className="hero-note note-one">오늘의 동네 발견 <b>✦</b></div><div className="hero-note note-two">가까운 곳의 특별한 소식</div><div className="shop-illustration"><div className="awning"><i></i><i></i><i></i><i></i><i></i></div><div className="shop-window"><span>OPEN</span><b>동네의<br />작은 가게</b></div><div className="plant">♧</div></div></div>
      </section>

      <section className="content-grid">
        <div className="feed-column" id="feed">
          <div className="section-heading"><div><span className="eyebrow">NEARBY STORIES</span><h2>동네 소식 둘러보기</h2></div><span className="live-dot">지금 만나는 소식</span></div>
          <form className="search-bar" onSubmit={(event) => { event.preventDefault(); load(search.trim(), regionFilter); }}><span>⌕</span><input aria-label="동네 소식 검색" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="가게, 메뉴, 해시태그를 검색해 보세요" /><button type="submit">검색</button></form>
          <div className="feed-controls"><div className="chips"><button className={!search ? "chip selected" : "chip"} onClick={() => { setSearch(""); load("", regionFilter); }}>전체</button>{searchTags.map((tag) => <button key={tag} className="chip" onClick={() => { setSearch(tag); load(tag, regionFilter); }}>{tag}</button>)}</div><label className="region-filter"><span>지역</span><select aria-label="지역별 피드 필터" value={regionFilter} onChange={(event) => { setRegionFilter(event.target.value); load(search, event.target.value); }}><option value="">전체 지역</option>{REGIONS.map((region) => <option key={region}>{region}</option>)}</select></label></div>
          {message && <div className="notice" role="status"><span>{message}</span><button aria-label="알림 닫기" onClick={() => setMessage("")}>×</button></div>}

          <div className="post-list">{posts.map((post) => <article className="post-card" key={post.id}>
            <div className="post-image-wrap"><img className="post-image" src={post.imageUrl} alt={`${post.storeName} 매장 소식`} loading="lazy" /><span className="image-label">{post.region || "동네 가게 소식"}</span></div>
            <div className="post-content">
              <div className="post-meta"><span className="shop-dot">✳</span><span>{post.storeName}</span><span className="meta-separator">·</span><span>{post.author || "동네픽"}</span></div>
              {editingId === post.id ? <form className="edit-form" onSubmit={(event) => saveEdit(event, post.id)}>
                <label>가게 이름<input required maxLength="80" value={editDraft.storeName} onChange={(e) => setEditDraft({ ...editDraft, storeName: e.target.value })} /></label>
                <label>지역<select value={editDraft.region} onChange={(e) => setEditDraft({ ...editDraft, region: e.target.value })}>{REGIONS.map((region) => <option key={region}>{region}</option>)}</select></label>
                <label>소개글<textarea required maxLength="1000" rows="3" value={editDraft.caption} onChange={(e) => setEditDraft({ ...editDraft, caption: e.target.value })} /></label>
                <label>해시태그<input required maxLength="200" value={editDraft.tags} onChange={(e) => setEditDraft({ ...editDraft, tags: e.target.value })} /></label>
                <label className="file-picker">사진 변경 (선택)<input type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => setEditImage(e.target.files?.[0] || null)} /></label>
                {editPreview && <img className="upload-preview edit-preview" src={editPreview} alt="교체할 사진 미리보기" />}
                <div className="edit-actions"><button className="publish-button" disabled={busy}>수정 저장</button><button type="button" className="cancel-button" onClick={() => { setEditingId(null); setEditImage(null); }}>취소</button></div>
              </form> : <>
                <p className="caption">{post.caption}</p>
                <div className="post-tags">{String(post.tags).split(/\s+/).filter(Boolean).map((tag) => <button key={tag} onClick={() => { setSearch(tag); load(tag, regionFilter); }}>{tag}</button>)}</div>
                <div className="post-actions"><button className={post.liked ? "like-button liked" : "like-button"} onClick={() => like(post.id)} aria-label="좋아요">{post.liked ? "♥" : "♡"}<span>{post.likeCount}</span></button><span className="comment-count">◷ {post.commentCount}개의 이야기</span>{user?.id === post.userId && <div className="post-tools"><button onClick={() => startEdit(post)}>수정</button><button onClick={() => deletePost(post.id)}>삭제</button></div>}</div>
                <div className="comments">{post.comments?.slice(-2).map((comment, index) => <p key={`${comment.author}-${index}`}><b>{comment.author}</b> {comment.content}</p>)}</div>
                <form className="comment-form" onSubmit={(event) => comment(event, post.id)}><input name="content" aria-label={`${post.storeName} 댓글`} maxLength="500" placeholder="이 소식에 한마디 남겨보세요" /><button aria-label="댓글 등록">↑</button></form>
              </>}
            </div>
          </article>)}{posts.length === 0 && <div className="empty-state"><span>☀</span><h3>아직 소식이 없어요</h3><p>지역이나 검색어를 바꾸거나 첫 소식을 올려보세요.</p></div>}</div>
        </div>

        <aside className="side-column"><section className="write-card" id="write"><span className="eyebrow">FOR LOCAL BIZ</span><h3>가게의 매력을<br />동네에 알려보세요.</h3><p>가게 사진과 오늘의 혜택을 이웃과 나눠요.</p>
          <form ref={postFormRef} onSubmit={publish} className="write-form">
            <label>가게 이름<input required maxLength="80" value={form.storeName} onChange={(e) => setForm({ ...form, storeName: e.target.value })} placeholder="예: 오후의 정원" /></label>
            <label>가게 지역<select required value={form.region} onChange={(e) => setForm({ ...form, region: e.target.value })}>{REGIONS.map((region) => <option key={region}>{region}</option>)}</select></label>
            <label className="file-picker">가게 사진 (JPG, PNG, WEBP · 최대 5MB)<input required type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => setImageFile(e.target.files?.[0] || null)} /></label>
            {imagePreview && <img className="upload-preview" src={imagePreview} alt="업로드할 사진 미리보기" />}
            <label>소개글<textarea required maxLength="1000" rows="3" value={form.caption} onChange={(e) => setForm({ ...form, caption: e.target.value })} placeholder="가게의 소식과 매력을 들려주세요" /></label>
            <label>해시태그<input required maxLength="200" value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} placeholder="#동네카페 #오늘의이벤트" /></label>
            <button className="publish-button" disabled={busy}>소식 올리기 <span>↗</span></button>
          </form>
        </section><section className="tip-card"><span>✦ 오늘의 팁</span><p>선명한 사진과 구체적인 혜택, 가게가 있는 지역을 함께 올려보세요.</p></section><footer className="side-footer">동네픽 · 우리 동네의 좋은 발견<br /><span>가까운 곳에서 시작되는 이야기</span></footer></aside>
      </section>
    </main>

    <nav className="mobile-nav"><a className="mobile-active" href="#home"><span>⌂</span>홈</a><a href="#feed"><span>⌕</span>둘러보기</a><a href="#write"><span>＋</span>소식 올리기</a><button onClick={() => user ? logout() : (setAuthMode("login"), setAuthOpen(true))}><span>◉</span>{user ? "로그아웃" : "내 정보"}</button></nav>

    {authOpen && <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setAuthOpen(false); }}><section className="auth-modal" role="dialog" aria-modal="true" aria-labelledby="auth-title"><button className="modal-close" aria-label="닫기" onClick={() => setAuthOpen(false)}>×</button><span className="brand-mark modal-mark">동</span><span className="eyebrow">WELCOME TO DONGNEPICK</span><h2 id="auth-title">{authMode === "login" ? "다시 만나 반가워요" : "동네픽에 오신 걸 환영해요"}</h2><p>로그인하고 우리 동네 이야기에 참여해 보세요.</p>{message && <p className="auth-error" role="alert">{message}</p>}<a className="kakao-button" href="/api/auth/kakao"><span>k</span> 카카오로 {authMode === "login" ? "로그인" : "시작하기"}</a><div className="or-divider"><span>또는 아이디 계정으로</span></div><form className="auth-form" onSubmit={submitAuth}><label>닉네임<input name="username" required minLength="2" maxLength="30" autoComplete="username" placeholder="닉네임" /></label><label>비밀번호<input name="password" required minLength="8" type="password" autoComplete={authMode === "login" ? "current-password" : "new-password"} placeholder="8자 이상" /></label>{authMode === "register" && <label>비밀번호 확인<input name="password2" required minLength="8" type="password" autoComplete="new-password" placeholder="비밀번호를 다시 입력해 주세요" /></label>}<button className="publish-button" disabled={busy}>{busy ? "잠시만요…" : authMode === "login" ? "로그인" : "회원가입"}</button></form><button className="switch-auth" onClick={() => setAuthMode(authMode === "login" ? "register" : "login")}>{authMode === "login" ? "처음이신가요? 회원가입" : "이미 계정이 있나요? 로그인"}</button></section></div>}
  </div>;
}

export default App;
