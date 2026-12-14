import { load, save, state } from "./state.js";
import { preloadUrls, routeFromPath, screenFor } from "./routes.js";
import { extraPage } from "./extra.js";
import { wire } from "./wire.js";
import { mountResults } from "./results.js";
import { loadPhotos } from "./photos.js";

const INJECT = `<style id="m58-fix">
@font-face { font-family: "Noto Sans CJK SC"; src: url("/fonts/noto-sc-400.woff2") format("woff2"); font-weight: 400; font-display: swap; }
@font-face { font-family: "Noto Sans CJK SC"; src: url("/fonts/noto-sc-400.woff2") format("woff2"); font-weight: 500; font-display: swap; }
@font-face { font-family: "Noto Sans CJK SC"; src: url("/fonts/noto-sc-700.woff2") format("woff2"); font-weight: 600; font-display: swap; }
@font-face { font-family: "Noto Sans CJK SC"; src: url("/fonts/noto-sc-700.woff2") format("woff2"); font-weight: 700; font-display: swap; }
@font-face { font-family: "Noto Sans CJK SC"; src: url("/fonts/noto-sc-700.woff2") format("woff2"); font-weight: 800; font-display: swap; }
html, body { scrollbar-width: none; }
::-webkit-scrollbar { width: 0; height: 0; display: none; }
html, body { overflow-x: hidden; }
.phone, body.full .phone { height: auto !important; min-height: 100vh !important; overflow: visible !important; padding-bottom: 108px !important; }
body.full .tabbar, .phone > .tabbar, .tabbar,
body.full .fixedbar, .fixedbar {
  position: fixed !important; left: 0 !important; right: 0 !important; bottom: 0 !important;
  z-index: 40 !important; width: 100% !important;
}
.homeind { display: none !important; }
.m58-on { box-shadow: inset 0 0 0 1.5px #E02E24 !important; background: #FDECEB !important; }
[data-m58-id], [data-m58] { cursor: pointer; }
input.m58, textarea.m58 { border: 0; outline: 0; background: transparent; font: inherit; color: inherit; width: 100%; min-width: 0; }
</style>`;

const iframe = document.getElementById("screen");
const scaler = document.getElementById("scaler");
let token = 0;
let designWidth = 390;
let lastVariant = "";
let navSerial = 0;

function parseLocation() {
  let path = location.pathname || "/";
  let lang = "en";
  if (path === "/zh" || path.startsWith("/zh/")) {
    lang = "zh";
    path = path.slice(3) || "/";
  }
  if (!path.startsWith("/")) path = "/" + path;
  return { lang, path, query: new URLSearchParams(location.search) };
}

function variant() {
  const wide = window.innerWidth >= 820;
  if (state.layout === "app") return "app";
  if (state.layout === "web") return wide ? "desktop" : "mobile";
  return wide ? "desktop" : "app";
}

function withLang(path) {
  const q = path.includes("?") ? path.slice(path.indexOf("?")) : "";
  const bare = q ? path.slice(0, path.indexOf("?")) : path;
  const clean = bare.startsWith("/") ? bare : "/" + bare;
  if (state.lang === "zh") {
    if (clean === "/") return "/zh/" + q;
    return "/zh" + clean + q;
  }
  return clean + q;
}

export function go(path, replace) {
  const url = withLang(path);
  history.replaceState({ scroll: currentScroll() }, "", location.href);
  if (url === location.pathname + location.search) {
    render();
    return;
  }
  history[replace ? "replaceState" : "pushState"]({ scroll: 0 }, "", url);
  render();
}

let toastTimer = 0;
export function toast(message) {
  const el = document.getElementById("toast");
  el.hidden = false;
  el.textContent = message;
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), 2600);
}

export function sheet({ title, body, actions, input }) {
  const root = document.getElementById("sheet");
  // Round 69: the tag follows the sheet's own language (its title or buttons), so a sheet opened on the
  // English screen while the address is already switching to /zh/ does not get the Chinese tag.
  const urlZh = /^\/zh(\/|$|\?)/.test(location.pathname);
  const probe = [title || "", ...(actions || []).map((a) => a.label || "")].join(" ");
  const zh = /[\u3400-\u9fff]/.test(probe) ? true : /[A-Za-z]/.test(probe) ? false : urlZh;
  const acts = actions?.length ? actions : [{ label: zh ? "关闭" : "Close", primary: true }];
  root.hidden = false;
  root.innerHTML = `<div class="panel" role="dialog">
    <h2>${escapeHtml(title || "")}</h2>
    <div class="demo-tag">${zh ? "测试" : "Test"}</div>
    <p>${escapeHtml(body || "")}</p>
    ${input ? `<input id="sheet-input" value="${escapeHtml(input.value || "")}" placeholder="${escapeHtml(input.placeholder || "")}">` : ""}
    <div class="row">${acts.map((a, i) => `<button class="${a.primary ? "primary" : "ghost"}" data-i="${i}">${escapeHtml(a.label)}</button>`).join("")}</div>
  </div>`;
  root.querySelectorAll("button").forEach((btn) => {
    btn.addEventListener("click", () => {
      const action = acts[Number(btn.dataset.i)];
      const value = root.querySelector("#sheet-input")?.value;
      root.hidden = true;
      if (action?.go) go(action.go);
      if (action?.run) action.run(value);
    });
  });
  root.onclick = (e) => { if (e.target === root) root.hidden = true; };
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

const htmlCache = new Map();
let warmed = "";

function bothFrames() {
  return [document.getElementById("screen"), document.getElementById("screen-back")];
}

function frontFrame() {
  return document.getElementById("screen");
}

function fit(width) {
  designWidth = width;
  const scale = Math.min(1, window.innerWidth / width);
  const height = Math.ceil(window.innerHeight / scale) + "px";
  for (const frame of bothFrames()) {
    if (!frame) continue;
    frame.style.width = width + "px";
    frame.style.height = height;
    frame.style.transform = `scale(${scale})`;
    frame.style.transformOrigin = "top left";
  }
  scaler.style.width = Math.ceil(width * scale) + "px";
  scaler.style.height = window.innerHeight + "px";
}

function swapFrames() {
  const front = document.getElementById("screen");
  const back = document.getElementById("screen-back");
  front.id = "screen-back";
  back.id = "screen";
  front.style.visibility = "hidden";
  front.style.pointerEvents = "none";
  front.setAttribute("aria-hidden", "true");
  back.style.visibility = "visible";
  back.style.pointerEvents = "auto";
  back.removeAttribute("aria-hidden");
}

async function loadHtml(url) {
  if (htmlCache.has(url)) return htmlCache.get(url);
  const pending = fetch(url).then((res) => {
    if (!res.ok) throw new Error(url);
    return res.text();
  });
  htmlCache.set(url, pending);
  try {
    const text = await pending;
    htmlCache.set(url, text);
    return text;
  } catch (err) {
    htmlCache.delete(url);
    throw err;
  }
}

function preload(lang, v) {
  const key = lang + ":" + v;
  if (warmed === key) return;
  warmed = key;
  const run = () => {
    loadPhotos();
    for (const url of preloadUrls(lang, v)) {
      if (!htmlCache.has(url)) loadHtml(url).catch(() => {});
    }
  };
  loadPhotos();
  if ("requestIdleCallback" in window) requestIdleCallback(run);
  else setTimeout(run, 40);
}

function inject(html) {
  if (html.includes("</head>")) return html.replace("</head>", INJECT + "</head>");
  return INJECT + html;
}

function currentScroll() {
  const doc = frontFrame()?.contentDocument;
  return doc?.scrollingElement?.scrollTop || doc?.documentElement?.scrollTop || 0;
}

export function refine(updates) {
  const q = new URLSearchParams(location.search);
  for (const [key, value] of Object.entries(updates)) {
    if (!value) q.delete(key);
    else q.set(key, value);
  }
  const loc = parseLocation();
  const url = withLang(loc.path + (q.toString() ? "?" + q.toString() : ""));
  history.pushState({ scroll: currentScroll() }, "", url);
  const doc = frontFrame()?.contentDocument;
  if (!doc) return;
  mountResults(doc, {
    lang: state.lang,
    route: document.body.dataset.route,
    path: loc.path,
    query: q,
    variant: document.body.dataset.variant,
    spec: { filter: (loc.path.split("/")[2] || "") },
    go, toast, sheet, refine,
  });
}

async function render(opts = {}) {
  const my = ++token;
  const loc = parseLocation();
  if (state.lang !== loc.lang) {
    state.lang = loc.lang;
    save();
  }
  const v = variant();
  lastVariant = v;
  const route = routeFromPath(loc.path);
  document.body.dataset.route = route;
  document.body.dataset.lang = loc.lang;
  document.body.dataset.variant = v;
  document.body.dataset.nav = String(++navSerial);
  const spec = screenFor(route, v, loc.lang, loc.path);
  let html = "";
  try {
    html = spec.kind ? extraPage(spec.kind, loc.lang, state) : await loadHtml(spec.url);
  } catch {
    frontFrame().srcdoc = `<p style="font-family:sans-serif;padding:24px">Missing screen ${spec.url || ""}</p>`;
    return;
  }
  if (my !== token) return;
  fit(spec.width || 390);
  document.title = (location.pathname.startsWith("/zh") ? "本地圈" : "Localoop") + " · " + route;
  const useBack = document.body.dataset.ready && document.getElementById("screen-back");
  const target = useBack ? document.getElementById("screen-back") : frontFrame();
  target.onload = () => {
    if (my !== token) return;
    const doc = target.contentDocument;
    if (!doc) return;
    const api = { lang: loc.lang, route, path: loc.path, query: loc.query, variant: v, spec, go, toast, sheet, refine };
    try {
      wire(doc, api);
      doc.documentElement.dataset.m58Wired = "1";
    } catch (err) {
      console.error(err);
      doc.documentElement.dataset.m58Wired = "error";
    }
    if (target.id === "screen-back") swapFrames();
    const shown = frontFrame().contentDocument;
    const top = opts.scroll || 0;
    if (shown) {
      shown.documentElement.scrollTop = top;
      if (shown.scrollingElement) shown.scrollingElement.scrollTop = top;
    }
    document.body.dataset.ready = document.body.dataset.nav;
    preload(loc.lang, v);
  };
  const stamped = inject(html).replace("</body>", `<!--m58:${navSerial}--></body>`);
  target.srcdoc = stamped.includes("<!--m58:") ? stamped : inject(html) + `<!--m58:${navSerial}-->`;
}

function boot() {
  load();
  const loc = parseLocation();
  if (loc.lang === "en" && state.lang === "zh" && (location.pathname === "/" || location.pathname === "")) {
    history.replaceState({}, "", "/zh/" + location.search);
  } else if (loc.lang === "zh") {
    state.lang = "zh";
  }
  window.__M58 = { state, go, refine };
  render();
  window.addEventListener("popstate", () => render({ scroll: history.state?.scroll || 0 }));
  window.addEventListener("resize", () => {
    const v = variant();
    if (v !== lastVariant) render();
    else fit(designWidth);
  });
}

boot();
