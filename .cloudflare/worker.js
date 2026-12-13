// 사이트 호스팅 Cloudflare — GitHub Pages 와 같은 주소 규칙(설계 cv_ops_main/backend/plans/site_host_cloudflare_v0_261211.md §7 P1).
// 정적 자산이 경로와 정확히 맞으면 이 스크립트는 돌지 않는다(html_handling none · run_worker_first false). 안 맞을 때만:
//   /a/b/ → /a/b/index.html(200)
//   /a/b  → /a/b.html 있으면 200 · /a/b/index.html 있으면 301 → /a/b/ · 둘 다 없으면 404
//   404   → /404.html 이 있으면 그 본문(상태 404) · 없으면 짧은 404
// 고객 문안 0(404 쪽 문안은 /404.html 로만 — 편집장 몫).
// 캐시 = GitHub Pages 와 같은 10분. 바로 맞는 파일 = repo 뿌리 _headers · 이 스크립트가 돌려주는 응답 = 여기서 같은 값
// (Cloudflare 문서: _headers 는 Worker 가 만든 응답에 안 붙는다).
const CACHE = "public, max-age=600";
const cached = (r) => {
  const h = new Headers(r.headers);
  h.set("Cache-Control", CACHE);
  return new Response(r.body, { status: r.status, statusText: r.statusText, headers: h });
};
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname;
    const asset = (p) => env.ASSETS.fetch(new Request(new URL(p, url.origin), { method: request.method, headers: request.headers }));
    if (path.endsWith("/")) {
      const r = await asset(path + "index.html");
      if (r.status !== 404) return cached(r);
    } else {
      const r = await asset(path + ".html");
      if (r.status !== 404) return cached(r);
      const d = await asset(path + "/index.html");
      if (d.status !== 404) {
        return new Response(null, { status: 301, headers: { Location: path + "/" + url.search, "Cache-Control": CACHE } });
      }
    }
    const nf = await asset("/404.html");
    if (nf.status === 200) {
      return new Response(nf.body, { status: 404, headers: nf.headers });
    }
    return new Response("404 Not Found", { status: 404, headers: { "Content-Type": "text/plain; charset=utf-8" } });
  },
};
