/** 누른 그 순간에 복사한다. 복사를 기다렸다가 새 창을 열면 사파리가 창을 막는다. */
export function copyNow(text: string): boolean {
  const el = document.createElement("textarea");
  el.value = text;
  el.readOnly = true;
  el.style.cssText = "position:fixed;top:0;left:0;opacity:0;font-size:16px";
  document.body.append(el);
  el.select();
  el.setSelectionRange(0, text.length);
  let ok = false;
  try {
    ok = document.execCommand("copy");
  } catch {}
  el.remove();
  return ok;
}
