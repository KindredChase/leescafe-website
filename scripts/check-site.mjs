// 올리기 전 점검: 켜져 있는 사이트를 손님과 검색엔진의 눈으로 한 바퀴 돈다.
//   node scripts/check-site.mjs http://localhost:3000 [--preview]
const base = (process.argv[2] ?? "http://localhost:3000").replace(/\/$/, "");
const preview = process.argv.includes("--preview");
const SITE = "https://leescafe.kr";
let bad = 0;
const say = (ok, what, more = "") => {
  if (!ok) bad++;
  if (!ok || process.argv.includes("-v")) console.log(ok ? "  ✓" : "  ✗", what, more);
};
const get = async (p) => {
  const r = await fetch(base + p, { redirect: "manual" });
  return { status: r.status, headers: r.headers, text: /text|xml|json/.test(r.headers.get("content-type") ?? "") ? await r.text() : "", size: Number(r.headers.get("content-length") ?? 0), type: r.headers.get("content-type") ?? "" };
};
const attr = (tag, name) => tag.match(new RegExp(`${name}="([^"]*)"`))?.[1]?.replace(/&amp;/g, "&").replace(/&#x27;/g, "'").replace(/&quot;/g, '"');
const meta = (html, key) => {
  const tag = html.match(new RegExp(`<meta[^>]*(?:name|property)="${key}"[^>]*>`))?.[0];
  return tag && attr(tag, "content");
};

const map = await get("/sitemap.xml");
const pages = [...map.text.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].replace(SITE, "") || "/");
say(pages.length >= 6, "사이트맵 쪽수", String(pages.length));
const images = [...map.text.matchAll(/<image:loc>([^<]+)<\/image:loc>/g)].map((m) => m[1].replace(SITE, ""));

const html = Object.fromEntries(await Promise.all(pages.map(async (p) => [p, await get(p)])));
const seen = { title: new Map(), desc: new Map(), og: new Map() };
const links = new Map(); // 주소 → 나온 쪽
const files = new Set(images);

for (const p of pages) {
  const { status, text: h, headers } = html[p];
  console.log(p);
  say(status === 200, "200으로 열린다", String(status));
  const title = h.match(/<title>([^<]*)<\/title>/)?.[1] ?? "";
  const desc = meta(h, "description") ?? "";
  say(title.length >= 10 && title.length <= 60, "제목 길이", `${title.length}자 ${title}`);
  say(desc.length >= 30 && desc.length <= 90, "설명 길이", `${desc.length}자 ${desc}`);
  for (const [k, v] of [["title", title], ["desc", desc], ["og", meta(h, "og:image")]]) {
    say(!seen[k].has(v), `다른 쪽과 다른 ${k}`, seen[k].get(v) ?? "");
    seen[k].set(v, p);
  }
  const canonical = attr(h.match(/<link[^>]*rel="canonical"[^>]*>/)?.[0] ?? "", "href");
  say(canonical === (p === "/" ? SITE : SITE + p) || canonical === SITE + p, "정식 주소", canonical);
  say((h.match(/<h1[\s>]/g) ?? []).length === 1, "h1은 하나", String((h.match(/<h1[\s>]/g) ?? []).length));
  say(/<html[^>]*lang="ko"/.test(h), "lang=ko");
  const robots = `${meta(h, "robots") ?? ""} ${headers.get("x-robots-tag") ?? ""}`;
  say(preview === robots.includes("noindex"), preview ? "임시 주소는 noindex" : "색인을 막지 않는다", robots);
  files.add((meta(h, "og:image") ?? "").replace(/^https:\/\/[^/]+/, ""));

  for (const m of h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    try {
      const g = JSON.parse(m[1])["@graph"];
      say(Array.isArray(g) && g.every((x) => x["@type"]), "구조화 데이터 모양", g.map((x) => x["@type"]).join(", "));
    } catch (e) {
      say(false, "구조화 데이터 읽기", e.message);
    }
  }
  const body = h.replace(/<script[\s\S]*?<\/script>/g, "").replace(/<style[\s\S]*?<\/style>/g, "");
  const noAlt = [...body.matchAll(/<img[^>]*>/g)].filter((m) => !/\salt=/.test(m[0]));
  say(noAlt.length === 0, "모든 그림에 alt", noAlt.slice(0, 2).join(" "));
  const levels = [...body.matchAll(/<h([1-6])[\s>]/g)].map((m) => Number(m[1]));
  say(levels.every((l, i) => i === 0 || l - levels[i - 1] <= 1), "제목 단계를 건너뛰지 않는다", levels.join(""));
  const words = body.replace(/<[^>]+>/g, " ");
  say(!/undefined|NaN|\[object/.test(words), "깨진 글자 없음", words.match(/.{20}(undefined|NaN|\[object).{20}/)?.[0]);
  for (const m of body.matchAll(/<a[^>]*href="([^"]+)"/g)) links.set(m[1].replace(/&amp;/g, "&"), p);
  for (const m of body.matchAll(/(?:src|href)="(\/(?:dish|photo|og|icons)\/[^"]+)"/g)) files.add(m[1]);
}

console.log("링크와 파일");
for (const [href, from] of links) {
  if (!href.startsWith("/") && !href.startsWith("#")) continue;
  const [full, hash] = (href.startsWith("#") ? from + href : href).split("#");
  const path = full.split("?")[0];
  if (path === "/admin") continue;
  const target = html[path];
  say(Boolean(target), "이어지는 쪽이 있다", `${from} → ${href}`);
  if (hash && target) say(target.text.includes(`id="${hash}"`), "이어지는 자리가 있다", `${from} → ${href}`);
}
const checked = await Promise.all([...files].filter(Boolean).map(async (f) => [f, await get(f)]));
for (const [f, r] of checked) say(r.status === 200 && r.type.startsWith("image/"), "그림이 열린다", `${f} ${r.status}`);
for (const [f, r] of checked) if (f.startsWith("/og/")) say(r.size < 300_000, "공유 그림 300KB 미만", `${f} ${r.size}`);

console.log("검색엔진과 보안");
const robots = await get("/robots.txt");
say(
  preview ? /^Disallow: \/$/m.test(robots.text) : robots.text.includes(`Sitemap: ${SITE}/sitemap.xml`) && robots.text.includes("Disallow: /admin"),
  "robots.txt",
);
for (const [old, now] of [["/jungja", "/jeongja"], ["/pankyo", "/pangyo"], ["/yeoido", "/yeouido"]]) {
  const r = await get(old);
  say([301, 308].includes(r.status) && r.headers.get("location")?.endsWith(now), "옛 주소가 새 주소로 간다", `${old} ${r.status} ${r.headers.get("location")}`);
}
say((await get("/없는-쪽")).status === 404, "없는 쪽은 404");
if (!preview) {
  const admin = await get("/admin/login");
  say((meta(admin.text, "robots") ?? "").includes("noindex"), "관리자 화면은 noindex");
}
for (const k of ["x-content-type-options", "referrer-policy", "content-security-policy"]) say(html["/"].headers.has(k), k);
console.log(bad ? `\n고칠 것 ${bad}개` : `\n모두 통과: ${pages.length}쪽, 그림 ${files.size}개, 링크 ${links.size}개`);
process.exit(bad ? 1 : 0);
