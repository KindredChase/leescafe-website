// 공유할 때 보이는 그림 여섯 장(1200×630)을 public/og에 만든다.
// 개발 서버를 켜 두고: node scripts/og.mjs http://localhost:3411 <puppeteer-core가 있는 폴더>
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";

const [base = "http://localhost:3411", tools = "F:/DevCache/tools/shots"] = process.argv.slice(2);
const puppeteer = createRequire(path.join(tools, "package.json"))("puppeteer-core");
const font = (f) => `data:font/woff2;base64,${fs.readFileSync(`src/fonts/${f}.woff2`).toString("base64")}`;
const plate = (slug, left, bottom, width) => `<img src="${base}/dish/${slug}-960.webp" style="left:${left}px;bottom:${bottom}px;width:${width}px">`;
const lamp = (x, y, s) => `<i class="lamp" style="left:${x}px;top:${y}px;width:${s}px;height:${s}px"></i>`;
const awning = `<header>Lees<u>•</u>29<u>•</u>Lees<u>•</u>210<u>•</u>Lees<u>•</u>39<u>•</u>Lees</header>`;

const css = `
@font-face{font-family:R;src:url(${font("rozha-latin")})}
@font-face{font-family:H;font-weight:900;src:url(${font("hahmlet-900-core")})}
@font-face{font-family:H2;font-weight:900;src:url(${font("hahmlet-900-rest")})}
*{margin:0;box-sizing:border-box}
body{width:1200px;height:630px;position:relative;overflow:hidden;background:#fdeeb2;color:#124f1a;font:900 40px/1.3 H,H2;letter-spacing:-.03em;word-break:keep-all}
header{position:absolute;inset:0 0 auto;height:92px;display:flex;align-items:center;justify-content:center;background:linear-gradient(#0a3529,#0d4334 40%);color:#fffbe7;font:400 50px/1 R;letter-spacing:0;white-space:nowrap;box-shadow:0 8px 18px -6px #0008;z-index:5}
u{text-decoration:none;font-size:26px;margin:0 22px}
.big{font:400 172px/.9 R;letter-spacing:-.015em;white-space:nowrap}
.red{color:#d2301b}
.slab{position:absolute;inset:auto 0 0;background:linear-gradient(#46301840,transparent 14%),url(${base}/photo/marble.webp) 50% 0/1500px 460px}
img{position:absolute;filter:drop-shadow(0 14px 10px #3a280e66)}
.night{background:#06291f;color:#fdeeb2}.night .red{color:#ff7350}
.lamp{position:absolute;border-radius:50%;background:radial-gradient(circle at 42% 38%,#fff 0,#fff3cf 36%,#ffd98a 78%,#ffc863);box-shadow:0 0 34px 10px #ffd68299}
.lamp:before{content:"";position:absolute;left:50%;bottom:99%;width:2px;height:400px;background:#020f0b}
.c{position:absolute;left:0;right:0;text-align:center}`;

const branch = (no, name, tag, hours, photo, pos = "50% 50%") => `${awning}
  <div style="position:absolute;left:56px;top:150px;width:560px">
    <div style="font:400 190px/.86 R;letter-spacing:-.03em;color:#0c3512">${no}</div>
    <div style="font-size:66px;line-height:1.15;margin-top:30px">리스카페 ${name}</div>
    <div style="font-size:33px;color:#0c3512;margin-top:12px">${tag}</div>
    <div class="red" style="font-size:33px;margin-top:4px">${hours}</div>
  </div>
  <div style="position:absolute;left:640px;right:0;top:92px;bottom:0;background:url(${base}/photo/${photo}-1080.webp) ${pos}/cover"></div>`;

const cards = {
  home: `${awning}<div class="c big" style="top:142px">Brunch? <span class="red">Yes.</span></div>
    <div class="slab" style="height:178px"></div>
    ${plate("clam-chowder", 14, 34, 330)}${plate("french-toast-1", 334, 16, 356)}${plate("lasagna", 668, 40, 330)}${plate("drip-coffee", 972, 24, 220)}`,
  menu: `<div class="slab" style="top:0;background-size:1600px 1000px"></div>
    ${plate("lasagna", -214, 352, 430)}${plate("cioppino", -110, -60, 390)}${plate("french-toast-1", 992, 322, 420)}${plate("wagyu-steak", 900, -50, 390)}
    <div class="c big" style="top:180px;font-size:172px">Lees cafe</div><div class="c" style="top:366px;font-size:54px;color:#0c3512">리스카페 메뉴와 가격</div>`,
  party: `<div class="night" style="position:absolute;inset:0"></div>${lamp(120, 60, 84)}${lamp(560, 30, 64)}${lamp(1040, 40, 86)}
    <div class="c big" style="top:166px;color:#fdeeb2;font-size:132px">Whole place? <span style="color:#ff7350">YES.</span></div>
    <div class="c" style="top:312px;color:#fdeeb2;font-size:54px">리스카페 대관</div>
    <div class="slab" style="height:206px;background-color:#8a8071;background-blend-mode:normal,multiply"></div>
    ${["clam-chowder", "lasagna", "wagyu-steak", "taco-salad", "french-toast-1", "cioppino", "meatball", "roast-chicken"].map((s, i) => plate(s, 14 + i * 146, i % 2 ? 24 : 62, 168)).join("")}`,
  pangyo: branch(29, "판교점", "백현동 카페거리", "매일 오전 10시부터", "pangyo-rain"),
  jeongja: branch(210, "정자점", "정자역 5번 출구 앞", "저녁 8시까지", "jeongja-snow", "80% 60%"),
  yeouido: branch(39, "여의도점", "브라이튼 여의도 1층", "밤 9시까지", "yeouido-day", "50% 70%"),
};

fs.mkdirSync("public/og", { recursive: true });
const b = await puppeteer.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe", headless: "new" });
// 뒤에 있는 탭은 그려지지 않아 한 장씩 찍는다
const p = await b.newPage();
await p.setViewport({ width: 1200, height: 630 });
await p.goto(`${base}/robots.txt`);
for (const [name, html] of Object.entries(cards)) {
  await p.setContent(`<!doctype html><meta charset="utf-8"><style>${css}</style><body>${html}`, { waitUntil: "load", timeout: 15000 });
  await p.evaluate(() => document.fonts.ready.then(() => Promise.all([...document.images].map((i) => i.decode()))));
  await new Promise((r) => setTimeout(r, 300)); // 바탕 그림
  await p.screenshot({ path: `public/og/${name}.jpg`, type: "jpeg", quality: 84 });
  console.log(name, Math.round(fs.statSync(`public/og/${name}.jpg`).size / 1024) + "KB");
}
await b.close();
