"""
글꼴을 이 사이트에서 실제로 쓰는 글자만 담아 다시 만든다. 화면 문구를 고친 뒤 한 번 돌린다.

    python scripts/build-fonts.py [원본 글꼴 폴더]

- core: 소스에 나오는 글자. 첫 화면에서 받는다.
- rest: 나머지 상용 한글(KS X 1001). 관리자 화면에서 새 글자를 넣었을 때만 브라우저가 받는다.
원본(모두 SIL OFL): Rozha One, Hahmlet, Pretendard Variable. 원본은 저장소에 넣지 않는다.
"""
import io, os, re, sys, glob
from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = sys.argv[1] if len(sys.argv) > 1 else os.environ.get("LEES_FONT_SRC", "F:/DevCache/fonts/leescafe")
OUT = os.path.join(ROOT, "src", "fonts")

text = ""
for p in glob.glob(os.path.join(ROOT, "src", "**", "*.ts*"), recursive=True):
    if f"{os.sep}admin" in p or f"{os.sep}api{os.sep}" in p:
        continue
    text += io.open(p, encoding="utf-8").read()
ascii_ = "".join(chr(c) for c in range(0x20, 0x7F))
punct = "·•→←↑↓–—…‘’“”×°₩½éÉ✓"
used = set(ch for ch in text if "가" <= ch <= "힣" or ch in punct) | set(ascii_) | set(punct)
ksx = set()
for a in range(0xB0, 0xC9):
    for b in range(0xA1, 0xFF):
        ksx.add(bytes([a, b]).decode("euc_kr"))
core, rest = used, ksx - used


def make(font, chars, name, features=("kern", "liga", "calt", "ccmp", "locl", "mark", "mkmk", "tnum")):
    o = subset.Options()
    o.flavor = "woff2"
    o.layout_features = list(features)
    o.name_IDs = [0, 1, 2, 13, 14]
    o.notdef_outline = True
    o.hinting = False
    o.desubroutinize = True
    s = subset.Subsetter(o)
    s.populate(unicodes=[ord(c) for c in chars])
    s.subset(font)
    dst = os.path.join(OUT, name)
    subset.save_font(font, dst, o)
    print(f"{name:32s} {len(chars):5d}자 {os.path.getsize(dst)/1024:7.1f} KB")


def hahmlet():
    f = TTFont(os.path.join(SRC, "Hahmlet.ttf"))
    return instancer.instantiateVariableFont(f, {"wght": 900})


def pretendard():
    f = TTFont(os.path.join(SRC, "PretendardVariable.woff2"))
    return instancer.instantiateVariableFont(f, {"wght": (400, 800)})


jobs = {
    "rozha": lambda: make(TTFont(os.path.join(SRC, "RozhaOne.ttf")), set(ascii_) | set("•–—…‘’“”éÉ·"), "rozha-latin.woff2"),
    "hahmlet-core": lambda: make(hahmlet(), core, "hahmlet-900-core.woff2"),
    "hahmlet-rest": lambda: make(hahmlet(), rest, "hahmlet-900-rest.woff2"),
    "pretendard-core": lambda: make(pretendard(), core, "pretendard-core.woff2"),
    "pretendard-rest": lambda: make(pretendard(), rest, "pretendard-rest.woff2"),
}
only = os.environ.get("ONLY")
for k, job in jobs.items():
    if not only or k in only.split(","):
        job()
print("한글(쓰는 글자):", len([c for c in core if "가" <= c <= "힣"]))
