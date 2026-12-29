/* CODEDVINYLS 홈 배너 넘김(2026-12-26) — 저절로 넘기지 않는다. 손가락 넘김 = CSS scroll-snap · 여기는 화살표 둘만(스크립트가 없으면 화살표가 서지 않는다). */
(function () {
  var box = document.querySelector(".cv3-bv"), list = box && box.querySelector(".cv3-bvs"), nav = box && box.querySelector(".cv3-bvn");
  if (!list || !nav) return;
  var bs = [].slice.call(nav.querySelectorAll("button")), n = list.children.length, still = window.matchMedia && matchMedia("(prefers-reduced-motion:reduce)");
  function at() { return Math.max(0, Math.min(n - 1, Math.round(list.scrollLeft / (list.clientWidth || 1)))); }
  function paint() { var i = at(); bs[0].setAttribute("aria-disabled", i === 0 ? "true" : "false"); bs[1].setAttribute("aria-disabled", i === n - 1 ? "true" : "false"); }
  bs.forEach(function (b) {
    b.addEventListener("click", function () {
      var i = at() + (+b.getAttribute("data-d"));
      if (i < 0 || i >= n) return;
      list.scrollTo({ left: i * list.clientWidth, behavior: still && still.matches ? "auto" : "smooth" });
    });
  });
  list.addEventListener("scroll", paint, { passive: true });
  window.addEventListener("resize", paint);
  nav.hidden = false;
  paint();
})();
