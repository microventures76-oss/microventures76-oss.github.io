import { load, save, state } from "./state.js";
import { routeFromPath, screenFor } from "./routes.js";
import { extraPage } from "./extra.js";
import { wire } from "./wire.js";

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
.homeind {
  position: fixed !important; bottom: 8px !important; left: 50% !important;
  transform: translateX(-50%) !important; z-index: 46 !important; display: block !important;
}
.m58-on { box-shadow: inset 0 0 0 1.5px #E02E24 !important; background: #FDECEB !important; }
[data-m58-id], [data-m58] { cursor: pointer; }
input.m58, textarea.m58 { border: 0; outline: 0; background: transparent; font: inherit; color: inherit; width: 100%; min-width: 0; }
</style>`;

const iframe = document.getElementById("screen");
const scaler = document.getElementById("scaler");
let token = 0;
let designWidth = 390;
let lastVariant = "";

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
  if (url === location.pathname + location.search) {
    render();
    return;
  }
  history[replace ? "replaceState" : "pushState"]({}, "", url);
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
  const zh = state.lang === "zh";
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

function fit(width) {
  designWidth = width;
  const scale = Math.min(1, window.innerWidth / width);
  iframe.style.width = width + "px";
  iframe.style.height = Math.ceil(window.innerHeight / scale) + "px";
  iframe.style.transform = `scale(${scale})`;
  iframe.style.transformOrigin = "top left";
  scaler.style.width = Math.ceil(width * scale) + "px";
  scaler.style.height = window.innerHeight + "px";
}

function inject(html) {
  if (html.includes("</head>")) return html.replace("</head>", INJECT + "</head>");
  return INJECT + html;
}

async function render() {
  const my = ++token;
  const loc = parseLocation();
  state.lang = loc.lang;
  save();
  const v = variant();
  lastVariant = v;
  const route = routeFromPath(loc.path);
  document.body.dataset.route = route;
  document.body.dataset.lang = loc.lang;
  document.body.dataset.variant = v;
  const spec = screenFor(route, v, loc.lang, loc.path);
  let html = "";
  if (spec.kind) html = extraPage(spec.kind, loc.lang, state);
  else {
    const res = await fetch(spec.url);
    if (!res.ok) {
      iframe.srcdoc = `<p style="font-family:sans-serif;padding:24px">Missing screen ${spec.url}</p>`;
      return;
    }
    html = await res.text();
  }
  if (my !== token) return;
  fit(spec.width || 390);
  const titles = { en: "Malaysia 58", zh: "Malaysia 58" };
  document.title = titles[loc.lang] + " · " + route;
  iframe.onload = () => {
    if (my !== token) return;
    const doc = iframe.contentDocument;
    if (!doc) return;
    doc.documentElement.scrollTop = 0;
    try {
      wire(doc, {
        lang: loc.lang,
        route,
        path: loc.path,
        query: loc.query,
        variant: v,
        spec,
        go, toast, sheet,
      });
      doc.documentElement.dataset.m58Wired = "1";
    } catch (err) {
      console.error(err);
      doc.documentElement.dataset.m58Wired = "error";
    }
  };
  iframe.srcdoc = inject(html);
}

function boot() {
  load();
  const loc = parseLocation();
  if (loc.lang === "en" && state.lang === "zh" && (location.pathname === "/" || location.pathname === "")) {
    history.replaceState({}, "", "/zh/" + location.search);
  } else if (loc.lang === "zh") {
    state.lang = "zh";
  }
  window.__M58 = { state, go };
  render();
  window.addEventListener("popstate", () => render());
  window.addEventListener("resize", () => {
    const v = variant();
    if (v !== lastVariant) render();
    else fit(designWidth);
  });
}

boot();
