/* CODEDVINYLS 앨범 쪽 v3 — ① 사진 넘겨 보기(§6-4 · 2026-11-22 · 구현 ④) ② 들어 보기 그 자리 재생(2026-11-22 · s6)
   사진이 2장 이상이거나 영상이 특정된 판에만 실린다(site_album_detail_v3.main_html).
   ① ★261229 dg-1490 — 넘김 자체는 브라우저 기본 가로 스크롤(손가락 · 트랙패드 · 스크립트 꺼짐에도 밀린다). 여기는 화살표 · 자판 ← →(초점이 사진 칸에 있을 때만) · 작은 사진 ·
      큰 사진 누르기를 그 스크롤에 잇고, 지금 장(수 · 작은 사진 줄 · 화살표 끝)을 스크롤 자리에서 읽어 맞춘다. 첫 장과 끝 장에서 멈춘다(돌지 않는다).
      옆 장 = 밀리듯 · 두 장 이상 건너뛰기와 동작 줄이기 설정 = 바로.
   ② 「들어 보기」 줄의 영상 링크(data-yt)를 누르면 그 줄 묶음 아래에 재생기가 펼쳐진다 · 같은 링크를 다시 누르면(또는 Esc) 접힌다.
      재생기 자리는 하나다 — 다른 곡을 눌러도 줄이 움직이지 않는다. 재생기가 화면 밖이면 다 보이는 데까지만 쪽을 옮긴다(★261229 dg-1506).
      누르기 전 = 바깥 요청 0(영상 틀 · 썸네일 없음). 주소 꼴 · 속성 = 지금 앨범 쪽 재생(album_detail.LISTEN_JS)과 같다.
      스크립트 꺼짐 · 새 창 열기 조합 키 = 링크 그대로 바깥으로. */
var cv3Detail = [];   /* ★261229 겹쳐 보기(cv3-shoplist.js)가 불러온 앨범 쪽 조각에도 같은 동작을 건다 — cv3Detail.forEach(f => f(조각)) */
cv3Detail.push(function (root) {
  var vw = root.querySelector('.cv3-vw[data-photos]');
  if (!vw) return;
  function all(s) { return [].slice.call(vw.querySelectorAll(s)); }
  var rail = vw.querySelector('.cv3-pics'), row = vw.querySelector('.cv3-thumbs'), cnt = vw.querySelector('.cv3-scnt');
  var ps = all('.cv3-pics .cv3-zoom'), bs = all('.cv3-thumbs button'), ar = all('.cv3-pgo'), n = ps.length;
  if (!rail || !row || !cnt || n < 2 || bs.length !== n || ar.length !== 2) return;
  var calm = window.matchMedia('(prefers-reduced-motion: reduce)');
  var i = -1, goal = -1, ready = document.readyState === 'complete';   // i = 지금 장 · goal = 스크립트가 데려가는 중인 스크롤 자리(없음 = -1)
  function at(k) { return ps[k].offsetLeft - ps[0].offsetLeft; }
  function slide(el, x, glide) { el.scrollTo({ left: x, behavior: glide && !calm.matches ? 'smooth' : 'auto' }); }
  function near() { if (ready && ps[i + 1]) ps[i + 1].querySelector('img').loading = 'eager'; }   // 다음 한 장만 미리(첫 화면이 다 뜬 뒤)
  function mark(k) {
    var first = i < 0, s = (k + 1) + ' / ' + n;
    i = k;
    if (cnt.textContent !== s) cnt.textContent = s;
    bs.forEach(function (b, j) { b.setAttribute('aria-current', j === k ? 'true' : 'false'); });
    [k === 0, k === n - 1].forEach(function (end, j) {
      if (end && document.activeElement === ar[j]) rail.focus({ preventScroll: true });   // 사라지는 화살표에 자판 초점을 남기지 않는다
      ar[j].disabled = end;
    });
    if (row.scrollWidth > row.clientWidth) {
      var a = row.getBoundingClientRect(), b = bs[k].getBoundingClientRect();
      slide(row, row.scrollLeft + b.left - a.left - (a.width - b.width) / 2, !first);
    }
    near();
  }
  function go(k) {
    if (k < 0 || k >= n || k === i) return;
    var glide = Math.abs(k - i) === 1;
    mark(k);
    goal = at(k);
    slide(rail, goal, glide);
  }
  function read() {
    if (goal >= 0) {
      if (Math.abs(rail.scrollLeft - goal) > 1) return;
      goal = -1;
    }
    var w = at(1), k = w > 0 ? Math.max(0, Math.min(n - 1, Math.round(rail.scrollLeft / w))) : Math.max(0, i);   // 옷(CSS)이 아직 안 입혀진 순간 = 폭 0
    if (k !== i) mark(k);
  }
  function free() { goal = -1; }
  read();
  rail.addEventListener('scroll', read, { passive: true });
  rail.addEventListener('touchstart', free, { passive: true });   // 손이 닿으면 손이 이긴다
  rail.addEventListener('wheel', free, { passive: true });
  if (window.ResizeObserver) new ResizeObserver(function () {   // 칸의 폭이 바뀌면(휴대폰 돌리기 · 창 크기 · 숨었다 나옴) 보던 장에 그대로
    goal = at(i);
    if (Math.abs(rail.scrollLeft - goal) > 1) slide(rail, goal, false); else goal = -1;
  }).observe(rail);
  if (!ready) window.addEventListener('load', function () { ready = true; near(); });
  ar.forEach(function (b, j) { b.addEventListener('click', function () { go(i + (j ? 1 : -1)); }); });
  bs.forEach(function (b, j) { b.addEventListener('click', function () { go(j); }); });
  vw.addEventListener('click', function () {   // 사파리는 누른 단추에 초점을 주지 않는다 → 누른 뒤 자판 ← → 가 이어지게(큰 사진을 눌렀을 때도 초점 = 칸 하나)
    var f = document.activeElement;
    if (!vw.contains(f) || rail.contains(f)) rail.focus({ preventScroll: true });
  });
  vw.addEventListener('keydown', function (e) {   // 초점이 이 칸 안에 있을 때만 · 받은 자판은 바깥(겹쳐 보기의 이전 판 · 다음 판)으로 넘기지 않는다
    var k = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!k || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    e.stopPropagation();
    go(i + k);
  });
  rail.addEventListener('click', function (e) {
    if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    go(i + 1);
  });
});
cv3Detail.push(function (root) {
  var d = document, R = /^[A-Za-z0-9_-]{11}$/;
  var q = root.querySelector('.cv3-lisq');
  if (!q || !q.parentNode) return;
  var ls = [].slice.call(q.querySelectorAll('a[data-yt]')).filter(function (a) { return R.test(a.getAttribute('data-yt')); });
  if (!ls.length) return;
  var box = null, cur = null;
  function shut() {
    if (box && box.parentNode) box.parentNode.removeChild(box);
    if (cur) { cur.setAttribute('aria-expanded', 'false'); cur.removeAttribute('aria-controls'); }
    box = cur = null;
  }
  function show(a) {
    shut();
    var id = a.getAttribute('data-yt'), f = d.createElement('iframe');
    f.src = 'https://www.youtube-nocookie.com/embed/'+id+'?autoplay=1&rel=0&playsinline=1';
    f.title = a.getAttribute('data-yt-t') || '';
    f.setAttribute('allow', 'autoplay; encrypted-media; picture-in-picture');
    f.setAttribute('allowfullscreen', '');
    f.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
    box = d.createElement('div');
    box.className = 'cv3-yt';
    box.id = 'cv3-yt';
    box.appendChild(f);
    q.parentNode.insertBefore(box, q.nextSibling);
    a.setAttribute('aria-expanded', 'true');
    a.setAttribute('aria-controls', 'cv3-yt');
    cur = a;
    if (box.scrollIntoView) box.scrollIntoView({ block: 'nearest', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }
  function flip(a) { if (cur === a && box.parentNode) shut(); else show(a); }   // 밖에서 재생기만 치웠으면(겹쳐 보기에서 옆 판으로 넘김) 한 번 눌러 다시 펼친다
  ls.forEach(function (a) {
    a.setAttribute('aria-expanded', 'false');
    a.addEventListener('click', function (e) {
      if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      flip(a);
    });
    a.addEventListener('keydown', function (e) {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === ' ' || e.key === 'Spacebar') { e.preventDefault(); flip(a); }
      else if ((e.key === 'Escape' || e.key === 'Esc') && cur === a) { e.preventDefault(); e.stopPropagation(); shut(); }   // 겹쳐 보기 안에서는 재생기만 접는다
    });
  });
});
cv3Detail.forEach(function (f) { f(document); });
