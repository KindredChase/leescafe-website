// 진짜 브라우저로 모든 쪽을 연다: 화면 오류, 못 받은 파일, 옆 넘침, 쪽에서 쪽으로 넘어가기.
// check-site.mjs는 HTML만 읽어서 '열면 멈추는 화면'을 모른다. 올리기 전에 둘 다 돌린다.
//   node scripts/check-browser.mjs <주소 또는 정적 파일 폴더> [puppeteer-core가 있는 폴더]
import fs from "node:fs";
import http from "node:http";
import { createRequire } from "node:module";
import os from "node:os";
import path from "node:path";

const [target = "http://localhost:3000", tools = "F:/DevCache/tools/shots"] = process.argv.slice(2);
const puppeteer = createRequire(path.join(tools, "package.json"))("puppeteer-core");
const SITE = "https://leescafe.kr";
const types = { html: "text/html", css: "text/css", js: "text/javascript", txt: "text/plain", xml: "application/xml", json: "application/json", webp: "image/webp", jpg: "image/jpeg", png: "image/png", woff2: "font/woff2", ico: "image/x-icon", webmanifest: "application/manifest+json" };

let base = target.replace(/\/$/, "");
let server;
if (!/^https?:/.test(target)) {
  server = http.createServer((req, res) => {
    const p = decodeURIComponent(new URL(req.url, "http://x").pathname);
    const file = [p === "/" ? "/index.html" : p, `${p}.html`].map((f) => path.join(target, f)).find((f) => fs.existsSync(f) && fs.statSync(f).isFile());
    res.writeHead(file ? 200 : 404, { "content-type": types[path.extname(file ?? "x.html").slice(1)] ?? "application/octet-stream" });
    res.end(fs.readFileSync(file ?? path.join(target, "404.html")));
  });
  await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
  base = `http://127.0.0.1:${server.address().port}`;
}

const map = await (await fetch(`${base}/sitemap.xml`)).text();
const pages = [...map.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].replace(SITE, "") || "/");
const profile = fs.mkdtempSync(path.join(os.tmpdir(), "lees-check-"));
const browser = await puppeteer.launch({ executablePath: process.env.CHROME ?? "C:/Program Files/Google/Chrome/Application/chrome.exe", headless: "new", userDataDir: profile, args: ["--no-first-run"] });
const bad = [];

/* 'networkidle'로 기다리지 않는다. 저장된 응답에는 끝났다는 신호가 오지 않아 두 번째 방문부터 멈춘다. */
const go = async (p, route) => {
  await p.goto(base + route, { waitUntil: "load", timeout: 45000 });
  await new Promise((ok) => setTimeout(ok, 1500));
};

const open = async (name, width, mobile) => {
  const p = await browser.newPage();
  p.on("pageerror", (e) => bad.push(`${name}: 화면 오류 ${e.message.slice(0, 160)}`));
  p.on("response", (r) => r.status() >= 400 && bad.push(`${name}: ${r.status()} ${r.url().replace(base, "")}`));
  await p.setViewport({ width, height: 844, isMobile: mobile, hasTouch: mobile });
  return p;
};

await Promise.all(
  [[360, true], [1440, false]].flatMap(([width, mobile]) =>
    pages.map(async (route) => {
      const name = `${route} ${width}`;
      const p = await open(name, width, mobile);
      await go(p, route);
      const got = await p.evaluate(() => ({ broken: document.documentElement.id === "__next_error__" || !document.querySelector("main h1"), wide: document.documentElement.scrollWidth }));
      if (got.broken) bad.push(`${name}: 화면이 뜨지 않는다`);
      if (got.wide > width) bad.push(`${name}: 옆으로 ${got.wide - width}px 넘친다`);
      await p.close();
    }),
  ),
);

/* 링크를 눌러 한 바퀴 돈다. 새로 고침 없이 넘어가야 한다. */
const p = await open("쪽 넘기기", 1440, false);
await go(p, "/");
await p.evaluate(() => (window.__same = true));
for (const route of [...pages.slice(1), "/"]) {
  if (!(await p.evaluate((r) => document.querySelector(`a[href="${r}"]`)?.click() ?? Boolean(document.querySelector(`a[href="${r}"]`)), route))) {
    bad.push(`쪽 넘기기: ${route}로 가는 링크가 없다`);
    break;
  }
  await p.waitForFunction((r) => location.pathname === r && document.querySelector("main h1"), { timeout: 15000 }, route).catch(() => bad.push(`쪽 넘기기: ${route}로 가지 못한다`));
  if (!(await p.evaluate(() => window.__same))) bad.push(`쪽 넘기기: ${route}에서 새로 고침이 일어난다`);
  await p.evaluate(() => (window.__same = true));
}

await browser.close();
server?.close();
fs.rmSync(profile, { recursive: true, force: true, maxRetries: 5 });
console.log(bad.length ? `고칠 것 ${bad.length}개\n  ${[...new Set(bad)].join("\n  ")}` : `브라우저 점검 통과: ${pages.length}쪽 × 두 폭, 쪽 넘기기`);
process.exit(bad.length ? 1 : 0);
