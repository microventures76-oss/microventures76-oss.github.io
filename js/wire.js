import { state, save, ensureDemoUser, resetData, DEFAULT_NAME, DEFAULT_PHONE } from "./state.js";
import { draftFrom, DEFAULT_WORDS, parseEdit, tweakTitle } from "./ai.js";

const ANCHOR = {
  catEn: "Local Services › Aircond service",
  catZh: "本地服务 › 空调维修",
  titleEn: "Aircond service & chemical wash – same-day, PJ",
  titleLongEn: "Aircond service & chemical wash – same-day slots, PJ & Subang",
  titleZh: "空调清洗、化学清洗 – 当天上门，PJ",
  titleLongZh: "空调清洗、化学清洗 – 可当天上门，PJ & Subang",
  descEn: "Certified technicians for wall-mounted and cassette units. Same-day slots in PJ and Subang. 30-day warranty on chemical wash.",
  descZh: "持证技师，服务挂壁式和天花嵌入式空调。PJ 和 Subang 可当天上门。化学清洗保修 30 天。",
  area: "Petaling Jaya, Subang Jaya",
};

const MATCHERS = [
  [/surian 798/i, "surian-798"],
  [/setia 798/i, "setia-798"],
  [/myvi/i, "myvi-2019"],
  [/laptop|笔记本/i, "laptop"],
  [/studio room|单间/i, "studio-lrt"],
  [/deep clean|深度清洁/i, "deep-clean"],
  [/retail assistant|店员/i, "retail-ss2"],
  [/lorry \+ 2|lorry \+2|货车/i, "movers"],
  [/freehold|永久地契/i, "pj-condo"],
  [/chemical wash|化学清洗|aircond service|空调/i, "coolserve"],
];

const SAMPLES = {
  "surian-798": { titleEn: "Surian 798 · Kelana Jaya serviced apartment", titleZh: "Surian 798 · Kelana Jaya 服务式公寓", priceEn: "RM 1,800/mo", priceZh: "RM 1,800/月", area: "Kelana Jaya", descEn: "1 bed 1 bath · 40㎡ · furnished, near LRT.", descZh: "1 房 1 卫 · 40㎡ · 有家具，近 LRT。" },
  "setia-798": { titleEn: "Setia 798 · Ara Damansara serviced suite", titleZh: "Setia 798 · Ara Damansara 服务式公寓", priceEn: "RM 1,650/mo", priceZh: "RM 1,650/月", area: "Ara Damansara", descEn: "1 bed 1 bath · 40㎡ · furnished, near LRT.", descZh: "1 房 1 卫 · 40㎡ · 有家具，近 LRT。" },
  "pj-condo": { titleEn: "PJ condo, freehold, 3 rooms, near MRT", titleZh: "PJ 公寓，永久地契，3 房，近 MRT", priceEn: "RM 620,000", priceZh: "RM 620,000", area: "SS2", descEn: "3 bed 2 bath · 1,100 sq ft · freehold, near MRT.", descZh: "3 房 2 卫 · 1,100 平方尺 · 永久地契，近 MRT。" },
  "myvi-2019": { titleEn: "Perodua Myvi 2019 1.5 AV, low mileage", titleZh: "Perodua Myvi 2019 1.5 AV，低里程", priceEn: "RM 42,800", priceZh: "RM 42,800", area: "Petaling Jaya", descEn: "2019 · 1.5L · direct owner · Petaling Jaya.", descZh: "2019 · 1.5L · 车主直售 · Petaling Jaya。" },
  "retail-ss2": { titleEn: "Retail assistant, full-time, SS2 mall", titleZh: "商场店员，全职，SS2", priceEn: "RM 2,200/mo", priceZh: "RM 2,200/月", area: "SS2", descEn: "Full-time retail assistant. EPF and SOCSO.", descZh: "全职店员。含 EPF 和 SOCSO。" },
  "deep-clean": { titleEn: "Home deep cleaning, 3 hours", titleZh: "家居深度清洁，3 小时", priceEn: "From RM 120", priceZh: "RM 120 起", area: "Petaling Jaya", descEn: "3-hour deep clean. Supplies included.", descZh: "3 小时深度清洁。含清洁用品。" },
  "movers": { titleEn: "House & office moving, lorry + 2 movers", titleZh: "住家和办公室搬家，货车 + 2 人", priceEn: "From RM 250", priceZh: "RM 250 起", area: "Klang Valley", descEn: "Lorry and two movers around the Klang Valley.", descZh: "巴生谷搬家，货车加两名工人。" },
  "studio-lrt": { titleEn: "Studio room, fully furnished, near LRT Kelana Jaya", titleZh: "单间，全套家具，近 LRT Kelana Jaya", priceEn: "RM 950/mo", priceZh: "RM 950/月", area: "Kelana Jaya", descEn: "Furnished studio near LRT Kelana Jaya.", descZh: "近 LRT Kelana Jaya 的带家具单间。" },
  "laptop": { titleEn: "Laptop, 14-inch, 16GB RAM, with box", titleZh: "笔记本，14 寸，16GB，含包装", priceEn: "RM 1,450", priceZh: "RM 1,450", area: "Subang Jaya", descEn: "14-inch laptop, 16GB RAM, with box.", descZh: "14 寸笔记本，16GB 内存，含包装。" },
};

const CHIPS = {
  "aircond service": DEFAULT_WORDS.en,
  "home cleaning": "home cleaning, weekly, Petaling Jaya, supplies included",
  moving: "house moving with lorry, Petaling Jaya to Shah Alam",
  "空调维修": DEFAULT_WORDS.zh,
  "家庭清洁": "家庭清洁，每周一次，Petaling Jaya，自带用品",
  "搬家": "搬家，有货车，Petaling Jaya 到 Shah Alam",
};

const CATS = {
  jobs: "jobs", "找工作": "jobs", "招聘": "jobs",
  rent: "rent", "租房": "rent",
  property: "property", "二手房": "property",
  cars: "cars", "二手车": "cars",
  "local services": "services", "本地服务": "services",
  apartments: "rent", "公寓": "rent",
  cleaning: "services", "清洁": "services",
  moving: "services", "搬家": "services",
  repairs: "services", "维修": "services",
  shops: "services", "商铺": "services",
  "nearby jobs": "jobs", "附近工作": "jobs",
  "second-hand": "secondhand", "二手": "secondhand",
  "part-time": "jobs", "兼职": "jobs",
  "buy a home": "property", "买房": "property",
  more: "more", "更多": "more",
  "nearby jobs near ss2": "jobs",
};

function norm(s) {
  return (s || "").replace(/\s+/g, " ").trim().toLowerCase();
}

function ownText(el) {
  if (!el || el.nodeType !== 1) return "";
  let s = "";
  for (const n of el.childNodes) if (n.nodeType === 3) s += n.textContent;
  return s.replace(/\s+/g, " ").trim();
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function replaceText(root, from, to) {
  if (!from || from === to) return;
  const walker = root.ownerDocument.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  for (const n of nodes) {
    if (n.nodeValue && n.nodeValue.includes(from)) n.nodeValue = n.nodeValue.split(from).join(to);
  }
}

function listingFrom(el) {
  let node = el;
  for (let i = 0; i < 8 && node; i++) {
    const text = node.textContent || "";
    if (text.length > 750) return null;
    const mine = state.listings.filter((l) => (l.titleEn && text.includes(l.titleEn)) || (l.titleZh && text.includes(l.titleZh)));
    if (mine.length === 1 && text.length > 30) return mine[0].id;
    const ids = [...new Set(MATCHERS.filter(([re]) => re.test(text)).map((x) => x[1]))];
    if (ids.length === 1 && text.length > 24) return ids[0];
    node = node.parentElement;
  }
  return null;
}

function insidePriceCard(el) {
  let node = el;
  for (let i = 0; i < 6 && node; i++) {
    const text = node.textContent || "";
    if (text.length > 700) return false;
    if (text.length > 40 && /RM\s*\d/.test(text)) return true;
    node = node.parentElement;
  }
  return false;
}

function viewOf(id, lang) {
  const mine = state.listings.find((l) => l.id === id);
  if (mine) return mine;
  if (id === "coolserve") {
    const edit = state.edits.coolserve;
    if (!edit) return null;
    return {
      titleEn: edit.titleEn || ANCHOR.titleLongEn,
      titleZh: edit.titleZh || ANCHOR.titleLongZh,
      priceEn: edit.priceEn || "From RM 80",
      priceZh: edit.priceZh || "RM 80 起",
      area: edit.area || ANCHOR.area,
      descEn: edit.descEn || ANCHOR.descEn,
      descZh: edit.descZh || ANCHOR.descZh,
    };
  }
  return SAMPLES[id] || null;
}

function applyView(doc, view, lang) {
  if (!view) return;
  const title = lang === "zh" ? view.titleZh : view.titleEn;
  const price = lang === "zh" ? view.priceZh : view.priceEn;
  const desc = lang === "zh" ? view.descZh : view.descEn;
  replaceText(doc.body, ANCHOR.titleLongEn, title);
  replaceText(doc.body, ANCHOR.titleLongZh, title);
  replaceText(doc.body, ANCHOR.titleEn, title);
  replaceText(doc.body, ANCHOR.titleZh, title);
  replaceText(doc.body, "From RM 80", price);
  replaceText(doc.body, "RM 80 起", price);
  if (desc) {
    replaceText(doc.body, ANCHOR.descEn, desc);
    replaceText(doc.body, ANCHOR.descZh, desc);
  }
  if (view.area) replaceText(doc.body, ANCHOR.area, view.area);
}

function applyDraft(doc, draft, lang) {
  if (!draft || draft.matchesDesign) return;
  const title = lang === "zh" ? draft.titleZh : draft.titleEn;
  const cat = lang === "zh" ? draft.catZh : draft.catEn;
  const price = lang === "zh" ? draft.priceZh : draft.priceEn;
  const desc = lang === "zh" ? draft.descZh : draft.descEn;
  replaceText(doc.body, ANCHOR.catEn, cat);
  replaceText(doc.body, ANCHOR.catZh, cat);
  replaceText(doc.body, ANCHOR.titleEn, title);
  replaceText(doc.body, ANCHOR.titleZh, title);
  replaceText(doc.body, ANCHOR.titleLongEn, title);
  replaceText(doc.body, "From RM 80", price);
  replaceText(doc.body, "RM 80 起", price);
  replaceText(doc.body, ANCHOR.descEn, desc);
  replaceText(doc.body, ANCHOR.descZh, desc);
  replaceText(doc.body, ANCHOR.area, draft.area);
}

function fixIconLabels(doc) {
  for (const span of doc.querySelectorAll("span")) {
    const style = span.getAttribute("style") || "";
    if (!style.includes("white-space:nowrap") || !style.includes("font-size:13.5px")) continue;
    if ((span.textContent || "").trim().length > 18) continue;
    const col = span.parentElement;
    const svg = col?.querySelector("svg");
    if (!svg || svg.getAttribute("width") !== "52") continue;
    span.style.fontSize = "12px";
    span.style.maxWidth = "100%";
    span.style.overflow = "hidden";
    span.style.textOverflow = "ellipsis";
    span.style.display = "block";
    span.style.textAlign = "center";
    col.style.minWidth = "0";
    col.style.flex = "1 1 0";
    col.style.overflow = "hidden";
  }
}

function homeGrid(doc) {
  const title = [...doc.querySelectorAll("div")].find((d) => (d.textContent || "").trim().startsWith("Surian 798") && d.textContent.length < 80);
  let n = title;
  while (n) {
    const s = n.getAttribute?.("style") || "";
    if (s.includes("display:grid") || s.includes("display: grid")) return n;
    n = n.parentElement;
  }
  return null;
}

function cardHtml(listing, lang) {
  const title = lang === "zh" ? listing.titleZh : listing.titleEn;
  const price = lang === "zh" ? listing.priceZh : listing.priceEn;
  const badge = lang === "zh" ? listing.badgeZh || "本地服务" : listing.badgeEn || "Local Services";
  return `<div data-m58-id="${listing.id}" style="background:#fff;border-radius:8px;overflow:hidden;align-self:start;cursor:pointer">
    <div style="position:relative;height:100px;background:#FDECEB;display:flex;align-items:flex-end;padding:8px">
      <span style="position:absolute;left:6px;bottom:6px;background:rgba(0,0,0,.55);color:#fff;font-size:10.5px;padding:1px 5px;border-radius:3px">${escapeHtml(badge)}</span>
      <span style="background:#E02E24;color:#fff;font-size:10px;font-weight:800;border-radius:3px;padding:1px 5px">${lang === "zh" ? "我的" : "Yours"}</span>
    </div>
    <div style="padding:6px 9px 8px">
      <div style="font-size:15px;font-weight:700;line-height:1.3;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden">${escapeHtml(title)}</div>
      <div style="font-size:11.5px;color:#8A8A8A;margin-top:4px">${escapeHtml(listing.area || "Petaling Jaya")}</div>
      <div style="margin-top:5px;color:#C1271E;font-weight:800;font-size:17px">${escapeHtml(price)}</div>
    </div>
  </div>`;
}

function paintListings(doc, lang) {
  const grid = homeGrid(doc);
  if (grid && state.listings.length) {
    const html = state.listings.map((l) => cardHtml(l, lang)).join("");
    grid.insertAdjacentHTML("afterbegin", html);
  }
  const h = [...doc.querySelectorAll("h2")].find((el) => /my listings|我的信息/i.test(el.textContent.trim()));
  if (h && state.listings.length) {
    const box = doc.createElement("div");
    box.innerHTML = state.listings.map((l) => `<div data-m58-id="${l.id}" style="padding:10px 16px;border-top:1px solid #F3F3F3;cursor:pointer"><b>${escapeHtml(lang === "zh" ? l.titleZh : l.titleEn)}</b><div style="color:#C1271E;font-weight:800;margin-top:2px">${escapeHtml(lang === "zh" ? l.priceZh : l.priceEn)}</div></div>`).join("");
    h.parentElement.insertAdjacentElement("afterend", box);
  }
}

function filterHome(doc, slug) {
  const want = {
    jobs: /job|找工作|招聘/i,
    rent: /rent|租/i,
    property: /property|二手房/i,
    cars: /car|车/i,
    secondhand: /second|二手/i,
  }[slug];
  if (!want) return;
  const grid = homeGrid(doc);
  if (!grid) return;
  let shown = 0;
  for (const card of [...grid.children]) {
    const badge = card.querySelector("span");
    const text = (badge?.textContent || card.textContent || "");
    const ok = want.test(text);
    card.style.display = ok ? "" : "none";
    if (ok) shown += 1;
  }
  if (!shown) for (const card of [...grid.children]) card.style.display = "";
}

function installQuery(doc, api) {
  const spans = [...doc.querySelectorAll("span")].filter((s) => {
    const style = s.getAttribute("style") || "";
    const text = s.textContent.trim();
    return text.length > 6 && text.length < 90 && (/#9A9A9A/i.test(style) || text === "aircond service" || text === "空调维修");
  });
  const span = spans[0];
  if (!span || span.querySelector("input")) return;
  const onResults = api.route === "search" || api.route === "category";
  const q = api.query.get("q") || "";
  const input = doc.createElement("input");
  input.className = "m58";
  input.setAttribute("data-m58", "q");
  input.setAttribute("aria-label", api.lang === "zh" ? "搜索" : "Search");
  if (onResults) {
    input.value = q || span.textContent.trim();
  } else {
    input.placeholder = span.textContent.trim();
    input.value = "";
  }
  span.replaceWith(input);
  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      const value = input.value.trim();
      api.go(value ? "/search?q=" + encodeURIComponent(value) : "/search");
    }
  });
  if (q && !/aircond|空调|冷气|chemical|化学/i.test(q)) {
    const note = doc.createElement("div");
    note.style.cssText = "margin:8px 12px;padding:8px 10px;border-radius:8px;background:#FFF6DC;color:#6a4b00;font-size:12.5px;line-height:1.4";
    note.textContent = api.lang === "zh"
      ? `测试搜索“${q}”。下面仍是设计稿里的空调示例，方便对照页面。`
      : `Test search “${q}”. The rows below are the aircond sample from the design, so the page stays readable.`;
    const host = doc.querySelector("h1") || doc.querySelector(".phone") || doc.body;
    host.insertAdjacentElement(host.tagName === "H1" ? "afterend" : "afterbegin", note);
  }
}

function installWords(doc, api) {
  const needle = api.lang === "zh" ? "空调维修和化学清洗" : "aircond service and chemical wash";
  const el = [...doc.querySelectorAll("div")].find((d) => (d.textContent || "").includes(needle) && d.textContent.length < 180);
  if (!el) return;
  el.setAttribute("contenteditable", "true");
  el.dataset.m58 = "words";
  el.style.outline = "none";
  if (state.words && state.words !== el.textContent.trim()) el.textContent = state.words;
  el.addEventListener("input", () => { state.words = el.innerText.trim(); });
  const mic = el.parentElement?.querySelector("div");
  const circles = [...(el.parentElement?.children || [])].filter((n) => /border-radius:20px/.test(n.getAttribute("style") || ""));
  if (circles[0]) circles[0].dataset.m58 = "mic";
}

function installLogin(doc, api) {
  const phone = [...doc.querySelectorAll("span")].find((s) => /12-345 6789/.test(s.textContent) && s.textContent.length < 20);
  if (phone) {
    const input = doc.createElement("input");
    input.className = "m58";
    input.dataset.m58 = "phone";
    input.value = "12-345 6789";
    input.setAttribute("inputmode", "tel");
    input.setAttribute("aria-label", "Phone");
    phone.replaceWith(input);
  }
  const loginBtn = [...doc.querySelectorAll("span,div,a,button")].find((el) => /^(log in|登录)$/i.test(ownText(el)));
  if (!loginBtn || doc.querySelector("[data-m58='demo-login']")) return;
  const demo = doc.createElement("div");
  demo.dataset.m58 = "demo-login";
  demo.textContent = api.lang === "zh" ? "测试：一键登录（Aiman）" : "Demo: log in as Aiman";
  demo.style.cssText = "height:44px;border-radius:22px;border:1.5px solid #F1A9A4;color:#C1271E;font-weight:800;display:flex;align-items:center;justify-content:center;margin-top:10px;cursor:pointer;font-size:14.5px;background:#fff";
  loginBtn.insertAdjacentElement("beforebegin", demo);
}

function installCompose(doc) {
  const box = [...doc.querySelectorAll("div")].find((d) => /write a message|写一条|输入消息/i.test(d.textContent) && d.textContent.length < 40);
  if (!box) return;
  const input = doc.createElement("input");
  input.className = "m58";
  input.dataset.m58 = "compose";
  input.placeholder = box.textContent.trim();
  input.style.padding = "0 14px";
  box.replaceWith(input);
  input.parentElement && (input.parentElement.style.background = "#F3F3F3");
}

function paintCredits(doc) {
  const c = state.credits;
  const next = Math.max(0, c - 1);
  const walker = doc.createTreeWalker(doc.body, NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  for (const n of nodes) {
    n.nodeValue = n.nodeValue
      .replace(/3 left → 2 left/g, `${c} left → ${next} left`)
      .replace(/\b3 left\b/g, `${c} left`)
      .replace(/剩 3 次/g, `剩 ${c} 次`);
  }
}

function filePhoto(api, doc) {
  const input = doc.createElement("input");
  input.type = "file";
  input.accept = "image/*";
  input.style.display = "none";
  doc.body.appendChild(input);
  input.onchange = () => {
    const file = input.files && input.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const canvas = doc.createElement("canvas");
        const scale = Math.min(1, 480 / Math.max(img.width, img.height));
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
        state.photo = canvas.toDataURL("image/jpeg", 0.72);
        save();
        api.toast(api.lang === "zh" ? "照片已加上（只存在这台浏览器）" : "Photo added (kept in this browser only)");
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  };
  input.click();
}

function showPhoto(doc) {
  if (!state.photo) return;
  const svg = doc.querySelector(".phone svg, body svg");
  if (!svg) return;
  const box = svg.closest("div");
  if (!box) return;
  const img = doc.createElement("img");
  img.src = state.photo;
  img.alt = "";
  img.style.cssText = "width:100%;height:100%;object-fit:cover;display:block";
  if (svg.parentElement === box) svg.replaceWith(img);
}

function publish(api) {
  const d = { ...(state.draft || draftFrom(state.words || DEFAULT_WORDS[api.lang], api.lang)) };
  const edits = state.fieldEdits || {};
  const titleEdit = edits.Title || edits["标题"];
  const listing = {
    id: "mine-" + Date.now().toString(36),
    titleEn: titleEdit || d.titleEn,
    titleZh: titleEdit || d.titleZh,
    priceEn: edits.Price || edits["价格"] || d.priceEn,
    priceZh: edits.Price || edits["价格"] || d.priceZh,
    area: edits.Area || edits["服务区域"] || edits["区域"] || d.area,
    descEn: edits.Description || edits["详情描述"] || edits["描述"] || d.descEn,
    descZh: edits.Description || edits["详情描述"] || edits["描述"] || d.descZh,
    badgeEn: d.badgeEn || "Local Services",
    badgeZh: d.badgeZh || "本地服务",
    cat: d.id,
    at: Date.now(),
  };
  state.listings.unshift(listing);
  state.draft = d;
  ensureDemoUser();
  save();
  api.toast(api.lang === "zh" ? "已发布（测试）。没有发到网上。" : "Posted (test). Nothing was published online.");
  api.go("/l/" + listing.id);
}

function createDraft(api, doc) {
  const box = doc.querySelector("[data-m58='words']");
  const words = (box?.innerText || state.words || "").replace(/\s+/g, " ").trim();
  state.words = words;
  state.draft = draftFrom(words, api.lang);
  state.fieldEdits = {};
  save();
  api.go("/post/draft");
}

function doLogin(api, doc, demo) {
  let phone = DEFAULT_PHONE;
  const input = doc.querySelector("[data-m58='phone']");
  if (!demo && input && input.value.trim()) phone = input.value.trim();
  const digits = phone.replace(/\D/g, "");
  const name = demo || digits.endsWith("123456789") || digits.endsWith("3456789") ? DEFAULT_NAME : "Guest";
  state.user = { name, phone, business: !!state.user?.business, demo: true };
  save();
  api.toast(api.lang === "zh" ? "已登录（测试，没有短信）" : "Logged in (test, no SMS was sent)");
  api.go("/me");
}

function doCheckout(api) {
  if (state.credits <= 0) {
    api.toast(api.lang === "zh" ? "试用额度已用完。不会扣款。" : "No trial credits left. Nothing is charged.");
    return;
  }
  state.credits -= 1;
  state.boosts.unshift({ at: Date.now(), kind: "featured", rm: 0 });
  save();
  api.toast(api.lang === "zh" ? `已用 1 次试用额度。现在需支付 RM 0。剩余 ${state.credits} 次。` : `Used 1 trial credit. To pay now: RM 0. ${state.credits} left.`);
  api.go("/business/dashboard");
}

function doBook(api) {
  state.bookings.unshift({ at: Date.now(), service: "Chemical wash", total: "RM 300", paid: false });
  ensureDemoUser();
  save();
  const zh = api.lang === "zh";
  api.sheet({
    title: zh ? "预约已提交（测试）" : "Booking requested (test)",
    body: zh ? "没有收款。DuitNow 和 FPX 只是界面上的示例。可在“我的小程序”里看到这条预约。" : "No payment was taken. DuitNow and FPX are labels on the screen only. The request is listed under My mini apps.",
    actions: [
      { label: zh ? "查看" : "View", primary: true, go: "/mini/mine" },
      { label: zh ? "关闭" : "Close" },
    ],
  });
}

function sendMessage(api, doc) {
  const input = doc.querySelector("[data-m58='compose']");
  const text = (input?.value || "").trim() || (api.lang === "zh" ? "你好，这是一条测试消息。" : "Hello, this is a test message.");
  state.messages.push({ text, at: Date.now() });
  save();
  if (input) {
    const bubble = doc.createElement("div");
    bubble.style.cssText = "display:flex;justify-content:flex-end;margin:8px 12px";
    bubble.innerHTML = `<div style="max-width:78%;background:#E02E24;color:#fff;border-radius:14px 14px 4px 14px;padding:9px 13px;font-size:13.5px;line-height:1.5">${escapeHtml(text)}</div>`;
    const holder = input.closest("div");
    holder?.parentElement?.insertBefore(bubble, holder);
    input.value = "";
  }
  api.toast(api.lang === "zh" ? "只保存在这台浏览器，没有发送给任何人。" : "Saved in this browser only. Nothing was sent.");
}

function demoContact(api, kind) {
  const zh = api.lang === "zh";
  const title = kind === "call" ? (zh ? "电话（测试）" : "Call (test)") : kind === "whatsapp" ? "WhatsApp (test)" : (zh ? "聊天（测试）" : "Chat (test)");
  api.sheet({
    title,
    body: zh ? "这是测试。不会拨打电话，也不会给任何人发消息。示例号码 012-345 6789。" : "This is a test. No call is placed and no message is sent to anyone. Sample number 012-345 6789.",
    actions: [
      { label: zh ? "打开消息" : "Open messages", go: "/messages" },
      { label: zh ? "关闭" : "Close", primary: true },
    ],
  });
}

function terms(api) {
  const zh = api.lang === "zh";
  api.sheet({
    title: zh ? "发布条款（测试）" : "Listing terms (test)",
    body: zh ? "示例条款：信息需真实；不要发布违法内容；这是测试站，发布只保存在你的浏览器里。" : "Sample terms: listings should be truthful, nothing unlawful, and on this test site a post stays in your browser only.",
    actions: [{ label: zh ? "知道了" : "OK", primary: true }],
  });
}

function appOnly(api) {
  const zh = api.lang === "zh";
  api.sheet({
    title: zh ? "测试版" : "Test build",
    body: zh ? "还没有应用商店的安装包。这个网站就是可以点的测试原型。" : "There is no app-store build. This website is the clickable test prototype.",
    actions: [{ label: zh ? "知道了" : "OK", primary: true }],
  });
}

function setPrice(api, amount) {
  const d = state.draft || draftFrom(state.words || DEFAULT_WORDS[api.lang], api.lang);
  d.price = amount;
  d.priceEn = `From RM ${amount.toLocaleString("en-MY")}`;
  d.priceZh = `RM ${amount.toLocaleString("en-MY")} 起`;
  d.matchesDesign = false;
  state.draft = d;
  save();
  api.toast(api.lang === "zh" ? `价格改为 ${d.priceZh}` : `Price set to ${d.priceEn}`);
  api.go(api.route === "post" ? "/post" : "/post/draft");
}

function rememberField(label, value) {
  const key = /title|标题/i.test(label) ? "Title"
    : /price|价格/i.test(label) ? "Price"
    : /area|区域/i.test(label) ? "Area"
    : /desc|描述|详情/i.test(label) ? "Description"
    : label;
  state.fieldEdits[key] = value;
  save();
}

function editByPencil(svg, api) {
  let row = svg.parentElement;
  for (let i = 0; i < 6 && row; i++) {
    const value = [...row.querySelectorAll("div")].find((d) => !d.contains(svg) && d.textContent.trim().length > 1 && d.textContent.length < 240 && (d.getAttribute("style") || "").includes("font-size:14"));
    if (value) {
      value.contentEditable = "true";
      value.focus();
      value.style.outline = "1px solid #F1A9A4";
      value.addEventListener("blur", () => {
        value.style.outline = "";
        const label = ownText(row.querySelector("span")) || "field";
        rememberField(label, value.textContent.trim());
        api.toast(api.lang === "zh" ? "已改好，发布时会用这个内容" : "Saved on this draft");
      }, { once: true });
      return true;
    }
    row = row.parentElement;
  }
  return false;
}

export function wire(doc, api) {
  doc.body.dataset.route = api.route;
  const id = (api.path.match(/^\/l\/([^/]+)/) || [])[1];
  if (api.route === "detail" && id) applyView(doc, viewOf(decodeURIComponent(id), api.lang), api.lang);
  if (api.route === "draft" || api.route === "post" || api.route === "tweak" || api.route === "form" || api.route === "edit") {
    applyDraft(doc, state.draft, api.lang);
  }
  paintListings(doc, api.lang);
  if (api.route === "home" && api.variant === "desktop") fixIconLabels(doc);
  if (api.spec?.filter) filterHome(doc, api.spec.filter);
  installQuery(doc, api);
  if (api.route === "post" || api.route === "draft") installWords(doc, api);
  if (api.route === "login" || api.route === "business") installLogin(doc, api);
  if (api.route === "messages") installCompose(doc);
  if (api.route === "checkout" || api.route === "dashboard" || api.route === "boosts") paintCredits(doc);
  if (state.photo && (api.route === "draft" || api.route === "post")) showPhoto(doc);

  const zh = api.lang === "zh";

  const act = (label, el) => {
    if ((api.route === "post" || api.route === "draft") && CHIPS[label]) {
      state.words = CHIPS[label];
      const box = doc.querySelector("[data-m58='words']");
      if (box) box.textContent = CHIPS[label];
      save();
      api.toast(zh ? "已填入示例" : "Filled in a sample");
      return true;
    }
    if (CATS[label] && insidePriceCard(el)) return false;
    if (CATS[label] === "more") {
      api.sheet({
        title: zh ? "更多分类" : "More categories",
        body: zh ? "测试里，更多分类先打开本地服务页。找工作、租房、二手房、二手车可以从首页图标进入。" : "In this test, More opens Local Services. Jobs, Rent, Property and Cars are on the home icons.",
        actions: [{ label: zh ? "本地服务" : "Local Services", primary: true, go: "/category/services" }, { label: zh ? "关闭" : "Close" }],
      });
      return true;
    }
    if (CATS[label]) {
      api.go("/category/" + CATS[label]);
      return true;
    }
    const map = {
      "recommended": () => api.go("/"),
      "推荐": () => api.go("/"),
      "near you": () => filterFeed(doc, "all"),
      "附近": () => filterFeed(doc, "all"),
      "services": () => api.route === "home" ? filterFeed(doc, "services") : api.go("/category/services"),
      "服务": () => api.route === "home" ? filterFeed(doc, "services") : api.go("/category/services"),
      "search": () => {
        const value = doc.querySelector("[data-m58='q']")?.value?.trim();
        api.go(value ? "/search?q=" + encodeURIComponent(value) : "/search");
      },
      "搜索": () => map.search(),
      "mini apps": () => api.go("/mini"),
      "小程序": () => api.go("/mini"),
      "mini app": () => api.go("/mini/coolserve"),
      "book & chat": () => api.go("/mini"),
      "预约 · 聊天": () => api.go("/mini"),
      "book today": () => api.go("/search?q=aircond%20service"),
      "今日可约": () => api.go("/search?q=aircond"),
      "nearby jobs": () => api.go("/category/jobs"),
      "附近工作": () => api.go("/category/jobs"),
      "verified homes": () => api.go("/category/rent"),
      "已核验房源": () => api.go("/category/rent"),
      "same-day fixes": () => api.go("/search?q=aircond"),
      "当天维修": () => api.go("/search?q=aircond"),
      "open": () => api.go("/mini/coolserve"),
      "打开": () => api.go("/mini/coolserve"),
      "book": () => api.go("/mini/book"),
      "预约": () => api.go("/mini/book"),
      "chat": () => demoContact(api, "chat"),
      "call": () => demoContact(api, "call"),
      "whatsapp": () => demoContact(api, "whatsapp"),
      "聊天": () => demoContact(api, "chat"),
      "电话": () => demoContact(api, "call"),
      "save": () => toggleSave(api, id || "coolserve"),
      "收藏": () => toggleSave(api, id || "coolserve"),
      "log in": () => api.route === "login" ? doLogin(api, doc, false) : api.go("/login"),
      "登录": () => api.route === "login" ? doLogin(api, doc, false) : api.go("/login"),
      "log out": () => { state.user = null; save(); api.toast(zh ? "已退出" : "Logged out"); api.go("/me"); },
      "退出": () => map["log out"](),
      "demo: log in as aiman": () => doLogin(api, doc, true),
      "测试：一键登录（aiman）": () => doLogin(api, doc, true),
      "list your business": () => api.go("/business"),
      "for business": () => api.go("/business"),
      "商家入驻": () => api.go("/business"),
      "list my business for free": () => api.go("/business"),
      "免费入驻": () => api.go("/business"),
      "business dashboard": () => api.go("/business/dashboard"),
      "商家后台": () => api.go("/business/dashboard"),
      "continue": () => { ensureDemoUser(); state.user.business = true; save(); api.go("/business/steps"); },
      "继续": () => map["continue"](),
      "save and continue": () => api.toast(zh ? "已保存（测试）" : "Saved (test)"),
      "保存并继续": () => api.toast(zh ? "已保存（测试）" : "Saved (test)"),
      "skip for now": () => api.toast(zh ? "可以稍后认证（测试）" : "You can verify later (test)"),
      "暂时跳过": () => api.toast(zh ? "可以稍后认证（测试）" : "You can verify later (test)"),
      "submit for verification": () => api.toast(zh ? "已提交审核（测试）。没有上传文件。" : "Submitted for review (test). No file was uploaded."),
      "提交认证": () => map["submit for verification"](),
      "publish first listing": () => { state.draft = draftFrom(DEFAULT_WORDS[api.lang], api.lang); publish(api); },
      "发布第一条信息": () => map["publish first listing"](),
      "create my listing with ai": () => createDraft(api, doc),
      "用 ai 生成我的信息": () => createDraft(api, doc),
      "looks good, post": () => publish(api),
      "没问题，发布": () => publish(api),
      "post for free": () => publish(api),
      "免费发布": () => publish(api),
      "tweak": () => api.go("/post/tweak"),
      "改一改": () => api.go("/post/tweak"),
      "use the full form": () => api.go("/post/form"),
      "使用完整表单": () => api.go("/post/form"),
      "edit details (full form)": () => api.go(api.route === "edit" ? "/post/edit/form" : "/post/form"),
      "编辑详情（完整表单）": () => api.go(api.route === "edit" ? "/post/edit/form" : "/post/form"),
      "image bank": () => api.go("/post/bank"),
      "图库": () => api.go("/post/bank"),
      "take a photo": () => filePhoto(api, doc),
      "拍照": () => filePhoto(api, doc),
      "add & draft": () => createDraft(api, doc),
      "添加并生成": () => createDraft(api, doc),
      "save draft": () => { state.draft = state.draft || draftFrom(state.words || DEFAULT_WORDS[api.lang], api.lang); save(); api.toast(zh ? "草稿保存在这台浏览器" : "Draft saved in this browser"); },
      "保存草稿": () => map["save draft"](),
      "preview": () => api.go("/post/draft"),
      "预览": () => api.go("/post/draft"),
      "rewrite with ai": () => { const d = state.draft || draftFrom(state.words, api.lang); d.matchesDesign = false; state.draft = d; save(); api.toast(zh ? "已按模板重写描述（本地规则）" : "Description refreshed from the local template"); api.go("/post/draft"); },
      "让 ai 重写": () => map["rewrite with ai"](),
      "listing terms": () => terms(api),
      "发布条款": () => terms(api),
      "《发布条款》": () => terms(api),
      "change": () => api.sheet({
        title: zh ? "联系人（测试）" : "Contact (test)",
        body: zh ? "改个名字。只存在这台浏览器。" : "Change the name shown on the draft. Stored in this browser only.",
        input: { value: state.user?.name || DEFAULT_NAME, placeholder: "Name" },
        actions: [{ label: zh ? "保存" : "Save", primary: true, run: (value) => { ensureDemoUser(); state.user.name = value || DEFAULT_NAME; save(); api.toast(zh ? "已更新联系人" : "Contact updated"); } }, { label: zh ? "取消" : "Cancel" }],
      }),
      "更改": () => map.change(),
      "rm 80": () => setPrice(api, 80),
      "rm 90": () => setPrice(api, 90),
      "set my own": () => api.sheet({
        title: zh ? "自己定价" : "Set my own price",
        body: zh ? "输入数字，单位令吉。不会收款。" : "Enter a number in ringgit. Nothing is charged.",
        input: { value: "80", placeholder: "80" },
        actions: [{ label: zh ? "使用" : "Use", primary: true, run: (value) => setPrice(api, Number(String(value).replace(/[^\d]/g, "")) || 80) }, { label: zh ? "取消" : "Cancel" }],
      }),
      "自己定价": () => map["set my own"](),
      "done": () => api.go("/post/draft"),
      "完成": () => api.go("/post/draft"),
      "shorter": () => applyTweak(api, "shorter"),
      "更短": () => applyTweak(api, "shorter"),
      "add price": () => applyTweak(api, "add price"),
      "加上价格": () => applyTweak(api, "add price"),
      "friendlier": () => applyTweak(api, "friendlier"),
      "更亲切": () => applyTweak(api, "friendlier"),
      "use these changes": () => applySampleEdit(api),
      "采用这些改动": () => applySampleEdit(api),
      "keep as before": () => api.toast(zh ? "保持原样" : "Kept as before"),
      "保持原样": () => api.toast(zh ? "保持原样" : "Kept as before"),
      "save changes": () => { applySampleEdit(api, true); },
      "保存修改": () => map["save changes"](),
      "confirm booking": () => doBook(api),
      "确认预约": () => doBook(api),
      "confirm · use 1 trial credit": () => doCheckout(api),
      "use 1 trial credit": () => doCheckout(api),
      "使用 1 次试用额度": () => doCheckout(api),
      "try a boost with a trial credit": () => api.go("/business/checkout"),
      "use a trial credit": () => api.go("/business/checkout"),
      "用试用额度试试推广": () => api.go("/business/checkout"),
      "boost": () => api.go("/business/checkout"),
      "推广": () => api.go("/business/boosts"),
      "edit": () => api.go("/post/edit"),
      "编辑": () => api.go("/post/edit"),
      "view": () => api.go("/l/coolserve"),
      "查看": () => api.go("/l/coolserve"),
      "send": () => sendMessage(api, doc),
      "发送": () => sendMessage(api, doc),
      "get the app": () => appOnly(api),
      "下载 app": () => appOnly(api),
      "open in app": () => appOnly(api),
      "在 app 中打开": () => appOnly(api),
      "open in the app": () => appOnly(api),
      "help": () => api.go("/help"),
      "帮助": () => api.go("/help"),
      "help & safety": () => api.go("/help"),
      "help centre": () => api.go("/help"),
      "帮助中心": () => api.go("/help"),
      "help chat": () => demoContact(api, "chat"),
      "report a problem": () => api.sheet({ title: zh ? "报告问题（测试）" : "Report a problem (test)", body: zh ? "没有送出。这是测试站。" : "Nothing was sent. This is a test site.", actions: [{ label: zh ? "关闭" : "Close", primary: true }] }),
      "my listings": () => api.go("/me"),
      "我的信息": () => api.go("/me"),
      "post a listing": () => api.go("/post"),
      "发布信息": () => api.go("/post"),
      "messages": () => api.go("/messages"),
      "消息": () => api.go("/messages"),
      "boosts": () => api.go("/business/boosts"),
      "business signup": () => api.go("/business"),
      "clear test data": () => { resetData(); api.toast(zh ? "测试数据已清除" : "Test data cleared"); api.go("/me"); },
      "清除测试数据": () => map["clear test data"](),
      "open the website layout": () => { state.layout = "web"; save(); api.go("/"); },
      "打开网站版式": () => map["open the website layout"](),
      "open the app layout": () => { state.layout = "app"; save(); api.go("/"); },
      "打开 app 版式": () => map["open the app layout"](),
      "use automatic layout": () => { state.layout = "auto"; save(); api.go("/"); },
      "按屏幕自动选择": () => map["use automatic layout"](),
      "malaysia 58": () => api.go("/"),
      "see aircond service in petaling jaya": () => api.go("/search?q=aircond%20service"),
      "back to home": () => api.go("/"),
      "回到首页": () => api.go("/"),
      "en": () => setLang(api, "en"),
      "中文": () => setLang(api, "zh"),
    };
    if (map[label]) { map[label](); return true; }
    if (label.startsWith("is it still") || label.startsWith("can you come") || label.startsWith("还在") || label.startsWith("今天能")) {
      const input = doc.querySelector("[data-m58='compose']");
      if (input) input.value = el.textContent.trim();
      return true;
    }
    if (/petaling jaya|subang|kelana jaya/.test(label) && label.length > 18 && api.route === "home") {
      api.go("/search?q=" + encodeURIComponent(el.textContent.trim()));
      return true;
    }
    return false;
  };

  doc.addEventListener("click", (e) => {
    const idNode = e.target.closest?.("[data-m58-id]");
    if (idNode) { api.go("/l/" + idNode.dataset.m58Id); return; }
    if (e.target.closest?.("[data-m58='demo-login']")) { doLogin(api, doc, true); return; }
    if (e.target.closest?.("[data-m58='mic']")) { listen(api, doc); return; }
    if (e.target.closest?.("[data-m58='community-post']")) {
      api.toast(zh ? "示例帖子，不能回复到真人。" : "Sample post. It does not reach a real person.");
      return;
    }
    if (e.target.closest?.("[contenteditable='true']")) return;

    const bar = e.target.closest?.(".tabbar");
    if (bar) {
      const items = [...bar.children].filter((n) => n.nodeType === 1);
      if (items.length >= 5) {
        const item = e.target.closest(".tabbar > div");
        const idx = items.indexOf(item);
        const dest = ["/", "/community", "/post", "/messages", "/me"];
        if (idx >= 0 && idx < dest.length) { api.go(dest[idx]); return; }
      }
    }

    let el = e.target;
    for (let i = 0; i < 7 && el && el !== doc.body; i++) {
      const own = norm(ownText(el));
      const full = norm(el.textContent || "");
      const label = (own && own.length < 80 && own) || (full.length > 0 && full.length <= 60 ? full : "");
      if (label && act(label, el)) return;
      el = el.parentElement;
    }

    const svg = e.target.closest?.("svg");
    if (svg) {
      const d = svg.querySelector("path")?.getAttribute("d") || "";
      if (d.startsWith("M15 5l-7 7")) {
        if (history.length > 1) history.back();
        else api.go("/");
        return;
      }
      if (d.includes("M4 20l4.2") && editByPencil(svg, api)) return;
    }
    if (norm(ownText(e.target)) === "×" || e.target.textContent?.trim() === "×") {
      const tile = e.target.closest("div");
      if (tile) tile.style.display = "none";
      return;
    }
    const found = listingFrom(e.target);
    if (found === "coolserve" && /coolserve/i.test(e.target.closest("div")?.textContent || "") && /open|打开|book online/.test(norm(e.target.closest("div")?.textContent || "")) && (e.target.closest("div")?.textContent || "").length < 420) {
      api.go("/mini/coolserve");
      return;
    }
    if (found) api.go("/l/" + found);
  });
}

function setLang(api, lang) {
  if (state.lang === lang) return;
  state.lang = lang;
  save();
  const bare = api.path + (api.query?.toString() ? "?" + api.query.toString() : "");
  api.go(bare);
}

function toggleSave(api, id) {
  const i = state.saved.indexOf(id);
  if (i >= 0) state.saved.splice(i, 1);
  else state.saved.push(id);
  save();
  api.toast(api.lang === "zh" ? (i >= 0 ? "已取消收藏" : "已收藏（只在这台浏览器）") : (i >= 0 ? "Removed" : "Saved in this browser"));
}

function filterFeed(doc, which) {
  const grid = homeGrid(doc);
  if (!grid) return;
  for (const card of [...grid.children]) {
    const text = card.textContent || "";
    const service = /service|clean|moving|aircond|服务|清洁|搬家|空调/i.test(text);
    card.style.display = which === "services" && !service ? "none" : "";
  }
}

function applyTweak(api, idea) {
  const d = state.draft || draftFrom(state.words || DEFAULT_WORDS[api.lang], api.lang);
  d.titleEn = tweakTitle(d.titleEn, idea, "en");
  d.titleZh = tweakTitle(d.titleZh, idea, "zh");
  d.matchesDesign = false;
  state.draft = d;
  save();
  api.toast(api.lang === "zh" ? "标题已按示例改了一下" : "Title updated from that idea");
  api.go("/post/draft");
}

function applySampleEdit(api, andLeave) {
  const base = state.draft || draftFrom("price is now RM 80, and add Shah Alam to my area", "en");
  const parsed = parseEdit(state.words || "price is now RM 80, and add Shah Alam to my area", base);
  state.edits.coolserve = parsed.next;
  state.draft = { ...base, ...parsed.next, matchesDesign: false };
  save();
  api.toast(api.lang === "zh" ? "已采用这些改动（测试）" : "Changes applied (test)");
  if (andLeave) api.go("/l/coolserve");
}

function listen(api, doc) {
  const fill = (text) => {
    state.words = text;
    save();
    const box = doc.querySelector("[data-m58='words']");
    if (box) box.textContent = text;
    api.toast(api.lang === "zh" ? "已填入（测试语音）" : "Filled in (test voice)");
  };
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) {
    fill(api.lang === "zh" ? "家庭清洁，Petaling Jaya，周末可以" : "home cleaning in Petaling Jaya, weekend slots");
    return;
  }
  try {
    const rec = new SR();
    rec.lang = api.lang === "zh" ? "zh-CN" : "en-US";
    rec.onresult = (e) => fill(e.results[0][0].transcript);
    rec.onerror = () => fill(api.lang === "zh" ? DEFAULT_WORDS.zh : "home cleaning in Petaling Jaya");
    rec.start();
    api.toast(api.lang === "zh" ? "请说…" : "Listening…");
  } catch {
    fill(DEFAULT_WORDS[api.lang] || DEFAULT_WORDS.en);
  }
}
