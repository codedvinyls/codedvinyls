/* CODEDVINYLS 갤러리 판 — ① 휴대폰 머리의 메뉴 접기(1단) ② 주간 벽의 가르기 낱말(2단 · 홈 벽 · /arrivals/) (2026-11-27)
   마크업 = _tools/site_gallery.py(a.cv3-mn · nav#cv3-gnav) · 모양 = cv3-gallery.css(header.cv3-hd.cv3-open).
   스크립트가 없으면 고리(#cv3-gnav)의 :target 으로 펼쳐진다. 전환 · 애니메이션 0 · 외부 주소 0 · 저장 0.
   가르기 낱말 = 마크업 site_gallery_pages.py(nav.cv3-wtabs a[data-view] · 홈 section.cv3-wsec[data-view] · 목록 main.cv3-wkp[data-gview]).
   스크립트가 없으면 홈 = 「전체」 꼴 그대로 · 목록 = 전부 보이고, 낱말은 제 주소(입고 목록)로 간다.
   ③ 3e — 레이블 쪽 첫 보기 장수 = 벽 열 수 × 3줄(「더 보기」 걸음 = 열 수 × 6) · 회차 쪽 묶음 한 벽(묶음이 둘 이상 · 1024 이상):
      묶음 머리 줄(.cv3-sgrp-h)을 그 묶음 첫 판 칸 안으로 옮기고(이름표 · 새 글자 0) 벽 위에 묶음 바로 가기 줄(nav.cv3-gjump — 낱말 = 묶음 이름 · 장수 그대로 · 낭독 이름 「묶음」 = 편집장 dg-1234)을 세운다.
      1023 이하로 줄면 머리 줄을 제자리로 돌린다. 이 파일은 cv3-read.js 보다 먼저 실린다(site_gallery.apply — 그 파일이 data-n 을 읽기 전). */
(function () {
  var hd = document.querySelector("header.cv3-hd");
  var mn = hd && hd.querySelector("a.cv3-mn");
  if (!mn) return;
  mn.addEventListener("click", function (e) {
    e.preventDefault();
    var open = !hd.classList.contains("cv3-open");
    hd.classList.toggle("cv3-open", open);
    mn.setAttribute("aria-expanded", open ? "true" : "false");
  });
})();
(function () {
  var roots = Array.prototype.slice.call(document.querySelectorAll(".cv3-wsec, .cv3-wkp"));
  roots.forEach(function (root) {
    var page = root.classList.contains("cv3-wkp");
    var tabs = Array.prototype.slice.call(root.querySelectorAll(".cv3-wtabs a"));
    if (!tabs.length) return;
    function set(v) {
      root.setAttribute(page ? "data-gview" : "data-view", v);
      tabs.forEach(function (a) {
        if (a.getAttribute("data-view") === v) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
      });
      if (!page) return;
      Array.prototype.forEach.call(root.querySelectorAll(".cv3-day"), function (d) {
        var hit = v === "all" || !!d.querySelector('.cv3-ses[data-kind="' + v + '"]');
        d.hidden = !hit;
        var j = root.querySelector('.cv3-wdays a[href="#' + d.id + '"]');
        if (j) j.hidden = !hit;
      });
    }
    tabs.forEach(function (a) {
      a.addEventListener("click", function (e) {
        e.preventDefault();
        var v = a.getAttribute("data-view");
        set(v);
        if (!page) return;
        history.replaceState(null, "", v === "store" ? "#store" : location.pathname);   /* 그 주 밖의 회차 줄(cv3-session.js)도 같은 보기로 */
        window.dispatchEvent(new Event("hashchange"));
      });
    });
    if (page && location.hash === "#store") set("store");
  });
})();
(function () {
  var pl = document.querySelector(".cv3-lb .cv3-plates");
  var grid = pl && pl.querySelector(".cv3-cards");
  if (grid && window.innerWidth >= 1024) {
    var cols = String(getComputedStyle(grid).gridTemplateColumns || "").split(" ").length;
    if (cols >= 5) {
      pl.setAttribute("data-n", String(cols * 3));
      pl.setAttribute("data-step", String(cols * 6));
    }
  }
})();
(function () {
  var wall = document.querySelector(".cv3-swrap .cv3-smain");
  if (!wall || !window.matchMedia) return;
  var groups = Array.prototype.slice.call(wall.querySelectorAll(".cv3-sgrp")).map(function (g) {
    return { g: g, h: g.querySelector(".cv3-sgrp-h"), cards: g.querySelector(".cv3-scards"), first: g.querySelector(".cv3-scards > .cv3-card") };
  });
  if (groups.length < 2 || groups.some(function (x) { return !x.h || !x.cards || !x.first; })) return;
  var nav = document.createElement("nav");
  nav.className = "cv3-gjump";
  nav.setAttribute("aria-label", "묶음");   /* 낭독 이름 = 편집장 dg-1234(원천 = 매장 회차 설명 글이 이 칸을 부르는 낱말) */
  groups.forEach(function (x, i) {
    var k = x.h.querySelector(".cv3-sgk"), n = x.h.querySelector(".cv3-sgn");
    x.h.id = "cv3-g" + i;
    var a = document.createElement("a");
    a.href = "#cv3-g" + i;
    a.textContent = k ? k.textContent : "";
    if (n) { var c = document.createElement("span"); c.textContent = n.textContent; a.appendChild(c); }
    nav.appendChild(a);
  });
  var mq = window.matchMedia("(min-width:1024px)");
  function place() {
    var wide = mq.matches;
    groups.forEach(function (x) {
      if (wide) x.first.insertBefore(x.h, x.first.firstChild); else x.g.insertBefore(x.h, x.cards);
    });
    if (wide) wall.insertBefore(nav, wall.firstChild); else if (nav.parentNode) nav.parentNode.removeChild(nav);
    wall.classList.toggle("cv3-gflow", wide);
  }
  place();
  if (mq.addEventListener) mq.addEventListener("change", place); else if (mq.addListener) mq.addListener(place);
})();
