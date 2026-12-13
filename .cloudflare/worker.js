// 사이트 호스팅 Cloudflare — GitHub Pages 와 같은 주소 규칙(설계 cv_ops_main/backend/plans/site_host_cloudflare_v0_261211.md §7 P1).
// 정적 자산이 경로와 정확히 맞으면 이 스크립트는 돌지 않는다(html_handling none · run_worker_first false). 안 맞을 때만:
//   겹친 / 는 하나로(GitHub 와 같음 · //x 를 다른 사이트 주소로 읽히게 두지 않는다 — 261214 GPT 검수 · 오픈 리다이렉트 막음)
//   /a/b/ → /a/b/index.html(200)
//   /a/b  → /a/b.html 있으면 200 · /a/b/index.html 있으면 301 → 같은 출처 절대 주소 /a/b/(검색어 유지) · 둘 다 없으면 404
//   404   → /404.html 이 있으면 그 본문(상태 404) · 없으면 짧은 404
//   자산 쪽 오류(5xx 등) = 캐시 · 301 로 바꾸지 않고 그대로 돌려준다(261214 GPT 검수)
// 고객 문안 0(404 쪽 문안은 /404.html 로만 — 편집장 몫).
// 캐시 = GitHub Pages 와 같은 10분. 바로 맞는 파일 = repo 뿌리 _headers · 이 스크립트가 돌려주는 정상 응답 = 여기서 같은 값
// (Cloudflare 문서: _headers 는 Worker 가 만든 응답에 안 붙는다). 404 는 캐시하지 않는다(새 쪽이 바로 보이게).
const CACHE = "public, max-age=600";
const fine = (r) => (r.status >= 200 && r.status < 300) || r.status === 304;
const cached = (r) => {
  const h = new Headers(r.headers);
  h.set("Cache-Control", CACHE);
  return new Response(r.body, { status: r.status, statusText: r.statusText, headers: h });
};
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname.replace(/\/{2,}/g, "/");
    const at = (p) => {
      const u = new URL(url.toString());
      u.pathname = p;
      return u;
    };
    const asset = (p) => {
      const u = at(p);
      u.search = "";
      return env.ASSETS.fetch(new Request(u.toString(), { method: request.method, headers: request.headers }));
    };
    if (path.endsWith("/")) {
      const r = await asset(path + "index.html");
      if (r.status !== 404) return fine(r) ? cached(r) : r;
    } else {
      const r = await asset(path + ".html");
      if (r.status !== 404) return fine(r) ? cached(r) : r;
      const d = await asset(path + "/index.html");
      if (fine(d)) {
        return new Response(null, { status: 301, headers: { Location: at(path + "/").toString(), "Cache-Control": CACHE } });
      }
      if (d.status !== 404) return d;
    }
    const nf = await asset("/404.html");
    if (nf.status === 200) {
      return new Response(request.method === "HEAD" ? null : nf.body, { status: 404, headers: nf.headers });
    }
    return new Response(request.method === "HEAD" ? null : "404 Not Found",
      { status: 404, headers: { "Content-Type": "text/plain; charset=utf-8" } });
  },
};
