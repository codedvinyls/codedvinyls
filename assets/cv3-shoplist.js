/* CODEDVINYLS 고르고 담는 목록 (2026-12-29) — ① 찜(이 기기에만 저장 · 서버로 가는 것 0) ② 판 겹쳐 보기(목록 위로 열고 옆으로 넘긴다 · 닫으면 보던 자리)
   ③ 바로 가기 줄 · 찾기 줄 ④ 장르 줄 자리(899 이하 = 옆으로 미는 줄 · 900 이상 = 왼쪽 세로 칸).
   마크업 = _tools/site_shoplist.py · 모양 = cv3-shoplist.css · 거르기 · 정렬 = cv3-album-tree.js(이 파일 뒤에 실린다 · L.cv3 로 차례를 준다).
   글자 = <main data-shop> 이 준 것만. 담기 = 쪽이 담기 글자를 줄 때만 선다(site_frame.json "shopbag").
   겹쳐 보기 = 그 판의 앨범 쪽(/album/…/)을 그대로 불러온다 — 주소도 그 쪽 주소로 바뀐다(새로 고침 · 공유 = 앨범 쪽). 못 불러오면 그 쪽으로 간다. */
(function () {
  var d = document, L = d.querySelector('.cv3-shl');
  if (!L) return;
  var W = {}; try { W = JSON.parse(L.getAttribute('data-shop') || '{}'); } catch (e) { W = {}; }
  var BAG = !!W.add, wide = matchMedia('(min-width:900px)'), H = d.documentElement;
  function $(s, r) { return (r || L).querySelector(s); }
  function all(s, r) { return [].slice.call((r || L).querySelectorAll(s)); }
  function el(t, c, x) { var e = d.createElement(t); if (c) e.className = c; if (x) e.textContent = x; if (t === 'button') e.type = 'button'; return e; }

  /* ── ① 담아 둔 판 ── */
  var KEY = { w: 'cv3-wish', c: 'cv3-bag' }, mem = {};
  function get(k) { if (mem[k]) return mem[k]; var v = []; try { v = JSON.parse(localStorage.getItem(KEY[k]) || '[]'); } catch (e) { v = []; }
    return (mem[k] = Array.isArray(v) ? v.filter(function (n) { return typeof n === 'number' && n > 0 && n % 1 === 0; }) : []); }
  function has(k, n) { return get(k).indexOf(n) >= 0; }
  function mark(r) {
    all('[data-kw]', r).forEach(function (b) { var on = has('w', +b.getAttribute('data-kw')); b.setAttribute('aria-pressed', on ? 'true' : 'false'); b.setAttribute('aria-label', on ? W.unwish : W.wish); });
    all('[data-kc]', r).forEach(function (b) { var on = has('c', +b.getAttribute('data-kc')); b.setAttribute('aria-pressed', on ? 'true' : 'false'); b.textContent = on ? W.added : b.closest('.cv3-lay') ? W.add_long : W.add; b.setAttribute('aria-label', on ? W.added : W.add_long); });
    all('[data-go]').forEach(function (a) { var g = a.getAttribute('data-go'); a.classList.toggle('has', (g === 'wish' && get('w').length > 0) || (g === 'bag' && get('c').length > 0)); });
  }
  function wishing() { return !!L.cv3 && L.cv3.state().view === 'wish'; }
  function flip(k, n) {
    var v = get(k), i = v.indexOf(n), on = i < 0, w = k === 'w';
    if (on) v.unshift(n); else v.splice(i, 1);
    try { localStorage.setItem(KEY[k], JSON.stringify(v)); } catch (e) { /* 저장을 막은 브라우저 = 이 쪽에 있는 동안만 */ }
    mark();
    if (on) say(w ? W.wished : W.bagged, w ? W.wish_go : W.bag, function () { go(w ? 'wish' : 'bag'); });
    else say(w ? W.unwished : W.unbagged, W.undo, function () { flip(k, n); });
    if (w && !open && wishing()) L.cv3.again();
  }
  window.addEventListener('storage', function (e) { if (e.key === KEY.w || e.key === KEY.c) { mem = {}; mark(); } });
  window.addEventListener('pageshow', function (e) { if (e.persisted) { mem = {}; mark(); } });
  function tools(n) { var b = el('div', 'cv3-do'), w = el('button', 'cv3-wi'); w.setAttribute('data-kw', n); w.setAttribute('aria-label', has('w', n) ? W.unwish : W.wish); w.setAttribute('aria-pressed', has('w', n) ? 'true' : 'false'); b.appendChild(w);
    if (BAG) { var c = el('button', 'cv3-add', has('c', n) ? W.added : W.add); c.setAttribute('data-kc', n); c.setAttribute('aria-pressed', has('c', n) ? 'true' : 'false'); b.appendChild(c); }
    return b; }
  var tip = el('div', 'cv3-say'), tt = 0; tip.setAttribute('role', 'status'); tip.hidden = true; L.appendChild(tip);
  function say(t, b, fn) { tip.textContent = ''; tip.appendChild(el('span', '', t)); var x = el('button', '', b); x.onclick = function () { tip.hidden = true; fn(); }; tip.appendChild(x); tip.hidden = false;
    clearTimeout(tt); tt = setTimeout(function () { tip.hidden = true; }, 3600); }

  /* ── ④ 장르 줄 자리 ── */
  var tree = $('.cv3-tree'), subs = tree ? all('[data-p]', tree) : [];
  function place() {
    subs.forEach(function (u) { var b = $('[data-i="' + u.getAttribute('data-p') + '"]:not([data-up])', tree); if (wide.matches && b) b.parentNode.appendChild(u); else tree.appendChild(u); });
    fit(); }
  function fit() { if (!tree) return;
    L.style.setProperty('--cv3-th', (wide.matches ? 0 : tree.offsetHeight) + 'px');
    if (!wide.matches) all('ul', tree).concat(all('.cv3-st')).forEach(function (u) { var c = $('[aria-current],[aria-pressed="true"]', u); if (!c || !u.offsetWidth) return;
      var x = c.getBoundingClientRect(), y = u.getBoundingClientRect(); if (x.left < y.left + 8 || x.right > y.right - 24) u.scrollLeft += x.left - y.left - 40; }); }
  if (wide.addEventListener) wide.addEventListener('change', place);

  /* ── ③ 바로 가기 · 찾기 ── */
  function find(o) { var q = $('.cv3-fq input'); if (!q) return; L.classList.toggle('cv3-find', o); if (o) { window.scrollTo(0, 0); q.focus(); } }
  var dev = el('p', 'cv3-wd', W.wish_dev), ul = $('.cv3-cards'); dev.hidden = true; ul.parentNode.insertBefore(dev, ul);      /* 찜한 판 화면의 한 줄(찜이 이 브라우저에만 남는다) */
  function go(k) {
    if (!L.cv3 || !$('.cv3-fq')) { location.href = k === 'find' ? '/album/#find' : k === 'album' ? '/album/' : '/album/?view=' + k; return; }
    if (k === 'find') { if (leave()) history.replaceState(null, '', L.cv3.url()); find(!L.classList.contains('cv3-find')); return; }
    find(false); L.cv3.view(k === 'album' ? '' : k); }
  function painted(M, s) { if (s.q && !wide.matches) L.classList.add('cv3-find');
    all('[data-go]').forEach(function (a) { var g = a.getAttribute('data-go'); if (g === (s.view === 'wish' || s.view === 'bag' ? s.view : 'album')) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
    dev.hidden = s.view !== 'wish'; fit(); grow(); }
  var qg = d.querySelector('.cv3-q-go'); if (qg) qg.addEventListener('click', function (e) { e.preventDefault(); e.stopImmediatePropagation(); go('find'); });

  /* ── ② 겹쳐 보기 ── */
  var lay = null, sl, open = false, pop = false, mine = false, seq = [], at = 0, back = null, st = 0;
  function build() {
    lay = el('div', 'cv3-lay'); lay.hidden = true; lay.tabIndex = -1; lay.setAttribute('role', 'dialog'); lay.setAttribute('aria-label', W.lay);
    var h = el('div', 'cv3-lay-h'), x = el('button', 'cv3-lay-x', W.back), n = el('span'), pv = el('button', 'cv3-lay-p', W.prev), nx = el('button', 'cv3-lay-n', W.next);
    x.onclick = function () { shut(true); }; pv.onclick = function () { step(-1); }; nx.onclick = function () { step(1); };
    n.appendChild(pv); n.appendChild(nx); h.appendChild(x); h.appendChild(n); lay.appendChild(h);
    sl = el('div', 'cv3-lay-s'); lay.appendChild(sl); lay.appendChild(el('div', 'cv3-lay-b')); L.appendChild(lay);
    sl.addEventListener('scroll', function () { clearTimeout(st); st = setTimeout(function () { var i = Math.round(sl.scrollLeft / sl.clientWidth); if (open && i !== at && seq[i]) { at = i; fill(); } }, 70); }, { passive: true });
    window.addEventListener('resize', function () { if (open) sl.scrollLeft = at * sl.clientWidth; });
  }
  function text(c, k) { var e = c.el && $(k, c.el); return e ? e.textContent : k === '.cv3-ar' ? (c.r || {}).artist || '' : k === '.cv3-al' ? (c.r || {}).album || '' : ''; }
  function wait(c) { /* 쪽이 오기 전 = 목록에 이미 있는 자켓과 이름 */
    var m = el('div', 'cv3-pd cv3-gpd'), t = el('div', 'cv3-top'), v = el('div', 'cv3-vw'), s = el('div', 'cv3-stage'), z = el('span', 'cv3-zoom'), b = el('div', 'cv3-bx'), i = c.el && $('img', c.el), g = el('img');
    g.alt = ''; g.src = i ? i.currentSrc || i.src : '/' + ((c.r || {}).img || ''); z.appendChild(g); s.appendChild(z); v.appendChild(s); t.appendChild(v);
    var h = el('h2'); h.appendChild(el('span', 'cv3-h-ar', text(c, '.cv3-ar'))); h.appendChild(el('span', 'cv3-h-al', text(c, '.cv3-al'))); b.appendChild(h); t.appendChild(b); m.appendChild(t); return m; }
  function load(i) { var c = seq[i], p = sl.children[i]; if (!c || !p || p.cv3) return; p.cv3 = 1; p.appendChild(wait(c));
    fetch(c.h, { credentials: 'same-origin' }).then(function (r) { if (!r.ok) throw 0; return r.text(); }).then(function (t) {
      var m = new DOMParser().parseFromString(t, 'text/html').querySelector('main.cv3-pd'); if (!m) throw 0;
      all('.cv3-rel,script', m).forEach(function (x) { x.parentNode.removeChild(x); });
      var b = el('div', m.className), h = $('h1', m); if (h) { var k = el('h2'); while (h.firstChild) k.appendChild(h.firstChild); h.parentNode.replaceChild(k, h); }
      while (m.firstChild) b.appendChild(d.adoptNode(m.firstChild));
      if (!p.cv3) return; p.textContent = ''; p.appendChild(b);
      if (typeof cv3Detail !== 'undefined') cv3Detail.forEach(function (f) { f(b); });
    }).then(null, function () { p.cv3 = 0; if (open && seq[at] === c) location.replace(c.h); }); }
  function fill() {
    all('.cv3-lay-s > div', lay).forEach(function (p, i) { if (p.cv3 && Math.abs(i - at) > 2) { p.cv3 = 0; p.textContent = ''; } else if (i !== at) all('.cv3-yt', p).forEach(function (y) { y.parentNode.removeChild(y); }); });
    load(at); load(at + 1); load(at - 1);
    var c = seq[at], b = $('.cv3-lay-b', lay), row = c.el && $('.cv3-pr', c.el); b.textContent = '';
    if (row) b.appendChild(row.cloneNode(true)); else b.appendChild(el('span', 'cv3-pr'));
    b.appendChild(tools(c.n)); mark(b);
    $('.cv3-lay-p', lay).disabled = !at; $('.cv3-lay-n', lay).disabled = at >= seq.length - 1;
    history.replaceState({ cv3: c.n }, '', c.h);
    if (at > seq.length - 4 && L.cv3) L.cv3.start(); }
  function grow() { if (!open || !L.cv3) return; var s = L.cv3.seq(), i = s.indexOf(seq[at]); if (i !== at || s.length <= seq.length) return;     /* 목록이 다 왔다 = 뒤에 이어 붙임 */
    seq = s.slice(); while (sl.children.length < seq.length) sl.appendChild(el('div')); $('.cv3-lay-n', lay).disabled = at >= seq.length - 1; load(at + 1); }
  function show(c, push) {
    if (!lay) build();
    if (!open) { back = c.el; if (push) { L.cv3.keep(); history.pushState({ cv3: c.n }, '', c.h); } }
    seq = L.cv3.seq().slice(); at = Math.max(0, seq.indexOf(c)); open = true; lay.hidden = false; H.classList.add('cv3-over');
    sl.textContent = ''; var f = d.createDocumentFragment(); seq.forEach(function () { f.appendChild(el('div')); }); sl.appendChild(f);
    sl.scrollLeft = at * sl.clientWidth; fill(); now(c); lay.focus({ preventScroll: true }); }
  function now(c) { all('.cv3-cell.is-now').forEach(function (x) { x.classList.remove('is-now'); }); if (c && c.el) c.el.classList.add('is-now'); }
  function step(k) { if (!seq[at + k]) return; at += k; fill(); now(seq[at]); sl.scrollTo({ left: at * sl.clientWidth, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); }
  function hide() { open = false; lay.hidden = true; H.classList.remove('cv3-over'); sl.textContent = ''; }
  function leave() { if (!open) return false; hide(); return true; }      /* 기록은 부른 쪽이 정한다 */
  function shut(hist) { if (!open) return; hide(); if (wishing()) L.cv3.again();
    var c = seq[at], e = c && L.cv3.show(c); if (e) { now(c); var r = e.getBoundingClientRect(); if (e !== back ? r.top < 120 || r.bottom > innerHeight - 20 : r.bottom < 160 || r.top > innerHeight - 120) e.scrollIntoView({ block: 'center' }); var a = $('a.cv3-card', e); if (a) a.focus({ preventScroll: true }); }
    if (hist) { mine = true; setTimeout(function () { mine = false; }, 800); history.back(); } }      /* mine = 우리가 부른 뒤로 가기 — 목록을 다시 그리지 않는다(보던 자리 그대로) */
  window.addEventListener('popstate', function (e) {
    var n = e.state && e.state.cv3; pop = open || !!n || mine; mine = false; setTimeout(function () { pop = false; }, 0);
    if (n) { var c = L.cv3 && L.cv3.seq().filter(function (x) { return x.n === n; })[0]; if (c) show(c, false); else location.reload(); }
    else shut(false); });
  d.addEventListener('keydown', function (e) { if (!open || /INPUT|SELECT/.test((e.target || {}).tagName || '')) return;
    if (e.key === 'Escape') shut(true); else if (e.key === 'ArrowRight') step(1); else if (e.key === 'ArrowLeft') step(-1);
    else if (e.key === 'Tab' && !wide.matches) { var f = all('button,a[href]', lay).filter(function (x) { return !x.disabled && x.offsetParent !== null; }), a = d.activeElement;
      if (e.shiftKey && (a === f[0] || a === lay)) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && a === f[f.length - 1]) { e.preventDefault(); f[0].focus(); } } });

  L.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('[data-kw],[data-kc],[data-go],a.cv3-card'); if (!t || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (t.hasAttribute('data-kw')) { flip('w', +t.getAttribute('data-kw')); return; }
    if (t.hasAttribute('data-kc')) { flip('c', +t.getAttribute('data-kc')); return; }
    if (t.hasAttribute('data-go')) { e.preventDefault(); go(t.getAttribute('data-go')); return; }
    var h = t.getAttribute('href'), c = L.cv3 && window.fetch && window.DOMParser && !t.closest('.cv3-lay') && L.cv3.seq().filter(function (x) { return x.h === h; })[0];
    if (c) { e.preventDefault(); show(c, true); } });

  window.cv3Keep = { has: has, tools: tools, painted: painted, word: function (k) { return W[k] || ''; }, held: function () { return pop || open; }, leave: leave };
  L.classList.add('cv3-on'); place(); mark();
  d.addEventListener('DOMContentLoaded', function () { if (location.hash === '#find') go('find'); mark(); });
})();
