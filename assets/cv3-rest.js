/* CODEDVINYLS 「더 보기」(2026-12-26) — 처음 몇만 보이고 누르면 한꺼번에 편다. 스크립트가 없으면 처음부터 다 보인다. */
(function () {
  [].forEach.call(document.querySelectorAll(".cv3-r-fd"), function (box) {
    var btn = box.querySelector(".cv3-r-more"), first = box.querySelector("[data-more]");
    if (!btn || !first) return;
    box.classList.add("is-cut");
    btn.hidden = false;
    btn.addEventListener("click", function () {
      box.classList.remove("is-cut");
      btn.hidden = true;
      first.setAttribute("tabindex", "-1");
      first.focus({ preventScroll: true });
    });
  });
})();
