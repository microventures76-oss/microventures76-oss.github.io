import { state, save, ensureDemoUser, resetData, DEFAULT_NAME, DEFAULT_PHONE } from "./state.js";
import { draftFrom, DEFAULT_WORDS, parseEdit, tweakTitle } from "./ai.js";
import { listingById, shapeDetail } from "./catalog.js";
import { applyHero, loadPhotos, mountSvg, photoSvg } from "./photos.js";
import { isSearchControl, mountResults, applyPriceRange } from "./results.js";
import { applyUpgrades, upgradeChat } from "./upgrades.js";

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

const DETAIL_DESC = [
  "Certified technicians for wall-mounted and cassette units. Same-day slots in Petaling Jaya and Subang. Please mention you found us here when you call.",
  "持证技师，服务挂壁式和天花嵌入式空调。Petaling Jaya 和 Subang 可当天上门。来电时请说明是在这里看到我们的。",
  "持证技师，服务挂式和天花嵌入式空调。Petaling Jaya 和 Subang 可当天上门。来电时请说明是在这里看到我们的。",
];

const MATCHERS = [
  [/surian 798/i, "surian-798"],
  [/setia 798/i, "setia-798"],
  [/myvi/i, "myvi-2019"],
  [/laptop|笔记本/i, "laptop"],
  [/studio room|单间/i, "studio-lrt"],
  [/deep clean|深度清洁|home cleaning|家庭清洁/i, "deep-clean"],
  [/part-time|兼职店员|零售店员，兼职/i, "part-time"],
  [/retail assistant|店员/i, "retail-ss2"],
  [/lorry \+ 2|lorry \+2|货车|house moving|搬家带货车/i, "movers"],
  [/freehold|永久地契|永久产权/i, "pj-condo"],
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
    // The part-time card also says "retail assistant" / "店员", which is the full-time job.
    if (ids.length === 2 && ids.includes("part-time") && ids.includes("retail-ss2") && /part-time|兼职店员|零售店员，兼职/i.test(text)) {
      ids.splice(0, ids.length, "part-time");
    }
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

function viewOf(id) {
  const mine = state.listings.find((l) => l.id === id);
  if (mine) {
    return {
      ...mine,
      id,
      whoEn: state.user?.name || "You",
      whoZh: state.user?.name || "你",
      sectionEn: "Your listing",
      sectionZh: "你的信息",
      lines: [{ en: mine.descEn || mine.titleEn, zh: mine.descZh || mine.titleZh, noteEn: mine.area || "Petaling Jaya", noteZh: mine.area || "Petaling Jaya", priceEn: mine.priceEn, priceZh: mine.priceZh }],
      stats: [
        { en: "Yours", zh: "我的", labelEn: "This browser", labelZh: "本机" },
        { en: mine.area || "PJ", zh: mine.area || "PJ", labelEn: "Area", labelZh: "区域" },
      ],
    };
  }
  if (id === "coolserve" && state.edits.coolserve) {
    return { id: "coolserve", ...state.edits.coolserve, titleEn: state.edits.coolserve.titleEn || ANCHOR.titleLongEn, titleZh: state.edits.coolserve.titleZh || ANCHOR.titleLongZh, priceEn: state.edits.coolserve.priceEn || "From RM 80", priceZh: state.edits.coolserve.priceZh || "RM 80 起", area: state.edits.coolserve.area || ANCHOR.area, descEn: state.edits.coolserve.descEn || ANCHOR.descEn, descZh: state.edits.coolserve.descZh || ANCHOR.descZh };
  }
  return listingById(id);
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
    for (const from of DETAIL_DESC) replaceText(doc.body, from, desc);
  }
  if (view.area) replaceText(doc.body, ANCHOR.area, view.area);
}

function applyDraft(doc, draft, lang) {
  if (!draft || draft.matchesDesign) return;
  const title = lang === "zh" ? draft.titleZh : draft.titleEn;
  // Round 34: "Use these changes" / Save changes on Edit listing saved a draft with no category, so the Category
  // showed blank when the edit page was opened again. Fall back to the listing's own category.
  const cat = (lang === "zh" ? draft.catZh : draft.catEn) || (lang === "zh" ? ANCHOR.catZh : ANCHOR.catEn);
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
  // Round 34: the Edit listing design already shows "Petaling Jaya, Subang Jaya, Shah Alam". Replacing the
  // "Petaling Jaya, Subang Jaya" prefix inside it made "..., Shah Alam, Shah Alam" after Use these changes / Save changes.
  // Replace the whole drawn area with the saved area instead, once.
  if (draft.area) replaceDraftArea(doc, draft.area);
}

function replaceDraftArea(doc, area) {
  const drawn = ANCHOR.area + ", Shah Alam";
  // The saved area already names Shah Alam, or it is the plain base area: the drawn area becomes the saved area.
  const drawnTo = area;
  const walker = doc.createTreeWalker(doc.body, NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  for (const n of nodes) {
    const v = n.nodeValue || "";
    if (!v.includes(ANCHOR.area)) continue;
    let out = "";
    let i = 0;
    while (i < v.length) {
      if (v.startsWith(drawn, i)) { out += drawnTo; i += drawn.length; }
      else if (v.startsWith(ANCHOR.area, i)) { out += area; i += ANCHOR.area.length; }
      else { out += v[i]; i += 1; }
    }
    n.nodeValue = out;
  }
}

function fixIconLabels(doc) {
  for (const span of doc.querySelectorAll("span")) {
    const style = span.getAttribute("style") || "";
    if (!style.includes("white-space:nowrap") && !style.includes("white-space: nowrap")) continue;
    if ((span.textContent || "").trim().length > 18) continue;
    const col = span.parentElement;
    const svg = col?.querySelector("svg");
    if (!svg || (svg.getAttribute("width") !== "52" && svg.getAttribute("width") !== "36")) continue;
    span.style.fontSize = "11px";
    span.style.maxWidth = "100%";
    span.style.whiteSpace = "normal";
    span.style.overflow = "visible";
    span.style.lineHeight = "1.15";
    span.style.padding = "0 2px";
    span.style.boxSizing = "border-box";
    span.style.display = "block";
    span.style.textAlign = "center";
    col.style.minWidth = "0";
    col.style.flex = "1 1 0";
    col.style.overflow = "hidden";
  }
}

function homeGrid(doc) {
  // Desktop cards often start with a badge ("Rent" / "Service"), so match by includes + short own title node.
  const title = [...doc.querySelectorAll("div")].find((d) => {
    const t = (d.textContent || "").replace(/\s+/g, " ").trim();
    if (!/Surian 798|Setia 798|Aircond service|CoolServe|空调/.test(t)) return false;
    if (t.length > 120) return false;
    if (d.children.length > 3) return false;
    return true;
  });
  let n = title;
  while (n) {
    const s = n.getAttribute?.("style") || "";
    if ((s.includes("display:grid") || s.includes("display: grid")) && n.children.length >= 4) return n;
    n = n.parentElement;
  }
  // Fallback: the Recommended feed grid near the Surian/Setia/Aircond cards.
  const grids = [...doc.querySelectorAll("div")].filter((el) => {
    const s = el.getAttribute("style") || "";
    if (!(s.includes("display:grid") || s.includes("display: grid"))) return false;
    if (el.children.length < 4 || el.children.length > 12) return false;
    const sample = (el.textContent || "").slice(0, 400);
    return /Surian 798|Setia 798|Aircond service|空调/.test(sample);
  });
  return grids.sort((a, b) => a.children.length - b.children.length)[0] || null;
}

function cardHtml(listing, lang) {
  const title = lang === "zh" ? listing.titleZh : listing.titleEn;
  const price = lang === "zh" ? listing.priceZh : listing.priceEn;
  const badge = lang === "zh" ? listing.badgeZh || "本地服务" : listing.badgeEn || "Local Services";
  return `<div data-m58-id="${listing.id}" style="background:#fff;border-radius:8px;overflow:hidden;align-self:start;cursor:pointer">
    <div data-m58-photo="coolserve" style="position:relative;height:100px;background:#FDECEB;display:flex;align-items:flex-end;padding:8px;overflow:hidden">
      <span style="position:absolute;left:6px;bottom:6px;z-index:1;background:rgba(0,0,0,.55);color:#fff;font-size:10.5px;padding:1px 5px;border-radius:3px">${escapeHtml(badge)}</span>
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
    grid.querySelectorAll("[data-m58-photo]").forEach((el) => mountSvg(el, el.getAttribute("data-m58-photo")));
    loadPhotos().then(() => {
      grid.querySelectorAll("[data-m58-photo]").forEach((el) => mountSvg(el, el.getAttribute("data-m58-photo")));
    });
  }
  const h = [...doc.querySelectorAll("h2")].find((el) => /my listings|我的信息/i.test(el.textContent.trim()));
  if (h && state.listings.length) {
    const box = doc.createElement("div");
    box.innerHTML = state.listings.map((l) => `<div data-m58-id="${l.id}" style="padding:10px 16px;border-top:1px solid #F3F3F3;cursor:pointer"><b>${escapeHtml(lang === "zh" ? l.titleZh : l.titleEn)}</b><div style="color:#C1271E;font-weight:800;margin-top:2px">${escapeHtml(lang === "zh" ? l.priceZh : l.priceEn)}</div></div>`).join("");
    h.parentElement.insertAdjacentElement("afterend", box);
  }
}

// Phone category pages reuse the app home. The feed label above the filtered cards
// should name the category instead of staying on Recommended / 推荐.
function labelCategoryFeed(doc, slug, lang) {
  const names = {
    jobs: ["Jobs", "找工作"],
    rent: ["Rent", "租房"],
    property: ["Property", "二手房"],
    cars: ["Cars", "二手车"],
    secondhand: ["Second-hand", "二手"],
    "second-hand": ["Second-hand", "二手"],
  }[slug];
  if (!names) return;
  const label = lang === "zh" ? names[1] : names[0];
  const heads = [...doc.querySelectorAll("span")].filter((el) => /^(Recommended|推荐)$/.test(ownText(el)));
  for (const head of heads) {
    const row = head.parentElement;
    if (!row || row.children.length < 4 || row.children.length > 6) continue;
    const siblings = [...row.children].map((c) => ownText(c) || (c.textContent || "").trim());
    if (!siblings.some((t) => /^(Near you|附近|Apartments|公寓|Services|服务)$/.test(t))) continue;
    const text = [...head.childNodes].find((n) => n.nodeType === 3 && /^(Recommended|推荐)$/.test(n.textContent.trim()));
    if (text) text.textContent = label;
    head.setAttribute("data-m58-category-feed", slug);
    break;
  }
}

// The phone jobs category reuses the app home grid, which has no card for the
// part-time job even though the jobs catalog has two listings. Add that listing
// with the same card markup as the retail job card already on the grid.
function addMissingJobCard(doc, lang) {
  const grid = homeGrid(doc);
  if (!grid || grid.querySelector('[data-m58-added="part-time"]')) return;
  const job = listingById("part-time");
  if (!job) return;
  const source = [...grid.children].find((card) => /Retail assistant|零售店员|商场店员/.test(card.textContent || ""));
  if (!source) return;
  const card = source.cloneNode(true);
  card.setAttribute("data-m58-added", "part-time");
  card.setAttribute("data-m58-id", "part-time");
  card.style.cursor = "pointer";
  card.style.display = "";
  const zh = lang === "zh";
  const lines = [...card.querySelectorAll("div")].filter((d) => d.children.length === 0 || (d.children.length === 1 && d.firstElementChild?.tagName === "SPAN"));
  const title = lines.find((d) => /Retail assistant|零售店员|商场店员/.test(d.textContent || ""));
  const meta = lines.find((d) => /Full-time ·|全职 ·/.test(d.textContent || ""));
  const chip = [...card.querySelectorAll("span")].find((sp) => /EPF/.test(sp.textContent || ""));
  const price = lines.find((d) => /^RM\s*2,200/.test((d.textContent || "").trim()));
  if (title) title.textContent = zh ? job.titleZh : job.titleEn;
  if (meta) meta.textContent = zh ? job.metaZh : job.metaEn;
  if (chip) chip.textContent = zh ? "晚上和周末" : "Evenings and weekends";
  if (price) {
    price.textContent = "";
    price.append("RM 12");
    const unit = doc.createElement("span");
    unit.style.cssText = "font-size:11px;font-weight:600";
    unit.textContent = zh ? "/小时" : "/hour";
    price.appendChild(unit);
  }
  source.after(card);
}

function filterHome(doc, slug) {
  const want = {
    jobs: /job|找工作|招聘/i,
    rent: /rent|租/i,
    property: /property|二手房/i,
    cars: /car|车/i,
    secondhand: /^(second-hand|secondhand|二手)$/i,
    "second-hand": /^(second-hand|secondhand|二手)$/i,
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
  if (!shown) {
    const note = doc.createElement("div");
    note.style.cssText = "grid-column:1/-1;padding:18px 12px;color:#666;font-size:13.5px";
    note.textContent = doc.documentElement.lang === "zh" ? "这个分类的示例不多。试试本地服务或搜索。" : "Few samples in this category. Try Local Services or search.";
    grid.appendChild(note);
  }
}

function refineSearch(label, api, doc) {
  const tabs = { all: "", "全部": "", services: "services", "服务": "services", "mini apps": "mini", "小程序": "mini", rent: "rent", "租房": "rent", jobs: "jobs", "招聘": "jobs", "找工作": "jobs", "second-hand": "second-hand", "二手": "second-hand" };
  if (Object.prototype.hasOwnProperty.call(tabs, label)) {
    window.__M58.refine({ tab: tabs[label] });
    return;
  }
  const areas = {
    "all pj": "", "全 pj": "", ss2: "SS2", "kelana jaya": "Kelana Jaya", "ara damansara": "Ara Damansara",
    "damansara utama": "Damansara Utama", "bandar sunway": "Bandar Sunway", "section 14": "Section 14", "kota damansara": "Kota Damansara",
  };
  if (Object.prototype.hasOwnProperty.call(areas, label)) {
    const current = new URLSearchParams(location.search).get("area") || "";
    window.__M58.refine({ area: current === areas[label] ? "" : areas[label] });
    return;
  }
  const toggles = {
    verified: "verified", "已认证": "verified", "verified only": "verified", "仅看已认证": "verified",
    "ssm registered": "ssm", "ssm 注册": "ssm", "top rated": "top", "好评优先": "top",
    "same-day": "same", "当天上门": "same", "has mini app": "mini", "有小程序": "mini",
    "speaks 中文": "zh", "可中文沟通": "zh",
  };
  if (toggles[label]) {
    const current = (new URLSearchParams(location.search).get("f") || "").split(",").filter(Boolean);
    const token = toggles[label];
    const next = current.includes(token) ? current.filter((item) => item !== token) : [...current, token];
    window.__M58.refine({ f: next.join(",") });
    return;
  }
    if (label === "reset" || label === "重置") window.__M58.refine({ f: "", sort: "", area: "", pmin: "", pmax: "" });
  else if (label === "apply" || label === "确定" || label === "应用") applyPriceRange(doc);
  else if (label === "price" || label === "价格") {
    const zh = (api && api.lang) === "zh";
    api.sheet({
      title: zh ? "价格" : "Price",
      body: zh ? "按价格排序结果。" : "Sort results by price.",
      actions: [
        { label: zh ? "从低到高" : "Low to high", primary: (new URLSearchParams(location.search).get("sort") || "") === "price", run: () => window.__M58.refine({ sort: "price" }) },
        { label: zh ? "清除" : "Clear", run: () => window.__M58.refine({ sort: "" }) }
      ]
    });
  } else if (label === "sort" || label === "排序" || /^(sort\s*[:：]|排序\s*[:：])/.test(label) || /^(nearest first|距离最近|price: low to high|价格从低到高)$/.test(label)) {  // Round 15: desktop shows Sort: Recommended
    const zh = (api && api.lang) === "zh";
    api.sheet({
      title: zh ? "排序" : "Sort",
      body: zh ? "选择排序方式。" : "Choose how results are ordered.",
      actions: [
        { label: zh ? "距离最近" : "Nearest first", primary: (new URLSearchParams(location.search).get("sort") || "") === "near", run: () => window.__M58.refine({ sort: "near" }) },
        { label: zh ? "价格从低到高" : "Price: low to high", primary: (new URLSearchParams(location.search).get("sort") || "") === "price", run: () => window.__M58.refine({ sort: "price" }) },
        { label: zh ? "默认" : "Default", primary: !(new URLSearchParams(location.search).get("sort") || ""), run: () => window.__M58.refine({ sort: "" }) }
      ]
    });
  }
  else if (label === "area" || label === "区域") {
    const zh = (api && api.lang) === "zh";
    const pick = (area) => () => window.__M58.refine({ area });
    api.sheet({
      title: zh ? "选择区域" : "Choose area",
      body: zh ? "Petaling Jaya 附近的示例区域。选后会刷新结果。" : "Sample areas near Petaling Jaya. Results refresh after you choose.",
      actions: [
        detectAction(api, "area"),
        { label: zh ? "全 PJ" : "All PJ", primary: !(new URLSearchParams(location.search).get("area") || ""), run: pick("") },
        { label: "SS2", primary: (new URLSearchParams(location.search).get("area") || "") === "SS2", run: pick("SS2") },
        { label: "Kelana Jaya", primary: (new URLSearchParams(location.search).get("area") || "") === "Kelana Jaya", run: pick("Kelana Jaya") },
        { label: "Ara Damansara", primary: (new URLSearchParams(location.search).get("area") || "") === "Ara Damansara", run: pick("Ara Damansara") },
        // Round 33: the desktop area filter also lists these four existing areas.
        { label: "Damansara Utama", primary: (new URLSearchParams(location.search).get("area") || "") === "Damansara Utama", run: pick("Damansara Utama") },
        { label: "Bandar Sunway", primary: (new URLSearchParams(location.search).get("area") || "") === "Bandar Sunway", run: pick("Bandar Sunway") },
        { label: "Section 14", primary: (new URLSearchParams(location.search).get("area") || "") === "Section 14", run: pick("Section 14") },
        { label: "Kota Damansara", primary: (new URLSearchParams(location.search).get("area") || "") === "Kota Damansara", run: pick("Kota Damansara") }
      ]
    });
    } else if (label === "type" || label === "类型") {
    const zh = (api && api.lang) === "zh";
    const currentTab = (new URLSearchParams(location.search).get("tab") || "").toLowerCase();
    const markTab = (tab, en, zhl) => {
      const on = tab ? currentTab === tab : (!currentTab || currentTab === "all");
      return (on ? "✓ " : "") + (zh ? zhl : en);
    };
    api.sheet({
      title: zh ? "类型" : "Type",
      body: zh ? "按类型筛选结果。" : "Show results of one type.",
      actions: [
        { label: markTab("", "All types", "全部类型"), primary: !currentTab || currentTab === "all", run: () => window.__M58.refine({ tab: "" }) },
        { label: markTab("services", "Services", "服务"), primary: currentTab === "services", run: () => window.__M58.refine({ tab: "services" }) },
        { label: markTab("rent", "Rent", "租房"), primary: currentTab === "rent", run: () => window.__M58.refine({ tab: "rent" }) },
        { label: markTab("jobs", "Jobs", "招聘"), primary: currentTab === "jobs", run: () => window.__M58.refine({ tab: "jobs" }) },
        { label: markTab("second-hand", "Second-hand", "二手"), primary: currentTab === "second-hand", run: () => window.__M58.refine({ tab: "second-hand" }) },
        { label: markTab("mini apps", "Mini apps", "小程序"), primary: currentTab === "mini apps" || currentTab === "mini", run: () => window.__M58.refine({ tab: "mini apps" }) }
      ]
    });
  } else if (label === "filter" || label === "筛选") {
    const zh = (api && api.lang) === "zh";
    const current = (new URLSearchParams(location.search).get("f") || "").split(",").filter(Boolean);
    const toggle = (token) => () => {
      const cur = (new URLSearchParams(location.search).get("f") || "").split(",").filter(Boolean);
      const next = cur.includes(token) ? cur.filter((item) => item !== token) : cur.concat([token]);
      window.__M58.refine({ f: next.join(",") });
    };
    const mark = (token, en, zhl) => (current.includes(token) ? "✓ " : "") + (zh ? zhl : en);
    api.sheet({
      title: zh ? "筛选" : "Filter",
      body: zh ? "选择后会刷新结果。可多选。" : "Results refresh after you choose. Multi-select OK.",
      actions: [
        { label: mark("verified", "Verified", "已认证"), primary: current.includes("verified"), run: toggle("verified") },
        { label: mark("top", "Top rated", "好评优先"), primary: current.includes("top"), run: toggle("top") },
        { label: mark("same", "Same-day", "当天上门"), primary: current.includes("same"), run: toggle("same") },
        { label: mark("mini", "Has mini app", "有小程序"), primary: current.includes("mini"), run: toggle("mini") },
        { label: mark("ssm", "SSM registered", "SSM 注册"), primary: current.includes("ssm"), run: toggle("ssm") },
        { label: zh ? "清除筛选" : "Clear filters", run: () => window.__M58.refine({ f: "" }) }
      ]
    });
  }

}

function installQuery(doc, api) {
  const spans = [...doc.querySelectorAll("span")].filter((s) => {
    const style = s.getAttribute("style") || "";
    const text = s.textContent.trim();
    if (/^(Search help articles|搜索帮助文章|搜索帮助|Search messages|搜索消息)$/.test(text)) return false;
    if (api.route === "help" || api.route === "messages") {
      return text === "空调维修" || text === "aircond service";
    }
    return text === "空调维修" || text === "aircond service" || text === "租房免中介费" || (text.length > 6 && text.length < 90 && /#9A9A9A/i.test(style));
  });
  // Round 64: on the Chinese business signup page the 主营分类 dropdown value "空调维修", and on the Chinese desktop
  // dashboard the listing category "空调维修" under each listing, were turned into search inputs. Clicking them focused
  // the input instead of acting like the dropdown / category label, and Enter left for /search. Skip those.
  const span = spans.find((s) => {
    const dd = s.closest("div[style*='height:44px']");
    if (api.route === "business" && dd && /border:1pxsolid#DCDCDC/i.test((dd.getAttribute("style") || "").replace(/\s/g, ""))) return false;
    if (api.route === "dashboard" && /white-space:nowrap/.test((s.getAttribute("style") || "").replace(/\s/g, "")) && s.nextElementSibling && s.nextElementSibling.classList.contains("price")) return false;
    return true;
  });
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
  input.addEventListener("click", (e) => e.stopPropagation());
  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      const value = input.value.trim();
      api.go(value ? "/search?q=" + encodeURIComponent(value) : "/search");
    }
  });
}

function installWords(doc, api) {
  const needle = api.lang === "zh" ? "空调维修和化学清洗" : "aircond service and chemical wash";
  const matches = [...doc.querySelectorAll("div")].filter((d) => (d.textContent || "").includes(needle) && d.textContent.length < 180);
  const el = matches.sort((a, b) => (a.textContent || "").length - (b.textContent || "").length)[0];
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
  const loginBtn = [...doc.querySelectorAll("span,div,a,button")].find((el) => /^(log in|登录)$/i.test(ownText(el)) && el.classList.contains("btn"));
  if (!loginBtn || doc.querySelector("[data-m58='demo-login']")) return;
  const demo = doc.createElement("div");
  demo.dataset.m58 = "demo-login";
  demo.textContent = api.lang === "zh" ? "测试：一键登录（Aiman）" : "Demo: log in as Aiman";
  demo.style.cssText = "height:44px;border-radius:22px;border:1.5px solid #F1A9A4;color:#C1271E;font-weight:800;display:flex;align-items:center;justify-content:center;margin-top:10px;cursor:pointer;font-size:14.5px;background:#fff";
  loginBtn.insertAdjacentElement("beforebegin", demo);
}

function installCompose(doc) {
  const box = [...doc.querySelectorAll("div")].find((d) => {
    const own = [...d.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join("").trim();
    return /write a message|写一条|输入消息/i.test(own) && own.length < 40;
  });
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
  const walker = doc.createTreeWalker(doc.body, 4);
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
        showPhoto(doc);
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  };
  input.click();
}

function showPhoto(doc) {
  if (!state.photo) return;
  // Round 13: on the post flow, put the chosen photo in the tagged-photos row instead of replacing the first icon on the page.
  const heads = [...doc.querySelectorAll("span, div")].filter((e) => /^(AI tagged your photos|AI 已为照片添加标签)$/.test((e.textContent || "").trim()));
  if (heads.length) {
    const head = heads[heads.length - 1];
    const row = head.parentElement && head.parentElement.nextElementSibling;
    const tile = row && row.firstElementChild;
    if (row && tile) {
      let slot = row.querySelector("[data-m58-upload]");
      if (!slot) {
        slot = doc.createElement("div");
        slot.setAttribute("data-m58-upload", "1");
        slot.style.cssText = "width:" + (tile.style.width || "136px") + ";flex:none";
        const box = doc.createElement("div");
        box.style.cssText = "position:relative;width:100%;height:" + ((tile.firstElementChild && tile.firstElementChild.style.height) || "108px") + ";border-radius:10px;overflow:hidden;border:1px solid #ECECEC";
        slot.appendChild(box);
        const cam = [...row.children].find((c) => /Camera \/ Upload|拍照 \/ 上传/.test(c.textContent || ""));
        row.insertBefore(slot, cam || null);
      }
      const box = slot.firstElementChild;
      box.innerHTML = "";
      const pic = doc.createElement("img");
      pic.src = state.photo;
      pic.alt = "";
      pic.style.cssText = "width:100%;height:100%;object-fit:cover;display:block";
      box.appendChild(pic);
      // Round 14: the counter stayed at 3/9 after the added photo. Count the added photo.
      const counter = [...(head.parentElement ? head.parentElement.querySelectorAll("span") : [])].find((el) => /^\d+\/9/.test((el.textContent || "").trim()));
      if (counter) counter.textContent = (counter.textContent || "").replace(/^\s*\d+/, "4");
      // Round 14: on phone width the bottom toast covered the new photo. Bring the photo into the middle of the screen.
      slot.scrollIntoView({ block: "center", inline: "nearest" });
    }
    return;
  }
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

function ownListingFromDraft(api) {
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
  return listing;
}

// Round 15: repeated "Preview in results" reuses one test listing instead of saving a new one each time.
function previewListingFromDraft(api) {
  const existing = state.previewId ? state.listings.find((l) => l.id === state.previewId) : null;
  if (!existing) {
    const listing = ownListingFromDraft(api);
    state.previewId = listing.id;
    save();
    return listing;
  }
  const d = { ...(state.draft || draftFrom(state.words || DEFAULT_WORDS[api.lang], api.lang)) };
  const edits = state.fieldEdits || {};
  const titleEdit = edits.Title || edits["标题"];
  Object.assign(existing, {
    titleEn: titleEdit || d.titleEn,
    titleZh: titleEdit || d.titleZh,
    priceEn: edits.Price || edits["价格"] || d.priceEn,
    priceZh: edits.Price || edits["价格"] || d.priceZh,
    area: edits.Area || edits["服务区域"] || edits["区域"] || d.area,
    descEn: edits.Description || edits["详情描述"] || edits["描述"] || d.descEn,
    descZh: edits.Description || edits["详情描述"] || edits["描述"] || d.descZh,
  });
  save();
  return existing;
}

function publish(api) {
  const listing = ownListingFromDraft(api);
  const d = { ...(state.draft || draftFrom(state.words || DEFAULT_WORDS[api.lang], api.lang)) };
  const edits = state.fieldEdits || {};
  const titleEdit = edits.Title || edits["标题"];
  api.toast(api.lang === "zh" ? "已发布（测试）。信息已保存在这台设备上。" : "Posted (test). Your listing is saved on this device.");
  // Round 15: on phone width the bottom toast covered the draft text on the posted listing. Put this toast at the top.
  const postedToast = document.getElementById("toast");
  if (postedToast && window.innerWidth < 820) {
    postedToast.style.top = "104px";
    postedToast.style.bottom = "auto";
    setTimeout(() => { postedToast.style.top = ""; postedToast.style.bottom = ""; }, 2700);
  }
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
  if (phone.replace(/\D/g, "") === "123456789") phone = DEFAULT_PHONE;
  const digits = phone.replace(/\D/g, "");
  const name = demo || digits.endsWith("123456789") || digits.endsWith("3456789") ? DEFAULT_NAME : "Guest";
  state.user = { name, phone, business: !!state.user?.business, demo: true };
  save();
  api.toast(api.lang === "zh" ? "已登录（没有发送短信）" : "Logged in (no SMS was sent)");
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

// Round 33: read the booking choices currently shown (selected styles from Round 32).
const BOOKING_PKG = {
  "General servicing": ["General servicing", "空调普通清洗"], "空调普通清洗": ["General servicing", "空调普通清洗"],
  "Chemical wash": ["Chemical wash", "化学深度清洗"], "化学深度清洗": ["Chemical wash", "化学深度清洗"],
  "Gas refill": ["Gas refill", "加雪种（制冷剂）"], "加雪种（制冷剂）": ["Gas refill", "加雪种（制冷剂）"],
};
function bookingDoc() {
  const frames = [document.getElementById("screen")];
  for (const f of frames) {
    try { const d = f && f.contentDocument; if (d && d.querySelector(".tabbar") && /Confirm booking|确认预约/.test(d.body.textContent || "")) return d; } catch { /* ignore */ }
  }
  return null;
}
function readBookingChoice(api) {
  const zh = api.lang === "zh";
  const doc = bookingDoc();
  const out = { service: "Chemical wash", serviceZh: "化学深度清洗", qty: 2, total: "RM 300", when: "Sat 12 Dec · 10:00–12:00", whenZh: "12月12日 周六 · 10:00–12:00" };
  if (!doc) return out;
  const st = (n) => ((n && n.getAttribute && n.getAttribute("style")) || "").replace(/\s/g, "");
  const txt = (n) => ((n && n.textContent) || "").replace(/\s+/g, " ").trim();
  const stepper = [...doc.querySelectorAll("div")].find((d) => /border-radius:14px/.test(d.getAttribute("style") || "") && d.children.length === 3 && /^[−+]$/.test(txt(d.children[0])));
  const card = stepper && stepper.parentElement;
  if (card) {
    const nameEl = card.querySelector("div[style*='font-weight:700']");
    const names = BOOKING_PKG[txt(nameEl)];
    if (names) { out.service = names[0]; out.serviceZh = names[1]; }
    out.qty = Math.max(1, Number(txt(stepper.children[1])) || 1);
    const priceEl = [...card.children].find((c) => /^RM\s*\d+/.test(txt(c)));
    const unit = priceEl ? Number((txt(priceEl).match(/\d+/) || [0])[0]) : 0;
    if (unit) out.total = "RM " + unit * out.qty;
  }
  const bar = doc.querySelector(".tabbar");
  const barTotal = bar && [...bar.querySelectorAll("div")].find((n) => !n.children.length && /^RM\s*\d+$/.test(txt(n)));
  if (barTotal) out.total = txt(barTotal);
  const note = [...doc.querySelectorAll("div")].find((d) => !d.children.length && /(Grey slots are full|灰色时段已约满)/.test(d.textContent || ""));
  if (note) {
    const parts = txt(note).split(" · ");
    if (parts.length >= 2) {
      const day = parts[0];
      const slot = parts[1];
      const zhDay = day.match(/^12月(\d+)日\s*(\S+)$/);
      const enDay = day.match(/^(\S+)\s+(\d+)\s+Dec$/);
      const num = zhDay ? zhDay[1] : enDay ? enDay[2] : "";
      if (num) {
        const wd = new Date(2026, 11, Number(num)).getDay();
        const en = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][wd];
        const z = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"][wd];
        out.when = en + " " + num + " Dec · " + slot;
        out.whenZh = "12月" + num + "日 " + z + " · " + slot;
      }
    }
  }
  return out;
}

// Round 33: My mini apps shows the latest stored test booking in the CoolServe booking card.
// Round 33: My mini apps "Clear" / "清空" did nothing. It clears the Recently used and Earlier tiles on this page.
function paintMineRecent(doc, api) {
  if (api.route !== "mine" || !state.mineRecentCleared) return;
  const head = [...doc.querySelectorAll("span")].find((s) => /^(Recently used|最近使用)$/.test((s.textContent || "").trim()));
  if (!head) return;
  const box = head.parentElement && head.parentElement.parentElement;
  const grid = head.parentElement && head.parentElement.nextElementSibling;
  if (grid) grid.style.display = "none";
  const earlier = box && box.nextElementSibling;
  if (earlier && /^(Earlier|更早使用)/.test((earlier.textContent || "").trim())) {
    earlier.style.display = "none";
    if (earlier.nextElementSibling) earlier.nextElementSibling.style.display = "none";
  }
  const zh = api.lang === "zh";
  if (box && !box.querySelector("[data-m58-recent-empty]")) {
    const note = doc.createElement("div");
    note.dataset.m58RecentEmpty = "1";
    note.setAttribute("style", "padding:4px 16px 2px;font-size:13px;color:#999");
    note.textContent = zh ? "没有最近使用的小程序" : "No recently used mini apps";
    box.appendChild(note);
  }
}

function paintMineBookings(doc, api) {
  if (api.route !== "mine") return;
  const b = (state.bookings || [])[0];
  if (!b || !b.service) return;
  const zh = api.lang === "zh";
  const line = [...doc.querySelectorAll("div")].find((d) => !d.children.length && /^(Chemical wash × 2 units · RM 300|化学深度清洗 × 2 台 · RM 300)$/.test((d.textContent || "").trim()));
  if (!line) return;
  const qty = b.qty || 2;
  const name = zh ? (b.serviceZh || b.service) : b.service;
  line.textContent = zh ? `${name} × ${qty} 台 · ${b.total}` : `${name} × ${qty} ${qty === 1 ? "unit" : "units"} · ${b.total}`;
  const card = line.parentElement && line.parentElement.parentElement && line.parentElement.parentElement.parentElement;
  const when = card && [...card.querySelectorAll("span")].find((s) => /^(Sat 12 Dec · 10:00–12:00|12月12日 周六 10:00–12:00)$/.test((s.textContent || "").trim()));
  if (when && b.when) when.textContent = zh ? (b.whenZh || b.when) : b.when;
}

function doBook(api) {
  // Round 33: record what was chosen on the booking page instead of the sample Chemical wash RM 300.
  state.bookings.unshift(Object.assign({ at: Date.now(), paid: false }, readBookingChoice(api)));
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

const THREADS = {
  coolserve: {
    nameEn: "CoolServe Aircond", nameZh: "CoolServe 空调服务",
    subEn: "Usually replies in about 10 min", subZh: "通常约 10 分钟内回复",
    listingEn: "Aircond service & chemical wash - same-day slots, PJ & Subang",
    listingZh: "空调清洗 · 当天可约 · PJ / Subang",
    priceEn: "From RM 80", priceZh: "从 RM 80 起",
    seedEn: [
      { me: true, text: "Hi, do you have a slot this Saturday for a chemical wash of 2 units?", t: "10:12" },
      { me: false, text: "Hello! Yes, Saturday 10:00 AM is available. You can send a booking request and we will confirm.", t: "10:15" },
      { me: true, text: "Thank you, the address is in SS2. Please call when you arrive.", t: "10:26" }
    ],
    seedZh: [
      { me: true, text: "你好，周六有空帮我化学清洗两台空调吗？", t: "10:12" },
      { me: false, text: "有的，周六上午 10:00 可以。你可以发预约，我们确认。", t: "10:15" },
      { me: true, text: "谢谢，地址在 SS2。到了请打电话。", t: "10:26" }
    ]
  },
  nurul: {
    nameEn: "Nurul L.", nameZh: "Nurul L.",
    subEn: "Sofa seller · usually replies in 1 hour", subZh: "沙发卖家 · 通常 1 小时内回复",
    listingEn: "Sofa 3-seater · lightly used · SS2 pickup",
    listingZh: "三人沙发 · 九成新 · SS2 自取",
    priceEn: "RM 280", priceZh: "RM 280",
    seedEn: [
      { me: false, text: "Is the sofa still available?", t: "09:51" },
      { me: true, text: "Yes, still available. You can view it this evening in SS2.", t: "09:55" },
      { me: false, text: "Great - can I come around 7pm?", t: "10:02" }
    ],
    seedZh: [
      { me: false, text: "沙发还在吗？", t: "09:51" },
      { me: true, text: "还在。今晚可以来 SS2 看。", t: "09:55" },
      { me: false, text: "好，大概晚上 7 点可以吗？", t: "10:02" }
    ]
  },
  wang: {
    nameEn: "Wang X.", nameZh: "王先生",
    subEn: "Gas refill · Damansara", subZh: "煤气配送 · Damansara",
    listingEn: "LPG gas refill & delivery · same-day",
    listingZh: "煤气配送 · 当天可达",
    priceEn: "From RM 35", priceZh: "从 RM 35 起",
    seedEn: [
      { me: false, text: "Can you refill today near Damansara Utama?", t: "Yesterday" },
      { me: true, text: "Yes, we have a slot after 3pm. Share your block number.", t: "Yesterday" }
    ],
    seedZh: [
      { me: false, text: "今天能送到 Damansara Utama 吗？", t: "昨天" },
      { me: true, text: "可以，下午 3 点后有空。请发楼号。", t: "昨天" }
    ]
  },
  aiman: {
    nameEn: "Aiman K.", nameZh: "Aiman K.",
    subEn: "Home cleaning · Kelana Jaya", subZh: "家政清洁 · Kelana Jaya",
    listingEn: "Deep cleaning · 3 rooms",
    listingZh: "深度清洁 · 三房",
    priceEn: "RM 180", priceZh: "RM 180",
    seedEn: [
      { me: false, text: "Are you free this Sunday for a 3-room clean?", t: "Mon" },
      { me: true, text: "Sunday 9am works. I will bring supplies.", t: "Mon" }
    ],
    seedZh: [
      { me: false, text: "周日有空做三房清洁吗？", t: "周一" },
      { me: true, text: "周日早上 9 点可以。我带清洁用品。", t: "周一" }
    ]
  },
  lee: {
    nameEn: "Lee T.", nameZh: "Lee T.",
    subEn: "House moving · lorry", subZh: "搬家 · 货车",
    listingEn: "House moving with lorry · PJ to Subang",
    listingZh: "搬家货车 · PJ 到 Subang",
    priceEn: "From RM 250", priceZh: "从 RM 250 起",
    seedEn: [
      { me: false, text: "Thanks, see you on Saturday.", t: "Mon" },
      { me: true, text: "Noted - we will arrive by 9:30am with the lorry.", t: "Mon" }
    ],
    seedZh: [
      { me: false, text: "谢谢，周六见。", t: "周一" },
      { me: true, text: "好的，我们大概 9:30 带货车到。", t: "周一" }
    ]
  }
};

function bubbleHtml(msg) {
  var t = escapeHtml(msg.t || "");
  var text = escapeHtml(msg.text || "");
  if (msg.me) {
    return '<div style="display:flex;justify-content:flex-end;margin-bottom:12px"><div style="max-width:78%"><div style="background:#E02E24;color:#fff;border-radius:14px 14px 4px 14px;padding:9px 13px;font-size:13.5px;line-height:1.5">' + text + '</div><div style="font-size:10.5px;color:#8A8A8A;text-align:right;margin-top:3px">' + t + "</div></div></div>";
  }
  return '<div style="display:flex;justify-content:flex-start;margin-bottom:12px"><div style="max-width:78%"><div style="background:#fff;border:1px solid #ECECEC;border-radius:14px 14px 14px 4px;padding:9px 13px;font-size:13.5px;line-height:1.5">' + text + '</div><div style="font-size:10.5px;color:#8A8A8A;margin-top:3px">' + t + "</div></div></div>";
}


function paintThreadAside(doc, id, t, zh) {
  const title = [...doc.querySelectorAll("div")].find((el) => {
    const tx = (el.textContent || "").trim();
    return el.children.length === 0 && (/^About /.test(tx) || /^关于 /.test(tx)) && tx.length < 40;
  });
  if (!title) return;
  const card = title.parentElement;
  if (!card) return;
  const name = zh ? t.nameZh : t.nameEn;
  title.textContent = (zh ? "关于 " : "About ") + name;
  const nameEl = [...card.querySelectorAll("div")].find((el) => el.children.length === 0 && el.classList.contains("ell"));
  if (nameEl) nameEl.textContent = name;
  const cool = id === "coolserve";
  card.style.display = "";
  for (const el of card.querySelectorAll("div,span")) {
    const tx = (el.textContent || "").replace(/\s+/g, " ").trim();
    if (/4\.8/.test(tx) && /review|评价/.test(tx) && tx.length < 40) {
      const own = [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent.trim()).join(" ").replace(/\s+/g, " ").trim();
      if (/^4\.8/.test(own)) el.style.display = cool ? "" : "none";
      else el.style.display = "";
    }
    if (/^(IC verified|SSM registered|身份已认证|SSM 注册)$/.test(tx)) {
      const badge = el.closest("span") || el;
      badge.style.display = cool ? "" : "none";
    }
    if (/^(Open provider mini app|打开商家小程序)$/.test(tx)) {
      el.style.display = cool ? "" : "none";
    }
  }
}

function openThread(api, doc, id, scroll) {
  var t = THREADS[id];
  if (!t) return;
  state.activeThread = id;
  save();
  var zh = api.lang === "zh";
  doc.querySelectorAll("[data-m58-thread]").forEach(function (row) {
    var on = row.getAttribute("data-m58-thread") === id;
    row.style.background = on ? "#FFF5F4" : "#fff";
    var st = row.getAttribute("style") || "";
    if (/border-left:3px solid/.test(st) || /border-left:s*3px/.test(st)) {
      row.style.borderLeft = on ? "3px solid #E02E24" : "3px solid transparent";
    }
  });
  var nameEl = doc.querySelector("[data-m58='thread-name']");
  var subEl = doc.querySelector("[data-m58='thread-sub']");
  var listingEl = doc.querySelector("[data-m58='thread-listing']");
  var priceEl = doc.querySelector("[data-m58='thread-price']");
  var log = doc.querySelector("[data-m58='thread-log']");
  if (nameEl) nameEl.textContent = zh ? t.nameZh : t.nameEn;
  if (subEl) subEl.textContent = zh ? t.subZh : t.subEn;
  if (nameEl && nameEl.nextElementSibling && /^(SSM registered|SSM 注册)$/.test((nameEl.nextElementSibling.textContent || "").trim())) {
    // The SSM badge belongs to the CoolServe business thread, not to individual chats.
    nameEl.nextElementSibling.style.display = id === "coolserve" ? "" : "none";
  }
  if (listingEl) listingEl.textContent = zh ? t.listingZh : t.listingEn;
  if (listingEl) {
    listingEl.style.whiteSpace = "normal";
    listingEl.style.overflow = "visible";
    listingEl.style.textOverflow = "clip";
    listingEl.style.lineHeight = "1.3";
  }
  if (priceEl) priceEl.textContent = zh ? t.priceZh : t.priceEn;
  paintThreadAside(doc, id, t, zh);
  if (log) {
    var seed = zh ? t.seedZh : t.seedEn;
    var extras = (state.messages || []).filter(function (m) { return m && m.thread === id; }).map(function (m) {
      return {
        me: true,
        text: m.text,
        t: new Date(m.at || Date.now()).toLocaleTimeString(zh ? "zh-CN" : "en-MY", { hour: "2-digit", minute: "2-digit" })
      };
    });
    log.innerHTML = '<div style="text-align:center;font-size:11.5px;color:#8A8A8A;margin:4px 0 12px">' + (zh ? "今天" : "Today") + "</div>" +
      seed.map(bubbleHtml).join("") + extras.map(bubbleHtml).join("");
  }
  try { upgradeChat(doc, api); } catch (e) { /* Round 70 */ }
  if (scroll) {
    var head = Array.prototype.slice.call(doc.querySelectorAll("span,div")).find(function (n) {
      var tx = (n.textContent || "").trim();
      return (tx === "Open conversation" || tx === "打开对话" || tx === "打开的对话") && n.children.length <= 1;
    });
    if (head) head.scrollIntoView({ block: "start" });
  }
}


// Round 69: at phone width, Messages used the website inbox layout (conversation stacked under the list, website footer).
// Phone width now uses the app pattern: the conversation list, then a full-screen chat with a back arrow.

// Round 69: the ZH search button 搜索 wrapped onto two lines on the app home and app search screens,
// because the flex button shrank below the width of its two characters. Keep every 搜索 / Search button on one line.

// Round 69: iOS bridge hooks (see /workspace/malaysia-58-ios/BRIDGE.md). The bridge can sit on the iframe window or the top window.
function nativeBridge(doc) {
  const win = doc.defaultView || window;
  try { if (win.M58Native) return win.M58Native; } catch (e) { /* ignore */ }
  try { if (win.parent && win.parent !== win && win.parent.M58Native) return win.parent.M58Native; } catch (e) { /* ignore */ }
  try { if (window.M58Native) return window.M58Native; } catch (e) { /* ignore */ }
  return null;
}

function askNativePushAfterFirstMessage(doc) {
  const mine = (state.messages || []).length;
  if (mine !== 1) return;
  const n = nativeBridge(doc);
  if (!n || !n.push || typeof n.push.requestPermission !== "function") return;
  Promise.resolve().then(async () => {
    try {
      if (typeof n.push.status === "function") {
        const s = await n.push.status();
        if (s && s.status && s.status !== "notDetermined") return;
      }
      await n.push.requestPermission();
    } catch (e) { /* native declined or unavailable */ }
  });
}

function listingShareData(doc, api) {
  let h1 = [...doc.querySelectorAll("h1")].find((h) => h.getBoundingClientRect().height > 0);
  if (!h1) {
    // App layout listing: the title is a plain div under the price.
    h1 = [...doc.querySelectorAll("h1,div")].find((h) => h.children.length === 0 && /font-weight:[78]00/.test((h.getAttribute("style") || "").replace(/\s+/g, "")) && h.getBoundingClientRect().height > 0 && (h.textContent || "").trim().length > 8 && h.getBoundingClientRect().top < 700);
  }
  const title = ((h1 && h1.textContent) || "Localoop").replace(/\s+/g, " ").trim();
  let url = location.href;
  try { url = new URL(api.path + (api.lang === "zh" ? "" : ""), location.origin).href; } catch (e) { /* keep */ }
  if (api.lang === "zh" && !/\/zh\//.test(url)) url = url.replace(location.origin + "/", location.origin + "/zh/");
  return { title, text: title, url };
}

function installNativeShare(doc, api) {
  if (api.route !== "detail" || doc.documentElement.dataset.m58NativeShare === "1") return;
  doc.documentElement.dataset.m58NativeShare = "1";
  doc.addEventListener("click", (e) => {
    const n = nativeBridge(doc);
    if (!n || typeof n.share !== "function") return;
    const t = e.target;
    let hit = false;
    const btn = t.closest && t.closest("span,div,button,a");
    if (btn && /^(share|分享)$/i.test((btn.textContent || "").trim())) hit = true;
    // Phone website listing: round share icon.
    const iconBtn = t.closest && t.closest("span");
    if (!hit && iconBtn && (iconBtn.getAttribute("style") || "").includes("rgba(255,255,255,.92)") && iconBtn.innerHTML.includes("M8.2 10.8l7-4")) hit = true;
    // App layout listing: round share icon at the top right (right: 12px).
    const appIcon = t.closest && t.closest("div");
    if (!hit && appIcon && /right:12px/.test((appIcon.getAttribute("style") || "").replace(/\s+/g, "")) && appIcon.querySelector("svg circle") && appIcon.getBoundingClientRect().top < 140) hit = true;
    if (!hit) return;
    e.preventDefault();
    e.stopPropagation();
    const data = listingShareData(doc, api);
    Promise.resolve().then(() => n.share(data)).catch(() => {});
  }, true);
}


// Round 69: "Delete account" / 注销账号 on Me, also opened by ?accountDeletion=1 (iOS account.openDeletion).
function installAccountDeletion(doc, api) {
  if (api.route !== "me") return;
  const zh = api.lang === "zh";
  const label = zh ? "注销账号" : "Delete account";
  if (!doc.querySelector("[data-m58-delete-account]")) {
    const clearRow = [...doc.querySelectorAll(".row")].find((r) => /^(Clear test data|清除测试数据)$/.test((r.textContent || "").trim()));
    const row = doc.createElement("div");
    row.className = "row";
    row.setAttribute("data-m58-delete-account", "1");
    row.style.color = "#C1271E";
    row.style.cursor = "pointer";
    row.textContent = label;
    if (clearRow && clearRow.parentElement) clearRow.parentElement.insertBefore(row, clearRow);
    else {
      const cards = doc.querySelectorAll(".card");
      (cards[cards.length - 1] || doc.body).appendChild(row);
    }
    row.addEventListener("click", (e) => { e.stopPropagation(); confirmAccountDeletion(api); });
  }
  let want = false;
  try { want = new URLSearchParams(location.search).get("accountDeletion") === "1"; } catch (e) { /* ignore */ }
  if (want && !doc.documentElement.dataset.m58DeletionOpened) {
    doc.documentElement.dataset.m58DeletionOpened = "1";
    setTimeout(() => confirmAccountDeletion(api), 50);
  }
}

function confirmAccountDeletion(api) {
  const zh = api.lang === "zh";
  api.sheet({
    title: zh ? "注销账号" : "Delete account",
    body: zh
      ? "注销后，你的账号、发布的信息、收藏和消息会从这台设备上删除，并退出登录。此操作无法撤销。"
      : "Your account, posted listings, saved listings and messages will be deleted from this device, and you will be logged out. This cannot be undone.",
    actions: [
      { label: zh ? "取消" : "Cancel" },
      { label: zh ? "确认注销" : "Delete account", primary: true, run: () => {
        const lang = state.lang;
        const layout = state.layout;
        try { localStorage.removeItem("malaysia58.v1"); } catch (e) { /* ignore */ }
        resetData();
        state.lang = lang;
        state.layout = layout;
        state.user = null;
        save();
        api.toast(zh ? "账号已注销" : "Account deleted");
        api.go("/me");
      } },
    ],
  });
}

// Round 69: "Detect my location" / 定位我的位置 where a location is chosen.
const DETECT_AREAS = [
  ["SS2", 3.1180, 101.6230],
  ["Kelana Jaya", 3.1050, 101.5980],
  ["Ara Damansara", 3.1160, 101.5780],
  ["Damansara Utama", 3.1340, 101.6230],
  ["Bandar Sunway", 3.0730, 101.6070],
  ["Section 14", 3.1040, 101.6420],
  ["Kota Damansara", 3.1570, 101.5880],
];

function kmBetween(a, b, c, d) {
  const R = 6371;
  const rad = (x) => (x * Math.PI) / 180;
  const dLat = rad(c - a);
  const dLng = rad(d - b);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a)) * Math.cos(rad(c)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

async function detectMyLocation(api, mode) {
  const zh = api.lang === "zh";
  const n = nativeBridge(doc0(api));
  api.toast(zh ? "正在定位…" : "Detecting your location…");
  let pos;
  try {
    if (n && n.location && typeof n.location.getCurrent === "function") {
      pos = await n.location.getCurrent({ timeoutMs: 15000 });
    } else {
      pos = await new Promise((res, rej) => {
        if (!navigator.geolocation) { rej({ code: "unavailable" }); return; }
        navigator.geolocation.getCurrentPosition(
          (x) => res({ lat: x.coords.latitude, lng: x.coords.longitude }),
          (err) => rej({ code: err && err.code === 1 ? "denied" : "unavailable" }),
          { timeout: 15000, maximumAge: 60000 },
        );
      });
    }
  } catch (e) {
    const denied = e && (e.code === "denied" || e.code === 1);
    api.toast(denied
      ? (zh ? "位置权限已关闭，请在设置中允许定位。" : "Location permission is off. Allow location in Settings.")
      : (zh ? "暂时无法获取位置，请稍后再试。" : "Could not get your location. Try again later."));
    return;
  }
  const lat = Number(pos && pos.lat);
  const lng = Number(pos && pos.lng);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
    api.toast(zh ? "暂时无法获取位置，请稍后再试。" : "Could not get your location. Try again later.");
    return;
  }
  state.detectedLocation = { lat, lng, at: Date.now() };
  let best = null;
  let bestKm = Infinity;
  for (const [name, alat, alng] of DETECT_AREAS) {
    const km = kmBetween(lat, lng, alat, alng);
    if (km < bestKm) { bestKm = km; best = name; }
  }
  const pjKm = kmBetween(lat, lng, 3.1073, 101.6067);
  save();
  if (mode === "area" && best && bestKm <= 25) {
    api.toast(zh ? `已定位，最近的区域：${best}` : `Location found. Nearest area: ${best}`);
    window.__M58.refine({ area: best });
    return;
  }
  if (pjKm <= 25 || (best && bestKm <= 25)) {
    api.toast(zh ? "已定位：Petaling Jaya 附近" : "Location found: near Petaling Jaya");
  } else {
    api.toast(zh ? "已定位。目前仅显示 Petaling Jaya 附近的示例信息。" : "Location found. Sample listings shown are around Petaling Jaya.");
  }
}

function doc0() {
  try {
    const f = document.getElementById("screen");
    return (f && f.contentDocument) || document;
  } catch (e) { return document; }
}

function detectAction(api, mode) {
  const zh = api.lang === "zh";
  return { label: zh ? "定位我的位置" : "Detect my location", run: () => { detectMyLocation(api, mode); } };
}


// Round 69: desktop results choose the area with chips under "Area in Petaling Jaya" (no sheet). Add the detect button there.
function installDesktopDetectLocation(doc, api) {
  if (!(api.route === "search" || api.route === "category")) return;
  const win = doc.defaultView;
  if (!win || win.innerWidth < 820) return;
  const zh = api.lang === "zh";
  const head = [...doc.querySelectorAll("div")].find((e) => e.children.length === 0 && /^(Area in Petaling Jaya|Petaling Jaya 区域|区域)$/.test((e.textContent || "").trim()) && e.nextElementSibling && /SS2/.test(e.nextElementSibling.textContent || ""));
  if (!head || doc.querySelector("[data-m58-detect-desktop]")) return;
  const chips = head.nextElementSibling;
  const btn = doc.createElement("span");
  btn.setAttribute("data-m58-detect-desktop", "1");
  btn.setAttribute("role", "button");
  btn.style.cssText = "display:inline-flex;align-items:center;gap:5px;height:30px;padding:0 13px;border-radius:15px;font-size:12.5px;white-space:nowrap;flex:none;background:#fff;color:#C1271E;border:1px solid #F1A9A4;font-weight:700;cursor:pointer;margin-bottom:8px";
  btn.innerHTML = '<svg width="13" height="13" viewBox="0 0 24 24" style="flex:none"><circle cx="12" cy="12" r="3" fill="#C1271E"/><circle cx="12" cy="12" r="7.5" fill="none" stroke="#C1271E" stroke-width="1.8"/><path d="M12 1.5v3M12 19.5v3M1.5 12h3M19.5 12h3" stroke="#C1271E" stroke-width="1.8" stroke-linecap="round"/></svg>';
  btn.appendChild(doc.createTextNode(zh ? "定位我的位置" : "Detect my location"));
  chips.parentElement.insertBefore(btn, chips);
  btn.addEventListener("click", (e) => { e.stopPropagation(); detectMyLocation(api, "area"); });
}


// Round 69: release mode (iOS release builds set window.__m58HideTestUI through their injected script).
// The "Test build" / 测试版 sheet title is not a "(test)" suffix, so the injected script leaves it. Show a neutral title instead.
function releaseModeOn() {
  const wins = [];
  try { wins.push(window); } catch (e) { /* ignore */ }
  try { if (window.parent && window.parent !== window) wins.push(window.parent); } catch (e) { /* ignore */ }
  try { if (window.top && !wins.includes(window.top)) wins.push(window.top); } catch (e) { /* ignore */ }
  return wins.some((w) => { try { return w.__m58HideTestUI === true; } catch (e) { return false; } });
}
function applyReleaseTitles() {
  if (!releaseModeOn()) return;
  const h = document.querySelector("#sheet h2");
  if (!h) return;
  const t = (h.textContent || "").trim();
  if (t === "Test build") h.textContent = "Get the app";
  else if (t === "测试版") h.textContent = "下载 App";
}
function installReleaseTitles() {
  if (window.__m58ReleaseTitles) return;
  window.__m58ReleaseTitles = true;
  const root = document.getElementById("sheet");
  if (root) new MutationObserver(() => applyReleaseTitles()).observe(root, { childList: true, subtree: true, characterData: true, attributes: true });
  applyReleaseTitles();
}

function keepSearchButtonOneLine(doc) {
  for (const el of doc.querySelectorAll("span,button,div,a")) {
    const t = (el.textContent || "").trim();
    if (t !== "搜索" && t !== "Search") continue;
    if ([...el.children].some((c) => c.tagName.toLowerCase() !== "svg")) continue;
    const st = (el.getAttribute("style") || "").replace(/\s+/g, "");
    if (!/background:(#E02E24|#e02e24|rgb\(224,46,36\))/.test(st)) continue;
    el.style.setProperty("white-space", "nowrap", "important");
    el.style.setProperty("flex-shrink", "0", "important");
  }
}

function phoneMessagesLayout(doc, api) {
  const win = doc.defaultView;
  if (!win || win.innerWidth >= 820) return;
  if (doc.body.dataset.m58PhoneMsg === "1") return;
  const panel = doc.querySelector("[data-m58-thread-panel]");
  if (!panel) return;
  doc.body.dataset.m58PhoneMsg = "1";
  const zh = api.lang === "zh";
  const main = panel.parentElement;
  const listCard = [...main.children].find((c) => c.classList.contains("card") && c !== panel && c.querySelector("[data-m58-thread]"));
  const openHead = panel.previousElementSibling;
  const kids = [...doc.body.children];
  const footer = kids.find((c) => /^(FOOTER)$/.test(c.tagName) || /© 2026/.test(c.textContent || ""));
  const topbar = kids.find((c) => { const t = (c.textContent || "").replace(/\s+/g, ""); return /^(Messages|消息)EN中文$|^(Messages|消息)中文EN$/.test(t); });
  if (listCard) listCard.setAttribute("data-m58-msg-list", "1");
  if (openHead && /Open conversation|打开/.test(openHead.textContent || "")) openHead.setAttribute("data-m58-msg-openhead", "1");
  if (footer) footer.setAttribute("data-m58-msg-footer", "1");
  panel.setAttribute("data-m58-msg-chat", "1");

  const style = doc.createElement("style");
  style.textContent = `
    body[data-m58-msg-view="list"] [data-m58-msg-chat], body[data-m58-msg-view="list"] [data-m58-msg-openhead] { display: none !important; }
    body[data-m58-msg-view="chat"] [data-m58-msg-list], body[data-m58-msg-view="chat"] [data-m58-msg-openhead] { display: none !important; }
    body[data-m58-msg-view] [data-m58-msg-footer] { display: none !important; }
    body[data-m58-msg-view="list"] { padding-bottom: 124px; }
    body[data-m58-msg-view="list"] [data-m58-msg-main] { padding-bottom: 8px !important; }
    body[data-m58-msg-view="chat"] { background: #F6F6F6; }
    body[data-m58-msg-view="chat"] [data-m58-msg-chat] { margin: 0 !important; border: 0 !important; border-radius: 0 !important; min-height: calc(100vh - 96px); }
    body[data-m58-msg-view="chat"] [data-m58-msg-main] > div:first-child { display: none !important; }
    body[data-m58-msg-view="chat"] [data-m58-msg-main] { padding: 0 !important; }
    body[data-m58-msg-view="chat"] [data-m58-msg-main] > div:last-child { margin: 12px !important; }
    .m58-chat-back { display: flex; align-items: center; justify-content: center; width: 36px; height: 36px; margin-left: -8px; cursor: pointer; flex: none; }
    body[data-m58-msg-view="list"] .m58-chat-back { display: none; }
    body[data-m58-msg-view] .tabbar { position: fixed !important; left: 0; right: 0; bottom: 0; }
    body[data-m58-msg-view="chat"] .tabbar, body[data-m58-msg-view="chat"] .homeind { display: none !important; }
  `;
  doc.head.appendChild(style);
  main.setAttribute("data-m58-msg-main", "1");

  // Back arrow in the top bar, shown only in the chat view.
  if (topbar) {
    const row = topbar.firstElementChild || topbar;
    const back = doc.createElement("div");
    back.className = "m58-chat-back";
    back.setAttribute("role", "button");
    back.setAttribute("aria-label", zh ? "返回消息列表" : "Back to messages");
    back.innerHTML = '<svg width="22" height="22" viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7" fill="none" stroke="#111" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    row.insertBefore(back, row.firstChild);
    back.addEventListener("click", (e) => {
      e.stopPropagation();
      if (win.history.state && win.history.state.m58chat) win.history.back();
      else showList(false);
    });
  }

  // App tab bar on the list (same bar as the app home).
  const lang = zh ? "zh" : "en";
  fetch(`/screens/app/home-${lang}.html`).then((r) => r.text()).then((html) => {
    const d = new DOMParser().parseFromString(html, "text/html");
    const bar = d.querySelector(".tabbar");
    if (!bar || doc.querySelector(".tabbar")) return;
    const node = doc.importNode(bar, true);
    const items = [...node.children].filter((n) => n.nodeType === 1);
    items.forEach((it, i) => {
      const label = it.querySelector("span:last-of-type");
      const on = i === 3;
      it.querySelectorAll("span").forEach((sp) => { if ((sp.textContent || "").trim().length > 0 && (sp.textContent || "").trim().length < 12 && !/^\d+$/.test(sp.textContent.trim())) { sp.style.color = on ? "#E02E24" : "#555"; sp.style.fontWeight = on ? "700" : "500"; } });
      void label;
    });
    doc.body.appendChild(node);
    const ind = d.querySelector(".homeind");
    if (ind && !doc.querySelector(".homeind")) doc.body.appendChild(doc.importNode(ind, true));
  }).catch(() => {});

  const chatParam = () => new URLSearchParams(location.search).get("chat") || "";
  function showChat(id, push) {
    doc.body.dataset.m58MsgView = "chat";
    if (push) {
      // The screen is a srcdoc iframe, so its URL cannot be changed; push a history entry with the same URL.
      try { win.history.pushState({ m58chat: id }, ""); } catch (err) { /* ignore */ }
    }
    win.scrollTo(0, 0);
    doc.documentElement.scrollTop = 0;
  }
  function showList() {
    doc.body.dataset.m58MsgView = "list";
    win.scrollTo(0, 0);
  }
  const initial = chatParam();
  if (initial && /^[a-z]+$/.test(initial)) {
    openThread(api, doc, initial, false);
    doc.body.dataset.m58MsgView = "chat";
  } else {
    doc.body.dataset.m58MsgView = "list";
  }
  win.addEventListener("popstate", () => {
    setTimeout(() => {
      if (win.history.state && win.history.state.m58chat) doc.body.dataset.m58MsgView = "chat";
      else doc.body.dataset.m58MsgView = "list";
    }, 0);
  });
  doc.addEventListener("click", (e) => {
    const row = e.target.closest && e.target.closest("[data-m58-thread]");
    if (!row || row.closest("[data-m58-thread-panel]")) return;
    if (doc.body.dataset.m58MsgView !== "list") return;
    const id = row.getAttribute("data-m58-thread");
    setTimeout(() => showChat(id, true), 0);
  });
}

function installThreads(doc, api) {
  var head = Array.prototype.slice.call(doc.querySelectorAll("span,div")).find(function (n) {
    var tx = (n.textContent || "").trim();
    return (tx === "Open conversation" || tx === "打开对话" || tx === "打开的对话") && n.children.length <= 1;
  });
  if (head && head.parentElement && head.parentElement.nextElementSibling) {
    var panel = head.parentElement.nextElementSibling;
    panel.setAttribute("data-m58-thread-panel", "1");
  }
  var tabRow = Array.prototype.slice.call(doc.querySelectorAll("div")).find(function (n) {
    if (n.classList && n.classList.contains("m58-msg-tabs")) return true;
    if (n.children.length < 4 || n.children.length > 6) return false;
    var labels = Array.prototype.slice.call(n.children).map(function (c) { return (c.textContent || "").replace(/\s+/g, " ").trim(); });
    // Each child must be one short tab label (not a parent that wraps the whole sidebar).
    if (!labels.every(function (t) { return t.length > 0 && t.length < 28; })) return false;
    return /^(All|全部)(\b|\s|$)/.test(labels[0] || "") && /^(Chats|聊天)/.test(labels[1] || "") && /^(Booking requests|预约请求)/.test(labels[2] || "");
  });
  if (tabRow) tabRow.classList.add("m58-msg-tabs");
  var map = [
    ["CoolServe Aircond", "coolserve"],
    ["CoolServe 空调", "coolserve"],
    ["CoolServe 空调服务", "coolserve"],
    ["Nurul L.", "nurul"],
    ["Wang X.", "wang"],
    ["王先生", "wang"],
    ["Aiman K.", "aiman"],
    ["Lee T.", "lee"]
  ];
  for (var mi = 0; mi < map.length; mi++) {
    var name = map[mi][0];
    var id = map[mi][1];
    var el = Array.prototype.slice.call(doc.querySelectorAll("span")).find(function (s) {
      return (s.textContent || "").trim() === name && !s.closest("[data-m58-thread-panel]");
    });
    if (!el) continue;
    var row = el.parentElement;
    for (var i = 0; i < 8 && row; i++) {
      var st = (row.getAttribute("style") || "").replace(/\s+/g, "");
      if (/border-bottom:1pxsolid/.test(st) && (/padding:12px/.test(st) || /padding:13px/.test(st))) break;
      row = row.parentElement;
    }
    if (row && !row.closest("[data-m58-thread-panel]")) {
      row.setAttribute("data-m58-thread", id);
      row.style.cursor = "pointer";
    }
  }
  openThread(api, doc, state.activeThread || "coolserve", false);
}

function sendMessage(api, doc) {
  var input = doc.querySelector("[data-m58='compose']");
  var text = ((input && input.value) || "").trim() || (api.lang === "zh" ? "你好，请问还在吗？" : "Hello, is this still available?");
  state.messages.push({ thread: state.activeThread || "coolserve", text: text, at: Date.now() });
  askNativePushAfterFirstMessage(doc);
  save();
  if (input) input.value = "";
  openThread(api, doc, state.activeThread || "coolserve", false);
  api.toast(api.lang === "zh" ? "只保存在这台浏览器，没有发送给任何人。" : "Saved in this browser only. Nothing was sent.");
}


function bookingDetails(api, el) {
  const zh = api.lang === "zh";
  let card = el;
  for (let i = 0; i < 8 && card; i++) {
    const st = card.getAttribute("style") || "";
    if (/border-radius:10px/.test(st) && /padding:11px 12px/.test(st)) break;
    card = card.parentElement;
  }
  const text = ((card && card.innerText) || "").replace(/\s+/g, " ").trim();
  const clean = text.replace(/\s*(Chat|Details|联系商家|查看详情)\s*/g, " ").replace(/\s+/g, " ").trim();
  const body = clean
    ? (zh ? "预约会保存在这台设备上。" : "Your booking is saved on this device.") + "\n\n" + clean
    : (zh ? "预约详情。" : "Booking details.");
  api.sheet({
    title: zh ? "预约详情（测试）" : "Booking details (test)",
    body,
    actions: [
      { label: zh ? "打开小程序" : "Open mini app", go: /movers|搬家/i.test(clean) ? "/mini" : "/mini/coolserve" },
      { label: zh ? "关闭" : "Close", primary: true }
    ]
  });
}

function openShop(api, id) {
  const listing = decodeURIComponent(id || "");
  if (!listing || listing === "coolserve") {
    api.go("/mini/coolserve");
    return;
  }
  const zh = api.lang === "zh";
  api.sheet({
    title: zh ? "店铺（测试）" : "Shop (test)",
    body: zh ? "目前只有 CoolServe 的店铺页，其他商家的店铺暂未开放。" : "Only the CoolServe shop page is available for now. Other sellers' shops are not open yet.",
    actions: [{ label: zh ? "关闭" : "Close", primary: true }],
  });
}

function copyListingLink(api) {
  const zh = api.lang === "zh";
  const url = location.href;
  const done = () => api.toast(zh ? "链接已复制（测试）" : "Link copied (test)");
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(url).then(done).catch(done);
  } else done();
}

function demoContact(api, kind) {
  const zh = api.lang === "zh";
  const title = kind === "call" ? (zh ? "电话（测试）" : "Call (test)") : kind === "whatsapp" ? (zh ? "WhatsApp（测试）" : "WhatsApp (test)") : (zh ? "聊天（测试）" : "Chat (test)");
  api.sheet({
    title,
    body: zh ? "不会拨打电话，也不会给任何人发消息。示例号码 012-345 6789。" : "No call is placed and no message is sent to anyone. Sample number 012-345 6789.",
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
    body: zh ? "示例条款：信息需真实；不要发布违法内容。发布的信息只保存在你的浏览器里。" : "Sample terms: listings should be truthful and nothing unlawful. A post stays in your browser only.",
    actions: [{ label: zh ? "知道了" : "OK", primary: true }],
  });
}

function appOnly(api) {
  const zh = api.lang === "zh";
  api.sheet({
    title: zh ? "测试版" : "Test build",
    body: zh ? "应用商店版本即将推出，你可以先使用这个网站。" : "The app-store version is coming soon. You can use this website in the meantime.",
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

function polyfillFlexGap(doc) {
  var supports = false;
  try {
    supports = !!(window.CSS && CSS.supports && CSS.supports("gap", "1px") && CSS.supports("display", "flex") && CSS.supports("(gap: 1px)"));
  } catch (e) { supports = false; }
  // Flex gap is Chrome 84+. CSS.supports("gap") can be true on Chrome 69 because grid gap exists.
  // Detect flex gap by measuring if possible; otherwise apply sibling margins on compat.
  var probe = doc.createElement("div");
  probe.style.cssText = "display:flex;gap:10px;position:absolute;visibility:hidden";
  var a = doc.createElement("span");
  var b = doc.createElement("span");
  a.textContent = "a";
  b.textContent = "b";
  probe.appendChild(a);
  probe.appendChild(b);
  (doc.body || doc.documentElement).appendChild(probe);
  var flexGapOk = (b.getBoundingClientRect().left - a.getBoundingClientRect().right) >= 8;
  probe.parentNode.removeChild(probe);
  if (flexGapOk) return;
  var nodes = doc.querySelectorAll("[style*='gap:']");
  for (var n = 0; n < nodes.length; n++) {
    var el = nodes[n];
    var st = el.getAttribute("style") || "";
    if (!/display:\s*flex/.test(st) && !/display:\s*inline-flex/.test(st)) continue;
    var m = st.match(/(?:^|;)\s*gap:\s*(\d+(?:\.\d+)?)px/);
    if (!m) continue;
    var gap = m[1] + "px";
    var col = /flex-direction:\s*column/.test(st);
    var kids = el.children;
    for (var i = 1; i < kids.length; i++) {
      if (col) {
        if (!kids[i].style.marginTop) kids[i].style.marginTop = gap;
      } else {
        if (!kids[i].style.marginLeft) kids[i].style.marginLeft = gap;
      }
    }
  }
}


// Round 65: on the phone website layout, three rows are overflow:hidden and wider than the screen, and swiping,
// dragging or wheeling does not move them. The home promo row's fourth card (Mini apps / Book & chat, 小程序 / 预约 · 聊天),
// the English home feed tab "Mini apps", and the results filter chip "Has mini app" / 有小程序 sit past the right edge
// and cannot be reached. Desktop shows all of them. Let these rows scroll sideways on the phone only when they overflow.
function scrollCutRows(doc, api) {
  if (!api || !/^(home|search|category|booking|business|steps)$/.test(api.route)) return;
  const homeKeys = /^(Nearby jobs|\u9644\u8fd1\u5de5\u4f5c|Recommended|\u63a8\u8350)$/;
  const resultKeys = /^(Area|\u533a\u57df|All|\u5168\u90e8)$/;
  [...doc.querySelectorAll("div")].forEach((el) => {
    const st = (el.getAttribute("style") || "").replace(/\s/g, "");
    if (st.indexOf("display:flex") < 0 || st.indexOf("overflow:hidden") < 0) return;
    const first = el.children[0];
    if (!first) return;
    let ok = false;
    if (api.route === "business" || api.route === "steps") {
      // Round 66: the business signup stepper (1 Phone ... 4 First listing / 1 手机验证 ... 4 首条信息) is wider than the phone card and step 4 was cut off.
      // On the setup steps page, step 1 is a tick icon, so only the last step is read.
      ok = el.children.length === 7 && (api.route === "steps" || /^1/.test((first.textContent || "").trim())) && /^4/.test((el.children[6].textContent || "").trim());
    } else if (api.route === "booking") {
      // Round 65 (continued): the booking date strip (Fri 11 ... Thu 17) is also wider than the phone screen; Thu 17 was a sliver.
      ok = el.children.length >= 5 && [...el.children].every((c) => /\d{1,2}\s*$/.test((c.textContent || "").trim()));
    } else {
      const leaf = [...first.querySelectorAll("*")].find((x) => !x.children.length && (x.textContent || "").trim());
      const t = ((leaf ? leaf.textContent : first.textContent) || "").trim();
      ok = (api.route === "home" ? homeKeys : resultKeys).test(t);
    }
    if (!ok) return;
    if (el.scrollWidth > el.clientWidth + 2) {
      el.style.overflowX = "auto";
      el.style.webkitOverflowScrolling = "touch";
      el.style.scrollbarWidth = "none";
    }
  });
}

// Round 68: on home rental cards the tag row (Furnished / Near LRT / Move-in ready) is one line with overflow hidden, and at phone
// width the last chip "Move-in ready" was cut in half. Keep 58's single row, but hide any chip that does not fit fully, so no chip is half cut.
function fitRentalTagRows(doc) {
  const rows = new Set();
  for (const s of doc.querySelectorAll("span")) {
    if (s.children.length) continue;
    if (/^(Move-in ready|拎包入住)$/.test((s.textContent || "").trim()) && s.parentElement) rows.add(s.parentElement);
  }
  const run = () => {
    rows.forEach((row) => {
      const chips = [...row.children];
      chips.forEach((c) => { if (c.dataset.m58TagHidden === "1") { c.style.display = c.dataset.m58TagDisplay || ""; delete c.dataset.m58TagHidden; } });
      const rr = row.getBoundingClientRect();
      if (!rr.width) return;
      let cut = false;
      chips.forEach((c) => {
        if (cut) { hide(c); return; }
        const r = c.getBoundingClientRect();
        if (r.right > rr.right + 0.5 || r.left < rr.left - 0.5) { cut = true; hide(c); }
      });
    });
  };
  const hide = (c) => { c.dataset.m58TagDisplay = c.style.display || ""; c.dataset.m58TagHidden = "1"; c.style.display = "none"; };
  run();
  setTimeout(run, 300);
  setTimeout(run, 1200);
  try { if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(run); } catch (e) {}
  const win = doc.defaultView;
  if (win && !win.__m58TagFit) { win.__m58TagFit = 1; win.addEventListener("resize", run); }
}

function unlockChipRows(doc) {
  var rows = doc.querySelectorAll("div");
  for (var i = 0; i < rows.length; i++) {
    var el = rows[i];
    var st = (el.getAttribute("style") || "").replace(/ /g, "");
    if (st.indexOf("display:flex") < 0) continue;
    if (st.indexOf("overflow:hidden") < 0) continue;
    if (el.children.length < 4) continue;
    var chips = 0;
    for (var k = 0; k < el.children.length; k++) {
      var cs = (el.children[k].getAttribute("style") || "").replace(/ /g, "");
      if (cs.indexOf("border-radius:15px") >= 0 || cs.indexOf("border-radius:4px") >= 0 || cs.indexOf("border-radius:13px") >= 0 || cs.indexOf("border-radius:14px") >= 0) chips++;
    }
    if (chips < 4) continue;
    if (el.scrollWidth > el.clientWidth + 2) {
      el.style.flexWrap = "wrap";
      el.style.overflowX = "visible";
      el.style.overflowY = "visible";
      el.style.rowGap = "8px";
    }
  }
}


function fixServiceLabels(doc) {
  var nodes = doc.querySelectorAll("div");
  for (var i = 0; i < nodes.length; i++) {
    var el = nodes[i];
    if (el.children.length) continue;
    var text = (el.textContent || "").trim();
    if (text === "Second-hand") {
      el.style.whiteSpace = "nowrap";
      el.style.fontSize = "12.5px";
      el.style.paddingLeft = "10px";
      el.style.paddingRight = "4px";
    }
    if (text === "Second-hand mall") {
      el.textContent = "Second‑hand mall";
      el.style.whiteSpace = "normal";
    }
  }
}



function fitBookingPackageNotes(doc, api) {
  if (!api || api.route !== "booking") return;
  [...doc.querySelectorAll("div")].forEach((n) => {
    const st = (n.getAttribute("style") || "").replace(/\s+/g, "");
    if (st.indexOf("white-space:nowrap") < 0 || st.indexOf("text-overflow:ellipsis") < 0) return;
    const text = (n.textContent || "").trim();
    if (text.indexOf("Deep clean") !== 0 && text.indexOf("深度清洗") !== 0) return;
    n.style.whiteSpace = "normal";
    n.style.overflow = "visible";
    n.style.textOverflow = "clip";
    n.style.lineHeight = "1.3";
  });
}

function fixBookingDates(doc, api) {
  if (!api || api.route !== "booking") return;
  var zh = api.lang === "zh";
  var months = ["January","February","March","April","May","June","July","August","September","October","November","December"];
  var spans = doc.querySelectorAll("span");
  var year = 0;
  var month = -1;
  for (var i = 0; i < spans.length; i++) {
    var tx = (spans[i].textContent || "").trim();
    for (var m = 0; m < months.length; m++) {
      if (tx.indexOf(months[m] + " ") === 0) {
        month = m;
        year = Number(tx.slice(months[m].length + 1, months[m].length + 5));
        break;
      }
    }
    if (month >= 0) break;
    var yi = tx.indexOf("年");
    var mi = tx.indexOf("月");
    if (yi === 4 && mi > yi) {
      year = Number(tx.slice(0, 4));
      month = Number(tx.slice(yi + 1, mi)) - 1;
      break;
    }
  }
  if (month < 0 || !year) return;
  var now = new Date();
  var enDays = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
  var zhDays = ["周日","周一","周二","周三","周四","周五","周六"];
  var tops = ["Today","Sun","Mon","Tue","Wed","Thu","Fri","Sat","今天","周日","周一","周二","周三","周四","周五","周六"];
  var cells = doc.querySelectorAll("div");
  for (var c = 0; c < cells.length; c++) {
    var cell = cells[c];
    if (cell.children.length !== 2) continue;
    var top = (cell.children[0].textContent || "").trim();
    var day = (cell.children[1].textContent || "").trim();
    if (tops.indexOf(top) < 0) continue;
    if (!day || day.length > 2 || isNaN(Number(day))) continue;
    var dt = new Date(year, month, Number(day));
    var isToday = dt.getFullYear() === now.getFullYear() && dt.getMonth() === now.getMonth() && dt.getDate() === now.getDate();
    cell.children[0].textContent = isToday ? (zh ? "今天" : "Today") : (zh ? zhDays[dt.getDay()] : enDays[dt.getDay()]);
  }
}


function apiRouteBank(doc) {
  return (doc.body && doc.body.dataset && doc.body.dataset.route) === "bank";
}
function bankCards(doc) {
  return [...doc.querySelectorAll("div")].filter((n) => {
    const st = n.getAttribute("style") || "";
    const flat = st.replace(/\s+/g, ""); return flat.indexOf("position:relative") >= 0 && flat.indexOf("border-radius:8px") >= 0 && n.querySelector("svg");
  });
}
function bankSelected(doc) {
  return bankCards(doc).filter((c) => c.getAttribute("data-m58-bank-on") === "1");
}
function paintBankSelection(doc, zh) {
  const cards = bankCards(doc);
  const selected = [];
  cards.forEach((c) => {
    if (c.getAttribute("data-m58-bank-on") == null) {
      const st = c.getAttribute("style") || "";
      c.setAttribute("data-m58-bank-on", st.indexOf("outline") >= 0 ? "1" : "0");
      if (st.indexOf("outline") >= 0 && !c.getAttribute("data-m58-bank-order")) {
        const badge = [...c.children].find((n) => n.tagName === "SPAN" && (n.getAttribute("style") || "").indexOf("top:6px") >= 0 && (n.getAttribute("style") || "").indexOf("right:6px") >= 0);
        c.setAttribute("data-m58-bank-order", badge ? (badge.textContent || "1").trim() : "1");
      }
    }
    if (c.getAttribute("data-m58-bank-on") === "1") selected.push(c);
  });
  selected.sort((a, b) => Number(a.getAttribute("data-m58-bank-order") || 0) - Number(b.getAttribute("data-m58-bank-order") || 0));
  cards.forEach((c) => {
    const on = c.getAttribute("data-m58-bank-on") === "1";
    c.style.outline = on ? "2.5px solid #E02E24" : "none";
    c.style.outlineOffset = on ? "-2.5px" : "";
    const old = [...c.children].find((n) => n.getAttribute && n.getAttribute("data-m58-bank-num") === "1");
    const order = selected.indexOf(c);
    if (order < 0) {
      if (old) old.remove();
      const badge = [...c.children].find((n) => n.tagName === "SPAN" && (n.getAttribute("style") || "").indexOf("top:6px") >= 0 && (n.getAttribute("style") || "").indexOf("right:6px") >= 0);
      if (badge) badge.remove();
    } else {
      let badge = old;
      if (!badge) {
        badge = [...c.children].find((n) => n.tagName === "SPAN" && (n.getAttribute("style") || "").indexOf("top:6px") >= 0);
      }
      if (!badge) {
        badge = doc.createElement("span");
        badge.style.cssText = "position:absolute;top:6px;right:6px;width:22px;height:22px;border-radius:11px;background:#E02E24;color:#fff;font-size:12px;font-weight:800;display:flex;align-items:center;justify-content:center;border:1.5px solid #fff";
        c.appendChild(badge);
      }
      badge.setAttribute("data-m58-bank-num", "1");
      badge.textContent = String(order + 1);
    }
  });
  const count = selected.length;
  const tray = doc.querySelector(".fixedbar > div");
  if (tray && apiRouteBank(doc)) {
    tray.innerHTML = "";
    selected.forEach((card, i) => {
      const thumb = doc.createElement("div");
      thumb.style.cssText = "position:relative;width:44px;height:44px;border-radius:6px;overflow:hidden;flex:none";
      const svg = card.querySelector("svg");
      if (svg) thumb.appendChild(svg.cloneNode(true));
      const num = doc.createElement("span");
      num.style.cssText = "position:absolute;left:0;top:0;background:#E02E24;color:#fff;font-size:9px;font-weight:800;padding:0 4px;border-radius:0 0 4px 0";
      num.textContent = String(i + 1);
      thumb.appendChild(num);
      tray.appendChild(thumb);
    });
  }
  const walker = doc.createTreeWalker(doc.body, 4);
  let node;
  while ((node = walker.nextNode())) {
    const t = (node.nodeValue || "").trim();
    if (t.slice(-8) === "selected" && String(Number(t.replace("selected", "").trim())) === t.replace("selected", "").trim() && t.replace("selected", "").trim() !== "") node.nodeValue = count + " selected";
    if (t.indexOf("已选") === 0 && t.indexOf("张") >= 0) node.nodeValue = "已选 " + count + " 张";
  }
}
function unwrapBankCaptions(doc) {
  [...doc.querySelectorAll("div")].forEach((n) => {
    const st = n.getAttribute("style") || "";
    if (st.indexOf("text-overflow:ellipsis") >= 0 && st.indexOf("white-space:nowrap") >= 0 && st.indexOf("font-size:11.5px") >= 0) {
      n.style.whiteSpace = "normal";
      n.style.overflow = "visible";
      n.style.textOverflow = "clip";
      n.style.lineHeight = "1.25";
    }
  });
}

function bankCategoryOf(card) {
  const marked = card.getAttribute("data-m58-bank-cat");
  if (marked) return marked;
  const text = card.textContent || "";
  if (text.indexOf("Cleaning") >= 0 || text.indexOf("\u6e05\u6d01") >= 0 || text.indexOf("Kitchen cleaning") >= 0 || text.indexOf("\u53a8\u623f\u6e05\u6d01") >= 0) return "cleaning";
  return "aircond";
}
function bankWant(label) {
  const key = (label || "").trim().toLowerCase();
  if (key === "aircond service" || label === "\u7a7a\u8c03\u670d\u52a1") return "aircond";
  if (key === "cleaning" || label === "\u6e05\u6d01") return "cleaning";
  if (key === "moving" || label === "\u642c\u5bb6") return "moving";
  if (key === "repairs" || label === "\u7ef4\u4fee") return "repairs";
  if (key === "rent & rooms" || label === "\u79df\u623f") return "rent";
  if (key === "cars" || label === "\u4e8c\u624b\u8f66") return "cars";
  if (key === "jobs" || label === "\u627e\u5de5\u4f5c") return "jobs";
  return "none";
}
// Round 24: category names in the image bank panel beside the full form / edit full form now show that category's existing pictures.
// Cleaning and Repairs use the panel's own cards. Moving, Rent and Jobs use the pictures the image bank already shows for them (same drawings and captions as ensureBankCategoryArt).
// Second-hand has no pictures in the image bank, so it is left as it is. Category names are never hidden.
function sideBankWant(label) {
  const key = (label || "").trim().toLowerCase();
  if (key === "rent" || label === "\u79df\u623f") return "rent";
  if (key === "second-hand" || label === "\u4e8c\u624b") return "second";
  return bankWant(label);
}
function showSideBankCategory(doc, api, rail, label) {
  const want = sideBankWant(label);
  if (want === "none" || want === "second") return false;
  const caps = [...doc.querySelectorAll(".ell")].filter((c) => /^(Technician at work|Chemical wash|Repair toolbox|Wall-mounted unit|Office aircond|Cleaning staff|\u6280\u5e08\u6e05\u6d17\u7a7a\u8c03|\u5ba2\u5385\u7a7a\u8c03\u5316\u5b66\u6e05\u6d17|\u7ef4\u4fee\u5de5\u5177\u7bb1|\u6302\u58c1\u5f0f\u7a7a\u8c03\u4e0e\u7a97\u6237|\u529e\u516c\u5ba4\u7a7a\u8c03|\u5bb6\u5ead\u6e05\u6d01\u4eba\u5458)$/.test((c.textContent || "").trim()));
  const cards = caps.map((c) => c.parentElement).filter((c) => c && c.querySelector("svg"));
  if (!cards.length) return false;
  const grid = cards[0].parentElement;
  if (!grid || !cards.every((c) => c.parentElement === grid)) return false;
  const zh = api.lang === "zh";
  const items = [...rail.children];
  const phone = rail.tagName === "SPAN" ? false : items[0] && items[0].tagName === "SPAN";
  items.forEach((it) => {
    const on = (it.textContent || "").replace(/\s+/g, " ").trim().toLowerCase() === (label || "").trim().toLowerCase();
    if (phone) {
      it.style.background = on ? "#FDECEB" : "#F3F3F3";
      it.style.color = on ? "#C1271E" : "#333";
      it.style.fontWeight = on ? "700" : "500";
    } else {
      it.style.borderLeftColor = on ? "#E02E24" : "transparent";
      it.style.background = on ? "#fff" : "transparent";
      it.style.fontWeight = on ? "700" : "500";
      it.style.color = on ? "#C1271E" : "#333";
    }
  });
  let extra = grid.querySelector("[data-m58-side-extra]");
  if (!extra) {
    extra = doc.createElement("div");
    extra.setAttribute("data-m58-side-extra", "1");
    extra.style.display = "contents";
    grid.appendChild(extra);
  }
  extra.innerHTML = "";
  const specs = {
    moving: [["movers", zh ? "\u4f4f\u5bb6\u548c\u529e\u516c\u5ba4\u642c\u5bb6" : "House & office moving"]],
    rent: [["surian-798", "Surian 798"], ["setia-798", "Setia 798"], ["studio-lrt", zh ? "\u5355\u95f4" : "Studio room"]],
    jobs: [["retail-ss2", zh ? "\u96f6\u552e\u5e97\u5458" : "Retail assistant"]],
  };
  const capOf = (c) => ((c.querySelector(".ell") || {}).textContent || "").trim();
  if (want === "aircond" || want === "cleaning" || want === "repairs") {
    cards.forEach((c) => {
      const cap = capOf(c);
      const isClean = /Cleaning staff|\u5bb6\u5ead\u6e05\u6d01\u4eba\u5458/.test(cap);
      const isRepair = /Repair toolbox|\u7ef4\u4fee\u5de5\u5177\u7bb1/.test(cap);
      let show = true;
      if (want === "cleaning") show = isClean;
      if (want === "repairs") show = isRepair;
      c.style.display = show ? "" : "none";
    });
    return true;
  }
  if (!specs[want]) return false;
  cards.forEach((c) => { c.style.display = "none"; });
  const template = cards[cards.length - 1];
  specs[want].forEach((sp) => {
    const card = template.cloneNode(true);
    card.style.display = "";
    const box = card.querySelector("div");
    if (box) {
      box.style.border = "1px solid #ECECEC";
      [...box.querySelectorAll("span")].forEach((n) => { if (/^\d+$/.test((n.textContent || "").trim())) n.remove(); });
    }
    const svg = photoSvg(sp[0]) || "";
    if (box && svg) {
      const old = box.querySelector("svg");
      if (old) old.outerHTML = svg;
    }
    const cap = card.querySelector(".ell");
    if (cap) cap.textContent = sp[1];
    extra.appendChild(card);
  });
  return true;
}
function ensureBankCategoryArt(doc, api) {
  if (!api || api.route !== "bank" || !doc.body) return;
  if (doc.body.getAttribute("data-m58-bank-art") === "1") return;
  const cards = bankCards(doc);
  if (!cards.length) return;
  const template = cards.find((c) => c.getAttribute("data-m58-bank-on") !== "1" && (c.getAttribute("style") || "").indexOf("outline") < 0) || cards[cards.length - 1];
  const host = cards[0].parentElement && cards[0].parentElement.parentElement;
  if (!template || !host) return;
  doc.body.setAttribute("data-m58-bank-art", "1");
  const zh = api.lang === "zh";
  const toolbox = cards.find((c) => (c.textContent || "").indexOf("Repair toolbox") >= 0 || (c.textContent || "").indexOf("\u7ef4\u4fee\u5de5\u5177\u7bb1") >= 0);
  const specs = [
    ["moving", "movers", zh ? "\u4f4f\u5bb6\u548c\u529e\u516c\u5ba4\u642c\u5bb6" : "House & office moving"],
    ["repairs", "", zh ? "\u7ef4\u4fee\u5de5\u5177\u7bb1" : "Repair toolbox"],
    ["rent", "surian-798", "Surian 798"],
    ["rent", "setia-798", "Setia 798"],
    ["rent", "studio-lrt", zh ? "\u5355\u95f4" : "Studio room"],
    ["cars", "myvi-2019", "Perodua Myvi 2019"],
    ["jobs", "retail-ss2", zh ? "\u96f6\u552e\u5e97\u5458" : "Retail assistant"]
  ];
  const grid = doc.createElement("div");
  grid.setAttribute("data-m58-bank-extra", "1");
  grid.style.cssText = "display:none;grid-template-columns:1fr 1fr;gap:8px;margin:8px 0 14px";
  specs.forEach((spec) => {
    const card = template.cloneNode(true);
    card.setAttribute("data-m58-bank-cat", spec[0]);
    card.setAttribute("data-m58-bank-on", "0");
    card.removeAttribute("data-m58-bank-order");
    card.style.outline = "none";
    card.style.display = "none";
    [...card.querySelectorAll("span")].forEach((n) => {
      const st = n.getAttribute("style") || "";
      if (st.indexOf("top:6px") >= 0 || (n.textContent || "").indexOf("AI") >= 0) n.remove();
    });
    const slot = card.querySelector("div");
    let svg = "";
    if (spec[1]) svg = photoSvg(spec[1]) || "";
    else if (toolbox && toolbox.querySelector("svg")) svg = toolbox.querySelector("svg").outerHTML;
    if (slot && svg) slot.innerHTML = svg;
    const caption = [...card.querySelectorAll("div")].find((n) => (n.getAttribute("style") || "").indexOf("font-size:11.5px") >= 0 || (n.getAttribute("style") || "").indexOf("font-size: 11.5px") >= 0);
    if (caption) caption.textContent = spec[2];
    const tags = [...card.children].find((n) => (n.getAttribute("style") || "").indexOf("flex-wrap") >= 0);
    if (tags) tags.innerHTML = "";
    grid.appendChild(card);
  });
  host.appendChild(grid);
}
function showBankExtraGrid(doc) {
  const grid = doc.querySelector("[data-m58-bank-extra]");
  if (!grid) return;
  const any = [...grid.children].some((c) => c.style.display !== "none");
  grid.style.display = any ? "grid" : "none";
}


function bankCategoryLabel(want, zh) {
  const en = { aircond: "Aircond service", cleaning: "Cleaning", moving: "Moving", repairs: "Repairs", rent: "Rent & rooms", cars: "Cars", jobs: "Jobs" };
  const cn = { aircond: "空调服务", cleaning: "清洁", moving: "搬家", repairs: "维修", rent: "租房", cars: "二手车", jobs: "找工作" };
  return (zh ? cn : en)[want] || "";
}
function paintBankRailChoice(doc, label) {
  const rail = [...doc.querySelectorAll("div")].find((n) => (n.getAttribute("style") || "").replace(/\s+/g, "").indexOf("width:104px") >= 0);
  if (!rail) return;
  [...rail.children].forEach((item) => {
    const on = !!label && (item.textContent || "").trim() === label;
    item.style.background = on ? "#fff" : "";
    item.style.color = on ? "#C1271E" : "#666";
    item.style.fontWeight = on ? "700" : "400";
    let bar = [...item.children].find((n) => ((n.getAttribute("style") || "").replace(/\s+/g, "").indexOf("width:3px") >= 0));
    if (on && !bar) {
      bar = doc.createElement("span");
      bar.style.cssText = "position:absolute;left:0;top:50%;margin-top:-10px;width:3px;height:20px;background:#E02E24;border-radius:2px";
      item.style.position = "relative";
      item.insertBefore(bar, item.firstChild);
    } else if (!on && bar) bar.remove();
  });
}
function bankSuggestedHeading(doc) {
  return [...doc.querySelectorAll("span")].find((n) => {
    const t = (n.textContent || "").trim();
    const orig = n.getAttribute("data-m58-bank-heading-orig") || "";
    return t === "Suggested for your words" || t === "根据你的描述推荐" || orig === "Suggested for your words" || orig === "根据你的描述推荐";
  });
}

function hideDuplicateBankSubgroup(doc, span) {
  const main = (span.textContent || "").trim();
  const mainRow = span.parentElement;
  const mainVisible = mainRow && getComputedStyle(mainRow).display !== "none";
  const stored = (doc.body && doc.body.getAttribute("data-m58-bank-want")) || "aircond";
  [...doc.querySelectorAll("span")].forEach((n) => {
    if (n === span) return;
    const st = (n.getAttribute("style") || "").replace(/\s+/g, "");
    if (st.indexOf("font-weight:800") < 0) return;
    const text = (n.textContent || "").trim();
    if (text !== "Cleaning" && text !== "清洁") return;
    const row = n.parentElement;
    if (!row) return;
    const duplicate = mainVisible && main === text;
    if (duplicate) {
      if (row.getAttribute("data-m58-dup-hid") !== "1") {
        row.setAttribute("data-m58-dup-prev", row.style.display || "");
        n.setAttribute("data-m58-dup-prev", n.style.display || "");
      }
      row.setAttribute("data-m58-dup-hid", "1");
      row.style.display = "none";
      n.style.display = "none";
    } else if (row.getAttribute("data-m58-dup-hid") === "1") {
      row.removeAttribute("data-m58-dup-hid");
      if (stored === "aircond") {
        row.style.display = row.getAttribute("data-m58-dup-prev") || "";
        n.style.display = n.getAttribute("data-m58-dup-prev") || "";
      }
    }
  });
}

function syncBankHeading(doc, api) {
  if (!api || api.route !== "bank" || !doc.body) return;
  const zh = api.lang === "zh";
  const span = bankSuggestedHeading(doc);
  if (!span) return;
  if (span.style.display === "none") span.style.display = "";
  if (!span.getAttribute("data-m58-bank-heading-orig")) span.setAttribute("data-m58-bank-heading-orig", (span.textContent || "").trim());
  const orig = span.getAttribute("data-m58-bank-heading-orig");
  const badge = span.parentElement && [...span.parentElement.children].find((n) => n !== span && /AI matched|AI 匹配/.test(n.textContent || ""));
  if (badge && !badge.getAttribute("data-m58-bank-badge-prev")) badge.setAttribute("data-m58-bank-badge-prev", badge.style.display || "");
  const input = doc.querySelector("input[data-m58-search]");
  const q = input ? (input.value || "").trim().toLowerCase() : "";
  let want = doc.body.getAttribute("data-m58-bank-want") || "aircond";
  if (q) {
    const cats = [];
    bankCards(doc).forEach((card) => {
      if (card.style.display === "none") return;
      const cat = bankCategoryOf(card);
      if (cats.indexOf(cat) < 0) cats.push(cat);
    });
    if (cats.length === 1) want = cats[0];
    else want = cats.length ? "mixed" : "none";
  }
  const suggested = want === "aircond";
  if (suggested) {
    span.textContent = orig;
    if (badge) badge.style.display = badge.getAttribute("data-m58-bank-badge-prev") || "";
    hideDuplicateBankSubgroup(doc, span);
    return;
  }
  if (badge) badge.style.display = "none";
  if (want === "mixed") span.textContent = zh ? "搜索结果" : "Search results";
  else if (want === "none" && q) span.textContent = zh ? "搜索结果" : "Search results";
  else if (want === "none") span.textContent = doc.body.getAttribute("data-m58-bank-label") || orig;
  else span.textContent = bankCategoryLabel(want, zh) || orig;
  hideDuplicateBankSubgroup(doc, span);
}
function syncBankSearchRail(doc, api) {
  if (!api || api.route !== "bank" || !doc.body) return;
  const zh = api.lang === "zh";
  const input = doc.querySelector("input[data-m58-search]");
  const q = input ? (input.value || "").trim() : "";
  if (!q) {
    const want = doc.body.getAttribute("data-m58-bank-want") || "aircond";
    const label = want === "none" ? "" : bankCategoryLabel(want, zh);
    if (want === "none") {
      const rail = [...doc.querySelectorAll("div")].find((n) => (n.getAttribute("style") || "").replace(/\s+/g, "").indexOf("width:104px") >= 0);
      const current = rail && [...rail.children].find((item) => item.style.fontWeight === "700" || [...item.children].some((n) => ((n.getAttribute("style") || "").replace(/\s+/g, "").indexOf("width:3px") >= 0)));
      paintBankRailChoice(doc, doc.body.getAttribute("data-m58-bank-label") || (current ? (current.textContent || "").trim() : ""));
    } else {
      paintBankRailChoice(doc, label);
    }
    syncBankHeading(doc, api);
    return;
  }
  const cats = [];
  bankCards(doc).forEach((card) => {
    if (card.style.display === "none") return;
    const cat = bankCategoryOf(card);
    if (cats.indexOf(cat) < 0) cats.push(cat);
  });
  if (cats.length === 1) paintBankRailChoice(doc, bankCategoryLabel(cats[0], zh));
  else paintBankRailChoice(doc, "");
  syncBankHeading(doc, api);
}

function filterBankCategory(doc, label, zh) {
  const want = bankWant(label);
  if (doc.body) { doc.body.setAttribute("data-m58-bank-want", want); doc.body.setAttribute("data-m58-bank-label", label); }
  const cards = bankCards(doc);
  let shown = 0;
  cards.forEach((c) => {
    const ok = want !== "none" && bankCategoryOf(c) === want;
    c.style.display = ok ? "" : "none";
    if (ok) shown += 1;
  });
  [...doc.querySelectorAll("div,span")].forEach((n) => {
    if (n.children.length) return;
    const t = (n.textContent || "").trim();
    if (t === "More aircond images" || t === "更多空调图片" || t === "Cleaning" || t === "清洁") {
      const rail = n.closest && [...doc.querySelectorAll("div")].find((r) => (r.getAttribute("style") || "").replace(/\s+/g, "").indexOf("width:104px") >= 0);
      if (rail && rail.contains(n)) return;
      if (n.hasAttribute("data-m58-bank-heading-orig")) return;
      n.style.display = want === "aircond" ? "" : "none";
      if (n.parentElement && (n.parentElement.textContent || "").trim() === t) n.parentElement.style.display = want === "aircond" ? "" : "none";
    }
  });
  showBankExtraGrid(doc);
  syncBankHeading(doc, { route: "bank", lang: zh ? "zh" : "en" });
  let note = doc.querySelector("[data-m58-bank-note]");
  if (!shown) {
    if (!note) {
      note = doc.createElement("div");
      note.setAttribute("data-m58-bank-note", "1");
      note.style.cssText = "padding:18px 8px;color:#666;font-size:13px;line-height:1.4";
      const grid = cards[0] && cards[0].parentElement;
      if (grid) grid.appendChild(note);
    }
    note.style.display = "";
    note.textContent = zh ? "这个分类暂时没有图库图片。" : "No stock photos in this category yet.";
  } else if (note) note.style.display = "none";
  const rail = [...doc.querySelectorAll("div")].find((n) => (n.getAttribute("style") || "").replace(/\s+/g, "").indexOf("width:104px") >= 0);
  if (!rail) return;
  [...rail.children].forEach((item) => {
    const on = (item.textContent || "").trim() === label;
    item.style.background = on ? "#fff" : "";
    item.style.color = on ? "#C1271E" : "#666";
    item.style.fontWeight = on ? "700" : "400";
    let bar = [...item.children].find((n) => ((n.getAttribute("style") || "").replace(/\s+/g, "").indexOf("width:3px") >= 0));
    if (on && !bar) {
      bar = doc.createElement("span");
      bar.style.cssText = "position:absolute;left:0;top:50%;margin-top:-10px;width:3px;height:20px;background:#E02E24;border-radius:2px";
      item.style.position = "relative";
      item.insertBefore(bar, item.firstChild);
    } else if (!on && bar) bar.remove();
  });
}
function handleBankClick(doc, api, e, zh) {
  if (api.route !== "bank") return false;
  const rail = [...doc.querySelectorAll("div")].find((n) => (n.getAttribute("style") || "").replace(/\s+/g, "").indexOf("width:104px") >= 0);
  if (rail) {
    let node = e.target;
    while (node && node !== rail) {
      if (node.parentElement === rail) {
        const search = doc.querySelector("input[data-m58-search]");
        if (search && (search.value || "").trim()) {
          search.value = "";
          search.dispatchEvent(new Event("input", { bubbles: true }));
        }
        filterBankCategory(doc, (node.textContent || "").trim(), zh);
        return true;
      }
      node = node.parentElement;
    }
  }
  const card = bankCards(doc).find((c) => c === e.target || c.contains(e.target));
  if (card) {
    const on = card.getAttribute("data-m58-bank-on") === "1";
    if (!on && bankSelected(doc).length >= 9) {
      api.toast(zh ? "最多可选 9 张" : "You can add up to 9 photos");
      return true;
    }
    card.setAttribute("data-m58-bank-on", on ? "0" : "1");
    if (!on) {
      const orders = bankSelected(doc).map((c) => Number(c.getAttribute("data-m58-bank-order") || 0));
      card.setAttribute("data-m58-bank-order", String((orders.length ? Math.max.apply(null, orders) : 0) + 1));
    }
    paintBankSelection(doc, zh);
    return true;
  }
  return false;
}
function handleProviderTab(doc, api, e) {
  if (api.route !== "provider") return false;
  const label = (e.target.textContent || "").trim();
  const tabs = { Services: "services", "服务项目": "services", Reviews: "reviews", "评价": "reviews", Photos: "photos", "照片": "photos", "图片": "photos", About: "about", "介绍": "about" };
  if (!tabs[label]) return false;
  const tab = e.target;
  const row = tab.parentElement;
  if (!row || row.children.length < 4) return false;
  const names = [...row.children].map((n) => (n.textContent || "").trim());
  if (names.indexOf("Services") < 0 && names.indexOf("服务项目") < 0) return false;
  const want = tabs[label];
  const heads = [...doc.querySelectorAll("div,span,h2")].filter((n) => n.children.length === 0);
  let target = null;
  if (want === "services") target = row;
  if (want === "photos") target = heads.find((n) => { const t = (n.textContent || "").trim(); return (t === "Photos" || t === "照片" || t === "图片") && n !== tab && !row.contains(n); });
  if (want === "reviews") target = heads.find((n) => { const t = (n.textContent || "").trim(); return t.indexOf("Reviews (") === 0 || t.indexOf("用户评价") === 0; });
  if (want === "about") target = heads.find((n) => { const t = (n.textContent || "").trim(); return (t === "About" || t === "商家介绍") && n !== tab; });
  [...row.children].forEach((n) => {
    const on = n === tab;
    n.style.color = on ? "#111" : "#777";
    n.style.fontWeight = on ? "800" : "400";
    let mark = [...n.children].find((c) => (c.getAttribute("style") || "").indexOf("height:3px") >= 0);
    if (on && !mark) {
      mark = doc.createElement("span");
      mark.style.cssText = "position:absolute;left:50%;bottom:0;transform:translateX(-50%);width:18px;height:3px;border-radius:2px;background:#E02E24";
      n.style.position = "relative";
      n.appendChild(mark);
    } else if (!on && mark) mark.remove();
  });
  if (target && target.scrollIntoView) target.scrollIntoView({ block: "start" });
  return true;
}


function unstickDraftBar(doc, api) {
  if (!api || api.route !== "draft") return;
  const bar = doc.querySelector(".fixedbar");
  if (!bar) return;
  bar.style.setProperty("position", "relative", "important");
  bar.style.setProperty("bottom", "auto", "important");
  bar.style.setProperty("left", "auto", "important");
  bar.style.setProperty("right", "auto", "important");
}

function rewriteAppWebsiteCopy(doc, api) {
  if (!api || api.variant !== "app") return;
  const map = {
    "Chats and booking requests. Same account as the app, so messages sync.": "Chats and booking requests.",
    "聊天和预约请求，与 App 同一账户，消息同步。": "聊天和预约请求。",
    "Chat and booking requests work on the website. No app needed. Never pay a deposit before the service.": "Chat and booking requests stay in Localoop. Never pay a deposit before the service.",
    "在网站上即可聊天和发送预约请求，无需安装 App。服务完成前请勿支付订金。": "聊天和预约请求都在本地圈内进行。服务完成前请勿支付订金。",
    "Use your phone number. It is the same account as the Localoop app.": "Use your phone number to log in or sign up.",
    "使用手机号登录，与本地圈 App 为同一账户。": "使用手机号登录或注册。",
    "Your saved listings, chats and bookings sync with the app.": "Your saved listings, chats and bookings stay with your account.",
    "收藏、聊天和预约与 App 同步。": "收藏、聊天和预约都保存在你的账户里。",
    "Pay on the website": "Payment methods",
    "在网站上付款": "付款方式",
    "Chat and book on the website": "Chat and book here",
    "在网站上聊天和预约": "在这里聊天和预约",
    "Message sellers and send booking requests without installing the app.": "Message sellers and send booking requests from this app.",
    "无需安装 App，也能联系卖家并发送预约请求。": "可以在这里联系卖家并发送预约请求。",
    "How do I log in on the website?": "How do I log in?",
    "如何在网站上登录？": "如何登录？",
    "Enter your phone number and the 6-digit code we send by SMS. It is the same account as the Localoop app, so your listings, chats and bookings are there too.": "Enter your phone number and the 6-digit code we send by SMS. Your listings, chats and bookings stay with that account.",
    "输入手机号和我们通过短信发送的 6 位验证码。与本地圈 App 为同一账户，您的信息、聊天和预约都会同步。": "输入手机号和我们通过短信发送的 6 位验证码。您的信息、聊天和预约都会保存在这个账户里。",
    "Can I chat or book on the website without the app?": "Can I chat or book here?",
    "不装 App 能在网站上聊天或预约吗？": "可以在这里聊天或预约吗？",
    "+60 12-345 6789 · same account as the app": "+60 12-345 6789 · phone verified",
    "+60 12-345 6789 · 与 App 同一账户": "+60 12-345 6789 · 手机已验证",
    "localoop.example/m/coolserve": api.lang === "zh" ? "示例小程序链接" : "Sample mini app link"
  };
  const walk = doc.createTreeWalker(doc.body, NodeFilter.SHOW_TEXT);
  let node;
  while ((node = walk.nextNode())) {
    const t = (node.textContent || "").trim();
    if (map[t]) node.textContent = map[t];
  }
}


function dashboardStatusOf(card) {
  const badges = [...card.querySelectorAll("*")].filter((el) => el.children.length === 0).map((el) => (el.textContent || "").trim());
  if (badges.indexOf("Expired") >= 0 || badges.indexOf("已过期") >= 0) return "expired";
  if (badges.indexOf("Paused") >= 0 || badges.indexOf("已暂停") >= 0) return "paused";
  if (badges.indexOf("In review") >= 0 || badges.indexOf("审核中") >= 0) return "review";
  if (badges.indexOf("Active") >= 0 || badges.indexOf("展示中") >= 0) return "active";
  return "";
}
function applyDashboardFilter(doc, want) {
  const tab = [...doc.querySelectorAll("span")].find((c) => /^(All|全部)(\s|\d)/.test(((c.textContent || "") + "").replace(/\s+/g, " ").trim()) && c.parentElement && c.parentElement.children && c.parentElement.children.length >= 4);
  if (!tab) return;
  const row = tab.parentElement;
  [...row.children].forEach((c) => {
    const label = (c.textContent || "").trim();
    const key = /^All|^全部/.test(label) ? "all" : /Active|展示中/.test(label) ? "active" : /review|审核中/.test(label) ? "review" : /Paused|已暂停/.test(label) ? "paused" : /Expired|已过期/.test(label) ? "expired" : "";
    const on = key === want;
    c.style.color = on ? "#E02E24" : "#333";
    c.style.fontWeight = on ? "800" : "500";
    const mark = c.querySelector(":scope > i");
    if (mark) mark.style.display = on ? "" : "none";
    else if (on) {
      const bar = doc.createElement("i");
      bar.style.cssText = "position:absolute;left:0;right:0;bottom:0;height:3px;border-radius:2px;background:#E02E24";
      c.appendChild(bar);
    }
  });
  const section = row.parentElement && row.parentElement.parentElement;
  if (!section) return;
  const summary = section.children[1];
  if (summary && summary.querySelector("[data-m58-id]")) summary.style.display = want === "all" ? "" : "none";
  const cards = [...section.children].filter((c) => c !== row.parentElement && /Edit|View|Boost|编辑|查看|推广/.test(c.textContent || "") && dashboardStatusOf(c));
  let shown = 0;
  cards.forEach((card) => {
    const status = dashboardStatusOf(card);
    const show = want === "all" || status === want;
    if (!show) card.style.display = "none";
    else if ((card.getAttribute("style") || "").includes("grid-template-columns")) card.style.display = "grid";
    else card.style.display = "";
    if (show) shown++;
  });
  let empty = section.querySelector("[data-m58-dash-empty]");
  if (!shown) {
    if (!empty) {
      empty = doc.createElement("div");
      empty.setAttribute("data-m58-dash-empty", "1");
      empty.style.cssText = "padding:18px 4px 8px;font-size:13px;color:#666;text-align:center";
      section.appendChild(empty);
    }
    const zh = /全部/.test(tab.textContent || "");
    empty.textContent = want === "expired" ? (zh ? "没有已过期的信息" : "No expired listings") : (zh ? "这个状态下没有信息" : "No listings in this status");
    empty.style.display = "";
  } else if (empty) {
    empty.style.display = "none";
  }
}

function handleCopySampleLink(doc, api, e) {
  if (!api || api.variant !== "app") return false;
  let el = e.target;
  for (let i = 0; i < 4 && el && el !== doc.body; i++) {
    const label = (el.textContent || "").replace(/\s+/g, " ").trim();
    if (label === "Copy link" || label === "复制链接") {
      api.toast(api.lang === "zh" ? "这是示例小程序链接，没有公开地址。" : "This is a sample mini app link. There is no public address.");
      return true;
    }
    el = el.parentElement;
  }
  return false;
}

function handleDashboardTab(doc, api, e) {
  if (!api || api.route !== "dashboard") return false;
  const map = {"All":"all","全部":"all","Active":"active","展示中":"active","In review":"review","审核中":"review","Paused":"paused","已暂停":"paused","Expired":"expired","已过期":"expired"};
  let el = e.target;
  for (let i = 0; i < 6 && el && el !== doc.body; i++) {
    const label = ((el.textContent || "") + "").replace(/\s+/g, " ").trim();
    let want = "";
    for (const key of Object.keys(map)) {
      if (label === key || label.indexOf(key + " ") === 0) want = map[key];
    }
    if (want) {
      let row = el;
      for (let j = 0; j < 5 && row; j++) {
        const kids = row.children ? [...row.children] : [];
        const labels = kids.map((c) => ((c.textContent || "") + "").replace(/\s+/g, " ").trim());
        const hasAll = labels.some((l) => /^All\b|^全部/.test(l));
        const hasActive = labels.some((l) => /Active|展示中/.test(l));
        if (kids.length >= 4 && hasAll && hasActive) {
          if (e && e.preventDefault) e.preventDefault();
          if (e && e.stopPropagation) e.stopPropagation();
          applyDashboardFilter(doc, want);
          return true;
        }
        row = row.parentElement;
      }
      // Status pill on a listing card: filter the list, do not open the listing.
      if (label === "Active" || label === "In review" || label === "Paused" || label === "Expired" ||
          label === "展示中" || label === "审核中" || label === "已暂停" || label === "已过期") {
        if (e && e.preventDefault) e.preventDefault();
        if (e && e.stopPropagation) e.stopPropagation();
        applyDashboardFilter(doc, want);
        return true;
      }
    }
    el = el.parentElement;
  }
  return false;
}
function fitDashboardTabs(doc, api) {
  if (!api || api.route !== "dashboard") return;
  [...doc.querySelectorAll("div")].forEach((el) => {
    const text = (el.textContent || "").replace(/\s+/g, " ");
    const hasExpired = text.indexOf("Expired") >= 0 || text.indexOf("已过期") >= 0;
    const hasAll = text.indexOf("All") >= 0 || text.indexOf("全部") >= 0;
    if (!hasExpired || !hasAll || el.children.length < 5) return;
    const st = (el.getAttribute("style") || "").replace(/\s+/g, "");
    if (st.indexOf("display:flex") < 0) return;
    if (el.scrollWidth > el.clientWidth + 1) {
      el.style.flexWrap = "wrap";
      el.style.overflowX = "visible";
      el.style.overflowY = "visible";
      el.style.rowGap = "8px";
      el.style.gap = "8px 16px";
    }
  });
}

function hideExpiredAppPromo(doc, api) {
  if (!api || api.route !== "expired" || api.variant !== "app") return;
  [...doc.querySelectorAll("div")].forEach((n) => {
    const text = (n.textContent || "").replace(/\s+/g, " ").trim();
    const st = (n.getAttribute("style") || "").replace(/\s+/g, "");
    if (st.indexOf("background:#FFF5F4") >= 0 && (text.indexOf("Open in app") >= 0 || text.indexOf("在 App 中打开") >= 0) && text.length < 120) {
      n.style.setProperty("display", "none", "important");
    }
  });
  [...doc.querySelectorAll("div.btn, div")].forEach((n) => {
    const text = (n.textContent || "").trim();
    if (text === "Open app" || text === "打开 App") {
      n.style.setProperty("display", "none", "important");
    }
  });
  [...doc.querySelectorAll("div.ell")].forEach((n) => {
    const text = (n.textContent || "").trim();
    if (text.indexOf("This provider is still active") === 0 || text.indexOf("该商家仍在营业") === 0) {
      n.style.whiteSpace = "normal";
      n.style.overflow = "visible";
      n.style.textOverflow = "clip";
      n.style.lineHeight = "1.35";
    }
  });
}

function hideAppBrowserChrome(doc, api) {
  if (!api || api.variant !== "app") return;
  [...doc.querySelectorAll("div")].forEach((n) => {
    const st = (n.getAttribute("style") || "").replace(/\s+/g, "");
    const text = (n.textContent || "").trim();
    if (st.indexOf("height:40px") >= 0 && st.indexOf("background:#EFEFF1") >= 0 && text.indexOf("localoop.example") >= 0) {
      n.style.setProperty("display", "none", "important");
    }
  });
}
function installBankSearch(doc, api) {
  if (!api || api.route !== "bank") return;
  const hint = [...doc.querySelectorAll("span")].find((n) => {
    const t = (n.textContent || "").trim();
    return t.indexOf("Search stock photos") === 0 || t.indexOf("搜索图库图片") === 0;
  });
  if (!hint || hint.dataset.m58Search === "1") return;
  const input = doc.createElement("input");
  input.type = "search";
  input.className = "m58";
  input.dataset.m58Search = "1";
  input.placeholder = (hint.textContent || "").trim();
  input.setAttribute("aria-label", input.placeholder);
  input.style.cssText = "flex:1;border:0;outline:0;background:transparent;font-size:13.5px;color:#222;min-width:0";
  hint.replaceWith(input);
  const apply = () => {
    const q = (input.value || "").trim().toLowerCase();
    const cards = bankCards(doc);
    let shown = 0;
    const want = (doc.body && doc.body.getAttribute("data-m58-bank-want")) || "aircond";
    cards.forEach((card) => {
      const text = (card.textContent || "").toLowerCase();
      const extra = card.getAttribute("data-m58-bank-cat");
      let ok;
      if (q) ok = text.indexOf(q) >= 0;
      else if (extra) ok = extra === want;
      else ok = want !== "none" && bankCategoryOf(card) === want;
      card.style.display = ok ? "" : "none";
      if (ok) shown += 1;
    });
    showBankExtraGrid(doc);
    let note = doc.querySelector("[data-m58-bank-search-note]");
    if (q && !shown) {
      if (!note) {
        note = doc.createElement("div");
        note.setAttribute("data-m58-bank-search-note", "1");
        note.style.cssText = "padding:18px 8px;color:#666;font-size:13px;line-height:1.4";
        const grid = cards[0] && cards[0].parentElement;
        if (grid) grid.appendChild(note);
      }
      note.style.display = "";
      note.textContent = api.lang === "zh" ? "没有匹配的图库图片。" : "No matching stock photos.";
    } else if (note) note.style.display = "none";
    const grid = cards[0] && cards[0].parentElement;
    const host = grid && grid.parentElement;
    if (host) {
      const kids = [...host.children];
      kids.forEach((node, idx) => {
        const t = (node.textContent || "").trim();
        const heading = t === "More aircond images" || t === "更多空调图片" || t === "Cleaning" || t === "清洁" || t.indexOf("Suggested for your words") === 0 || t.indexOf("根据你的描述推荐") === 0 || !!node.querySelector("[data-m58-bank-heading-orig]");
        if (!heading) return;
        if (!q) {
          if (node.getAttribute("data-m58-search-hid") === "1") {
            node.style.display = node.getAttribute("data-m58-search-prev") || "";
            node.removeAttribute("data-m58-search-hid");
          }
          return;
        }
        let next = kids[idx + 1];
        let visible = 0;
        if (next) {
          [...next.querySelectorAll("div")].forEach((c) => {
            if (cards.indexOf(c) >= 0 && c.style.display !== "none") visible += 1;
          });
        }
        const extraGrid = doc.querySelector("[data-m58-bank-extra]");
        if (extraGrid && node.querySelector("[data-m58-bank-heading-orig]")) {
          [...extraGrid.children].forEach((c) => {
            if (c.style.display !== "none") visible += 1;
          });
        }
        if (!visible) {
          if (node.getAttribute("data-m58-search-hid") !== "1") node.setAttribute("data-m58-search-prev", node.style.display || "");
          node.setAttribute("data-m58-search-hid", "1");
          node.style.display = "none";
        } else if (node.getAttribute("data-m58-search-hid") === "1") {
          node.style.display = node.getAttribute("data-m58-search-prev") || "";
          node.removeAttribute("data-m58-search-hid");
        }
      });
    }
  };
  input.addEventListener("input", () => { apply(); syncBankSearchRail(doc, api); });
  input.addEventListener("click", (e) => e.stopPropagation());
}

// Messages filter tabs: All / Chats / Booking requests / Unread (EN + ZH).
function handleMessageTabs(doc, api, e) {
  if (api.route !== "messages" || !e.target || !e.target.closest) return false;
  let tab = e.target.closest(".m58-msg-tabs > span");
  // Real finger taps on this WebView can report the tab row itself as the target.
  if (!tab) {
    const rowHit = e.target.closest(".m58-msg-tabs");
    if (!rowHit || typeof e.clientX !== "number") return false;
    tab = [...rowHit.children].find((c) => {
      const r = c.getBoundingClientRect();
      return e.clientX >= r.left - 6 && e.clientX <= r.right + 6;
    }) || null;
  }
  if (!tab) return false;
  const label = (ownText(tab) || tab.textContent || "").replace(/\s+/g, " ").trim().toLowerCase();
  let want = "all";
  if (/^(chats|聊天)/.test(label)) want = "chats";
  else if (/^(booking requests|预约请求)/.test(label)) want = "booking";
  else if (/^(unread|未读)/.test(label)) want = "unread";
  const tabs = [...tab.parentElement.children];
  let bar = tab.parentElement.querySelector("i");
  if (!bar) {
    bar = doc.createElement("i");
    bar.setAttribute("style", "position:absolute;left:0;right:0;bottom:0;height:3px;border-radius:2px;background:#E02E24");
  }
  tabs.forEach((t) => {
    const on = t === tab;
    t.style.color = on ? "#E02E24" : "#333";
    t.style.fontWeight = on ? "800" : "500";
  });
  tab.appendChild(bar);
  if (doc.body) doc.body.setAttribute("data-m58-msg-tab", want);
  doc.querySelectorAll("[data-m58-thread]").forEach((row) => {
    const tags = [...row.querySelectorAll("span")].map((s) => (s.textContent || "").trim());
    const booking = tags.some((t) => t === "Booking" || t === "预约");
    const unread = [...row.querySelectorAll("span")].some((s) => /^\d+$/.test((s.textContent || "").trim()) && /224, 46, 36|#E02E24/i.test(s.getAttribute("style") || ""));
    let show = true;
    if (want === "chats") show = !booking;
    else if (want === "booking") show = booking;
    else if (want === "unread") show = unread;
    row.style.display = show ? "" : "none";
  });
  applyMessageSearch(doc);
  // Keep the open conversation on a thread that is still visible in this filter.
  const rows = [...doc.querySelectorAll("[data-m58-thread]")];
  const active = rows.find((r) => r.getAttribute("data-m58-thread") === (state.activeThread || "coolserve"));
  if (!active || active.style.display === "none") {
    const first = rows.find((r) => r.style.display !== "none");
    if (first) openThread(api, doc, first.getAttribute("data-m58-thread"), false);
  }
  return true;
}

function installMessageSearch(doc, api) {
  if (api.route !== "messages") return;
  const label = [...doc.querySelectorAll("span")].find((s) => /^(Search messages|搜索消息)$/.test((s.textContent || "").trim()));
  if (!label || label.getAttribute("data-m58-msg-search") === "1") return;
  const input = doc.createElement("input");
  input.type = "search";
  input.setAttribute("data-m58-msg-search", "1");
  input.placeholder = (label.textContent || "").trim();
  input.setAttribute("style", "border:0;outline:0;background:transparent;font-size:12.5px;color:#333;flex:1;min-width:0;margin-left:8px;padding:0");
  label.replaceWith(input);
  input.addEventListener("click", (e) => e.stopPropagation());
  input.addEventListener("input", () => {
    applyMessageSearch(doc);
    const rows = [...doc.querySelectorAll("[data-m58-thread]")];
    const active = rows.find((r) => r.getAttribute("data-m58-thread") === (state.activeThread || "coolserve"));
    if (!active || active.style.display === "none") {
      const first = rows.find((r) => r.style.display !== "none");
      if (first) openThread(api, doc, first.getAttribute("data-m58-thread"), false);
    }
  });
}
function applyMessageSearch(doc) {
  const input = doc.querySelector("input[data-m58-msg-search]");
  const q = ((input && input.value) || "").replace(/\s+/g, " ").trim().toLowerCase();
  const want = (doc.body && doc.body.getAttribute("data-m58-msg-tab")) || "all";
  doc.querySelectorAll("[data-m58-thread]").forEach((row) => {
    const tags = [...row.querySelectorAll("span")].map((s) => (s.textContent || "").trim());
    const booking = tags.some((t) => t === "Booking" || t === "预约");
    const unread = [...row.querySelectorAll("span")].some((s) => /^\d+$/.test((s.textContent || "").trim()) && /224, 46, 36|#E02E24/i.test(s.getAttribute("style") || ""));
    let show = true;
    if (want === "chats") show = !booking;
    else if (want === "booking") show = booking;
    else if (want === "unread") show = unread;
    if (show && q) show = (row.textContent || "").toLowerCase().indexOf(q) >= 0;
    row.style.display = show ? "" : "none";
  });
}

function installHelpSearch(doc, api) {
  if (api.route !== "help") return;
  let input = doc.querySelector("input[data-m58-help-search]");
  if (!input) {
    const stolen = [...doc.querySelectorAll("input")].find((el) => /help|帮助/i.test(el.placeholder || el.value || "") && el.getAttribute("data-m58") === "q");
    if (stolen) {
      stolen.setAttribute("data-m58-help-search", "1");
      stolen.removeAttribute("data-m58");
      stolen.type = "search";
      input = stolen;
    }
  }
  if (!input) {
    const label = [...doc.querySelectorAll("div,span")].find((s) => /^(Search help articles|搜索帮助文章|搜索帮助)$/.test((s.textContent || "").trim()) && s.children.length === 0);
    if (!label) return;
    input = doc.createElement("input");
    input.type = "search";
    input.setAttribute("data-m58-help-search", "1");
    input.placeholder = (label.textContent || "").trim();
    input.setAttribute("style", "border:0;outline:0;background:transparent;font-size:14px;color:#333;flex:1;min-width:0;padding:0");
    label.replaceWith(input);
  }
  const run = () => applyHelpSearch(doc);
  if (input.getAttribute("data-m58-help-bound") !== "1") {
    input.setAttribute("data-m58-help-bound", "1");
    input.addEventListener("input", run);
    input.addEventListener("click", (e) => e.stopPropagation());
  }
  const btn = [...doc.querySelectorAll("div,span,button")].find((s) => /^(Search|搜索)$/.test((s.textContent || "").trim()) && s.children.length === 0 && s.getBoundingClientRect && Math.abs(s.getBoundingClientRect().top - input.getBoundingClientRect().top) < 40);
  if (btn) btn.addEventListener("click", (e) => { e.stopPropagation(); run(); });
}
function applyHelpSearch(doc) {
  const input = doc.querySelector("input[data-m58-help-search]");
  const q = ((input && input.value) || "").replace(/\s+/g, " ").trim().toLowerCase();
  const nodes = [...doc.querySelectorAll("div,span")].filter((el) => {
    if (el.querySelector("input")) return false;
    const t = (el.textContent || "").replace(/\s+/g, " ").trim();
    if (!t || t.length > 280) return false;
    // candidate rows: popular chips, topic cards, FAQ questions, article links
    const st = el.getAttribute("style") || "";
    const chip = /border-radius/.test(st) && t.length < 40;
    const faq = /[?？]$/.test(t) && t.length < 90;
    const card = faq || (el.children.length >= 1 && el.children.length <= 6 && t.length < 180 && /Account|Posting|Chat|Business|Boost|Safety|账户|发布|聊天|商家|推广|安全|How do|Can I|What |Do boosts|Why does|Log in|Post a|Send a|Change language|List your|Get verified|Use /.test(t));
    const article = el.parentElement && /border-bottom/.test(el.parentElement.getAttribute("style") || "") && /space-between/.test(el.parentElement.getAttribute("style") || "") && t.length < 80;
    return chip || card || article;
  });
  nodes.forEach((el) => {
    const row = el.parentElement && /border-bottom/.test(el.parentElement.getAttribute("style") || "") ? el.parentElement : el;
    if (!q) { row.style.display = ""; return; }
    const t = (row.textContent || "").toLowerCase();
    row.style.display = t.indexOf(q) >= 0 ? "" : "none";
  });
}

function hubOpen(api, el) {
  const zh = api.lang === "zh";
  let box = el;
  for (let i = 0; i < 6 && box; i++) {
    if ((box.textContent || "").replace(/\s+/g, " ").trim().length > 30) break;
    box = box.parentElement;
  }
  const txt = ((box && box.textContent) || "").replace(/\s+/g, " ").trim();
  if (/coolserve/i.test(txt)) { api.go("/mini/coolserve"); return; }
  const name = txt.split(/\s\d\.\d/)[0].replace(/\s*(Open|打开)$/, "").trim();
  api.sheet({
    title: zh ? "小程序（测试）" : "Mini app (test)",
    body: zh ? "目前只有 CoolServe 的小程序。" + (name ? "这里不会打开 " + name + " 的小程序。" : "") : "Only the CoolServe mini app is available for now." + (name ? " It does not open the mini app for " + name + "." : ""),
    actions: [{ label: zh ? "关闭" : "Close", primary: true }],
  });
}

function homeMiniApps(doc, el) {
  // Home feed tab Mini apps / 小程序 filters the feed.
  // The desktop header link and the Mini apps promo card open the existing mini-apps hub.
  const top = el.getBoundingClientRect ? el.getBoundingClientRect().top : 999;
  let promo = false;
  let n = el;
  for (let i = 0; i < 5 && n; i++, n = n.parentElement) {
    const txt = (n.textContent || "").replace(/\s+/g, " ");
    if (/book & chat|预约/i.test(txt) && /mini apps|小程序/i.test(txt) && txt.trim().length < 80) { promo = true; break; }
  }
  if (top < 120 || promo) { apiGoMini(el); return; }
  filterFeed(doc, "mini");
}
function apiGoMini(el) {
  const zh = (el.ownerDocument.documentElement.lang || "").toLowerCase().startsWith("zh") || /[\u4e00-\u9fff]/.test(el.ownerDocument.body.innerText.slice(0, 400));
  const path = (zh ? "/zh" : "") + "/mini";
  // Use the app router when present so language prefix stays consistent.
  if (window.__M58 && typeof window.__M58.go === "function") window.__M58.go("/mini");
  else location.href = path;
}


// Round 22: business setup photos. The x removes that photo and the existing count follows. Camera / Upload adds the chosen file itself.
function stepsBizState() {
  if (!state.stepsBiz) state.stepsBiz = { removed: [], added: [], listingRemoved: [], ssm: null };
  const b = state.stepsBiz;
  b.removed = b.removed || []; b.added = b.added || []; b.listingRemoved = b.listingRemoved || [];
  return b;
}
function stepsRows(doc) {
  const heads = [...doc.querySelectorAll("span, div")].filter((e) => e.children.length === 0);
  const bizHead = heads.find((e) => /^(Business photos|商家照片)$/.test((e.textContent || "").trim()));
  const listHead = heads.find((e) => /^(Your photos|您的照片)$/.test((e.textContent || "").trim()));
  const bizRow = bizHead && bizHead.parentElement ? bizHead.parentElement.nextElementSibling : null;
  const listRow = listHead ? listHead.nextElementSibling : null;
  const count = bizHead && bizHead.parentElement ? bizHead.parentElement.children[1] : null;
  return { bizRow, listRow, count };
}
function stepsPhotoTiles(row) {
  if (!row) return [];
  return [...row.children].filter((c) => /position:relative/.test((c.getAttribute("style") || "").replace(/\s/g, "")) && !c.hasAttribute("data-m58-biz-add"));
}
function stepsCameraTile(row) {
  if (!row) return null;
  return [...row.children].find((c) => /Camera \/ Upload|拍照 \/ 上传/.test(c.textContent || "")) || null;
}
function stepsCoverBadge(tile, doc) {
  return [...tile.children].find((c) => /^(Cover|封面)$/.test((c.textContent || "").trim())) || null;
}
function applyStepsPhotos(doc) {
  const b = stepsBizState();
  const { bizRow, listRow, count } = stepsRows(doc);
  if (bizRow) {
    const tiles = [...bizRow.children].filter((c) => /position:relative/.test((c.getAttribute("style") || "").replace(/\s/g, "")) && !c.hasAttribute("data-m58-biz-add") && !c.hasAttribute("data-m58-biz-orig"));
    tiles.forEach((t, i) => { t.setAttribute("data-m58-biz-orig", String(i)); });
    const orig = [...bizRow.querySelectorAll("[data-m58-biz-orig]")];
    orig.forEach((t) => { if (b.removed.includes(Number(t.getAttribute("data-m58-biz-orig")))) t.remove(); });
    bizRow.querySelectorAll("[data-m58-biz-add]").forEach((t) => t.remove());
    const cam = stepsCameraTile(bizRow);
    const sample = [...bizRow.querySelectorAll("[data-m58-biz-orig]")][0] || cam;
    b.added.forEach((src, i) => {
      const tile = doc.createElement("div");
      tile.setAttribute("data-m58-biz-add", String(i));
      const ref = [...bizRow.querySelectorAll("[data-m58-biz-orig]")][0];
      const w = ref ? ref.style.width : (cam ? cam.style.width : "150px");
      const h = ref ? ref.style.height : (cam ? cam.style.height : "110px");
      tile.setAttribute("style", "position:relative;width:" + w + ";height:" + h + ";border-radius:10px;overflow:hidden;flex:none;border:1px solid #ECECEC");
      const img = doc.createElement("img");
      img.src = src;
      img.alt = "";
      img.style.cssText = "width:100%;height:100%;object-fit:cover;display:block";
      tile.appendChild(img);
      const mark = doc.createElement("span");
      mark.setAttribute("style", "position:absolute;right:5px;top:5px;width:18px;height:18px;border-radius:9px;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center");
      mark.innerHTML = '<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" style="flex:none;display:block"><path d="M6 6l12 12M18 6L6 18"/></svg>';
      tile.appendChild(mark);
      bizRow.insertBefore(tile, cam || null);
    });
    const left = [...bizRow.children].filter((c) => /position:relative/.test((c.getAttribute("style") || "").replace(/\s/g, "")));
    if (left.length && !left.some((t) => stepsCoverBadge(t, doc))) {
      const donor = orig.concat([...bizRow.querySelectorAll("[data-m58-biz-add]")]);
      const badge = doc.createElement("span");
      badge.setAttribute("style", "position:absolute;left:6px;bottom:6px;background:#E02E24;color:#fff;font-size:10.5px;font-weight:700;padding:1px 6px;border-radius:4px");
      badge.textContent = [...doc.querySelectorAll("span")].some((e) => (e.textContent || "").trim() === "商家照片") ? "封面" : "Cover";
      left[0].appendChild(badge);
    }
    if (count && /^\d+\/\d+$/.test((count.textContent || "").trim())) {
      const total = (count.textContent || "").trim().split("/")[1];
      count.textContent = left.length + "/" + total;
    }
    if (cam) cam.style.display = left.length >= 6 ? "none" : "";
  }
  if (listRow) {
    [...listRow.children].forEach((t, i) => { if (!t.hasAttribute("data-m58-list-orig")) t.setAttribute("data-m58-list-orig", String(i)); });
    [...listRow.querySelectorAll("[data-m58-list-orig]")].forEach((t) => { if (b.listingRemoved.includes(Number(t.getAttribute("data-m58-list-orig")))) t.remove(); });
  }
  if (b.ssm) applySsmUploaded(doc, b.ssm);
}
function applySsmUploaded(doc, ssm) {
  const labels = [...doc.querySelectorAll("div")].filter((e) => /^(Upload SSM certificate|上传 SSM 证书)$/.test((e.textContent || "").trim()));
  const label = labels[labels.length - 1];
  const box = label ? label.parentElement : doc.querySelector("[data-m58-ssm]");
  if (!box) return;
  const zh = /[\u4e00-\u9fff]/.test(doc.body.textContent || "") && /上传 SSM 证书|SSM 注册证书/.test(doc.body.textContent || "");
  const icName = [...doc.querySelectorAll("div.ell, div")].find((e) => e.children.length === 0 && /^(ic-front\.jpg|身份证正面\.jpg)$/.test((e.textContent || "").trim()));
  const icCard = icName ? icName.parentElement.parentElement : null;
  if (!icCard) return;
  const card = icCard.cloneNode(true);
  card.setAttribute("data-m58-ssm", "1");
  const names = [...card.querySelectorAll("div")].filter((e) => e.children.length === 0 && /^(ic-front\.jpg|身份证正面\.jpg)$/.test((e.textContent || "").trim()));
  names.forEach((n) => { n.textContent = ssm.name; });
  if (!(ssm.data && /^image\//.test(ssm.type || ""))) {
    // A PDF cannot be previewed here. Remove the copied IC drawing so no document picture is invented; keep the existing uploaded badge and filename.
    const drawing = card.firstElementChild && card.firstElementChild.firstElementChild;
    if (drawing && drawing.tagName === "DIV") drawing.remove();
  }
  if (ssm.data && /^image\//.test(ssm.type || "")) {
    const preview = card.firstElementChild;
    const drawing = preview && preview.firstElementChild;
    if (drawing && drawing.tagName === "DIV") {
      const img = doc.createElement("img");
      img.src = ssm.data;
      img.alt = "";
      img.style.cssText = "max-width:80%;max-height:90px;object-fit:contain;display:block;border-radius:6px";
      drawing.replaceWith(img);
    }
  }
  box.replaceWith(card);
}
function stepsChooseBizPhoto(api, doc) {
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
        const b = stepsBizState();
        b.added.push(canvas.toDataURL("image/jpeg", 0.72));
        save();
        applyStepsPhotos(doc);
        api.toast(api.lang === "zh" ? "照片已加上（只存在这台浏览器）" : "Photo added (kept in this browser only)");
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  };
  input.click();
}


// Round 22: the x on a tagged photo in the post flow and Edit listing is a remove control.
function taggedHead(doc) {
  return [...doc.querySelectorAll("span")].find((e) => /^(AI tagged your photos|AI 已为照片添加标签)$/.test((e.textContent || "").trim())) || null;
}
function applyTaggedRemovals(doc, api) {
  const head = taggedHead(doc);
  if (!head || !head.parentElement) return;
  const row = head.parentElement.nextElementSibling;
  if (!row) return;
  const key = api.route === "edit" ? "edit" : "post";
  if (!state.taggedRemoved) state.taggedRemoved = {};
  const gone = state.taggedRemoved[key] || [];
  [...row.children].forEach((slot, i) => { if (!slot.hasAttribute("data-m58-tag-orig") && !slot.hasAttribute("data-m58-upload")) slot.setAttribute("data-m58-tag-orig", String(i)); });
  [...row.children].forEach((slot) => {
    if (slot.hasAttribute("data-m58-tag-orig") && gone.includes(Number(slot.getAttribute("data-m58-tag-orig")))) slot.remove();
  });
  const slots = [...row.children].filter((c) => c.querySelector("div[style*='position:relative']") || /position:relative/.test(c.getAttribute("style") || ""));
  const hasCover = slots.some((c) => [...c.querySelectorAll("span")].some((x) => /^(Cover|封面)$/.test((x.textContent || "").trim())));
  if (slots.length && !hasCover) {
    const box = slots[0].firstElementChild || slots[0];
    const badge = doc.createElement("span");
    badge.setAttribute("style", "position:absolute;left:6px;bottom:6px;background:#E02E24;color:#fff;font-size:10.5px;font-weight:700;padding:1px 6px;border-radius:4px");
    badge.textContent = /为照片添加标签/.test(head.textContent || "") ? "封面" : "Cover";
    box.appendChild(badge);
  }
  // Round 32: a tapped photo tag is removed and stays removed on reload.
  [...row.children].forEach((slot) => {
    const goneTags = (state.photoTagsRemoved || {})[key] || [];
    const idx = slot.getAttribute("data-m58-tag-orig");
    if (idx === null) return;
    [...slot.querySelectorAll("span")].forEach((t) => {
      const st = (t.getAttribute("style") || "").replace(/\s/g, "");
      if (/border-radius:10px/.test(st) && goneTags.includes(idx + ":" + (t.textContent || "").trim())) t.remove();
    });
  });
  const count = head.parentElement.children[1];
  if (count && /^\d+\/\d+/.test((count.textContent || "").trim())) {
    count.textContent = (count.textContent || "").replace(/^\s*\d+/, String(slots.length));
  }
}

export function wire(doc, api) {
  paintMineBookings(doc, api);
  paintMineRecent(doc, api);
  // Round 28: an unknown /l/<id> address left the base CoolServe listing on screen. Show the existing
  // "View (test)" no-listing-page sheet instead, and do not leave the CoolServe listing visible behind it.
  if (api.route === "detail") {
    const unknownId = (api.path.match(/^\/l\/([^/?#]+)/) || [])[1];
    if (unknownId && !viewOf(decodeURIComponent(unknownId))) {
      const zh = api.lang === "zh";
      const name = decodeURIComponent(unknownId);
      doc.body.style.visibility = "hidden";
      api.sheet({
        title: zh ? "查看（测试）" : "View (test)",
        body: zh ? "暂时没有这条信息的详情页：" + name + "。没有打开其他信息。" : "There is no listing page yet for: " + name + ". No other listing was opened.",
        actions: [{ label: zh ? "关闭" : "Close", primary: true, go: "/" }],
      });
      return;
    }
  }

  // Desktop headers on messages, post and edit show the Aiman pill. Logged-out visitors get the plain account icon instead.
  if (!state.user) {
    for (const pill of doc.querySelectorAll("div")) {
      const st = pill.getAttribute("style") || "";
      if (!st.includes("border-radius:20px") || !st.includes("#F5F5F5")) continue;
      if ((pill.textContent || "").replace(/\s+/g, "") !== "AAiman") continue;
      if (pill.getBoundingClientRect && pill.getBoundingClientRect().top > 160) continue;
      const icon = doc.createElement("div");
      icon.setAttribute("style", "width:34px;height:34px;border-radius:17px;background:#F2F2F2;display:flex;align-items:center;justify-content:center;flex:none");
      icon.setAttribute("data-m58", "guest-account");
      icon.innerHTML = '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="#666" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" style="flex:none;display:block"><circle cx="12" cy="8.5" r="3.8"/><path d="M4.8 20a7.2 7.2 0 0 1 14.4 0"/></svg>';
      pill.replaceWith(icon);
    }
  }
  if (api.route === "detail") {
    const lid = (api.path.match(/\/l\/([^/?]+)/) || [])[1];
    if (lid && state.saved.includes(lid)) {
      for (const btn of doc.querySelectorAll("span")) {
        if ((btn.getAttribute("style") || "").includes("rgba(255,255,255,.92)") && btn.innerHTML.includes("M12 20s-7.5-4.6")) {
          const svg = btn.querySelector("svg");
          if (svg) { svg.setAttribute("fill", "#E02E24"); svg.setAttribute("stroke", "#E02E24"); }
        }
      }
    }
  }
  polyfillFlexGap(doc);
  unlockChipRows(doc);
  fitRentalTagRows(doc);
  scrollCutRows(doc, api);
  fixServiceLabels(doc);
  fixBookingDates(doc, api);
  fitBookingPackageNotes(doc, api);
  if (api.route === "bank") { unwrapBankCaptions(doc); paintBankSelection(doc, api.lang === "zh"); ensureBankCategoryArt(doc, api); syncBankHeading(doc, api); }
  unstickDraftBar(doc, api);
  hideAppBrowserChrome(doc, api);
  hideExpiredAppPromo(doc, api);
  rewriteAppWebsiteCopy(doc, api);
  fitDashboardTabs(doc, api);
  installBankSearch(doc, api);
  doc.body.dataset.route = api.route;
  const id = (api.path.match(/^\/l\/([^/]+)/) || [])[1];
  if (api.route === "detail" && id) {
    const row = viewOf(decodeURIComponent(id));
    applyView(doc, row, api.lang);
    shapeDetail(doc, row, api.lang);
    if (row.id !== "coolserve") loadPhotos().then(() => {
      applyHero(doc, row.id);
      // Round 15: the phone cleaning and moving title block is hidden after shapeDetail. Show the existing title afterwards.
      // Round 16: rent, property, cars, jobs and second-hand phone titles are hidden the same way.
      const hideable = ["deep-clean", "movers", "surian-798", "setia-798", "studio-lrt", "pj-condo", "myvi-2019", "retail-ss2", "part-time", "laptop", "aircond-repair"];
      if (hideable.includes(row.id) || String(row.id).startsWith("mine-")) {
        const h1 = doc.querySelector("h1");
        const block = h1 && h1.parentElement;
        if (h1 && block && getComputedStyle(h1).display === "none") {
          if (block.style.display === "none") block.style.display = "";
          h1.style.display = "";
        }
      }
    });
  }
  if (api.route === "draft" || api.route === "post" || api.route === "tweak" || api.route === "form" || api.route === "edit") {
    applyDraft(doc, state.draft, api.lang);
  }
  paintListings(doc, api.lang);
  if (api.route === "me") {
    doc.querySelectorAll("[data-m58-photo]").forEach((el) => mountSvg(el, el.getAttribute("data-m58-photo")));
    // Round 25: the raised Post circle in the tab bar covered a Me menu row on the first view.
    // The page now scrolls inside its own area that ends at the top of that circle (tab bar 84px + circle 30px).
    // The tab bar and the Post button are not moved, and no rows are moved or restyled.
    const phone = doc.querySelector(".phone");
    if (phone && doc.querySelector(".tabbar")) {
      phone.style.setProperty("height", "calc(100vh - 146px)", "important");
      phone.style.setProperty("min-height", "0", "important");
      phone.style.setProperty("overflow-y", "auto", "important");
      phone.style.setProperty("padding-bottom", "16px", "important");
      phone.style.boxSizing = "border-box";
    }
  }
  if (api.route === "home" || api.route === "category") fixIconLabels(doc);
  if (api.route === "home") {
    const tab = state.feedTab || "recommended";
    if (tab === "services" || tab === "apartments" || tab === "all" || tab === "recommended") filterFeed(doc, tab);
  }
  if (api.spec?.filter && api.route === "category" && !(api.spec.url || "").includes("results")) {
    const feedSlug = /^(part-time|兼职)$/.test(api.spec.filter) ? "jobs" : api.spec.filter;
    filterHome(doc, feedSlug);
    if (feedSlug === "jobs") addMissingJobCard(doc, api.lang);
    labelCategoryFeed(doc, feedSlug, api.lang);
  }
  installQuery(doc, api);
  if (api.route === "search" || (api.route === "category" && (api.spec?.url || "").includes("results"))) mountResults(doc, api);
  if (api.route === "post" || api.route === "draft") installWords(doc, api);
  if (api.route === "login" || api.route === "business") installLogin(doc, api);
  if (api.route === "messages") { installCompose(doc); installThreads(doc, api); installMessageSearch(doc, api); }
  if (api.route === "messages") phoneMessagesLayout(doc, api);
  keepSearchButtonOneLine(doc);
  installReleaseTitles();
  installNativeShare(doc, api);
  installAccountDeletion(doc, api);
  installDesktopDetectLocation(doc, api);
  if (api.route === "help") installHelpSearch(doc, api);
  if (api.route === "checkout" || api.route === "dashboard" || api.route === "boosts") paintCredits(doc);
  if (state.photo && (api.route === "draft" || api.route === "post")) showPhoto(doc);
  if (api.route === "steps") applyStepsPhotos(doc);
  if (api.route === "edit" || api.route === "post" || api.route === "draft") applyTaggedRemovals(doc, api);

  const zh = api.lang === "zh";

  const act = (label, el) => {
    // Round 34 (continued): on /post the small caption under "Camera / Upload" / "拍照 / 上传"
    // ("Take or choose photos" / "拍照或选择照片") and under "Image bank" / "图库" ("Pick stock photos")
    // was not matched, and the click opened the CoolServe listing. Do what the tile itself does.
    if (/^(post|draft|tweak|edit|form|editform)$/.test(api.route)) {
      if (/^(take or choose photos|拍照或选择照片|拍摄或选择照片)$/.test(label)) { filePhoto(api, doc); return true; }
      if (/^(pick stock photos|从图库挑选照片|从图库选择照片|选择图库照片|选择图库图片)$/.test(label)) { api.go("/post/bank"); return true; }
    }
    // Round 23: category names in the image bank panel beside the full form / edit full form. Moving, Cleaning and others were read as site categories and left the form.
    // Stay on the form and filter the panel with the image bank's own category filter.
    if ((api.route === "form" || api.route === "editform") && /^(aircond service|cleaning|moving|repairs|second-hand|rent|rent & rooms|cars|jobs|tuition|renovation|events|空调服务|清洁|搬家|维修|二手|租房|二手车|找工作|家教|装修|活动策划)$/.test(label)) {
      let n = el && el.nodeType === 1 ? el : null;
      for (let i = 0; i < 3 && n; i++, n = n.parentElement) {
        const rail = n.parentElement;
        if ((n.textContent || "").replace(/\s+/g, " ").trim().toLowerCase() === label && rail && rail.children.length >= 4 && /Aircond service|空调服务/.test(rail.textContent || "") && /Moving|搬家/.test(rail.textContent || "")) {
          showSideBankCategory(n.ownerDocument, api, rail, label); /* Round 24: show the category's existing pictures. */
          return true;
          return true;
        }
      }
    }
    if ((api.route === "post" || api.route === "draft") && CHIPS[label]) {
      state.words = CHIPS[label];
      const box = doc.querySelector("[data-m58='words']");
      if (box) box.textContent = CHIPS[label];
      save();
      api.toast(zh ? "已填入示例" : "Filled in a sample");
      return true;
    }
    if ((api.route === "search" || (api.route === "category" && (api.spec?.url || "").includes("results"))) && isSearchControl(label)) {
      refineSearch(label, api, doc);
      return true;
    }
    if (CATS[label] && insidePriceCard(el)) return false;
    // Round 52: on the Chinese phone part-time listing, the job detail value 兼职 (under 职位信息) opened /zh/category/jobs.
    // The English value "Part-time" and the desktop Chinese value stay on the listing. It is listing text, so stay.
    if (api.route === "detail" && label === "兼职") {
      let n = el;
      for (let i = 0; i < 4 && n && n !== doc.body; i++, n = n.parentElement) {
        const t = (n.textContent || "").replace(/\s+/g, " ").trim();
        if (t.length > 200) break;
        if (/^职位信息/.test(t)) return true;
      }
    }
    // Hot/热门/HOT badge shares the icon column, so taps can yield "hotsecond-hand" / "热门二手".
    {
      const rawHot = String(label || "").replace(/\s+/g, "");
      if (/^(hot|热门)$/i.test(rawHot) || /^(hot|热门)(second-hand|secondhand|二手)$/i.test(rawHot)) {
        api.go("/search?q=laptop");
        return true;
      }
    }
    if (!CATS[label]) {
      var stripped = String(label || "").replace(/^(hot|热门)/i, "");
      if (stripped && stripped !== label && CATS[stripped]) label = stripped;
    }
    if ((label === "apartments" || label === "公寓") && api.route === "home") {
      if (isHomeFeedTab(el)) {
        filterFeed(doc, "apartments");
        return true;
      }
    }
    if (CATS[label] === "more") {
      api.sheet({
        title: zh ? "更多分类" : "More categories",
        body: zh ? "更多分类会先打开本地服务页。找工作、租房、二手房、二手车可以从首页图标进入。" : "More opens Local Services. Jobs, Rent, Property and Cars are on the home icons.",
        actions: [{ label: zh ? "本地服务" : "Local Services", primary: true, go: "/category/services" }, { label: zh ? "关闭" : "Close" }],
      });
      return true;
    }
    // Home Cleaning / Moving icons used to open the aircond services category. Open the existing cleaning / moving results instead.
    if (api.route === "home" && /^(cleaning|moving|清洁|搬家)$/.test(label)) {
      const q = /^(cleaning|清洁)$/.test(label) ? (zh ? "家庭清洁" : "house cleaning") : (zh ? "搬家" : "moving");
      api.go("/search?q=" + encodeURIComponent(q));
      return true;
    }
    // Home Repairs / Shops used to open the aircond services category. No matching results page exists, so use the existing View (test) sheet.
    if (api.route === "home" && /^(repairs|shops|维修|商铺)$/.test(label)) {
      const name = label === "repairs" ? "Repairs" : label === "shops" ? "Shops" : label;
      api.sheet({
        title: zh ? "查看（测试）" : "View (test)",
        body: zh
          ? "暂时没有这条信息的详情页：" + name + "。没有打开其他信息。"
          : "There is no listing page yet for: " + name + ". No other listing was opened.",
        actions: [{ label: zh ? "关闭" : "Close", primary: true }],
      });
      return true;
    }
    // Mini-apps hub Cleaning / Moving chips used to open the aircond services category. Open the existing cleaning / moving results instead.
    if (api.route === "hub" && /^(cleaning|moving|清洁|搬家)$/.test(label)) {
      const q = /^(cleaning|清洁)$/.test(label) ? (zh ? "家庭清洁" : "house cleaning") : (zh ? "搬家" : "moving");
      api.go("/search?q=" + encodeURIComponent(q));
      return true;
    }
    // Mini-apps hub Aircond chip: existing aircond search has matching listings.
    if (api.route === "hub" && /^(aircond|空调)$/.test(label)) {
      api.go("/search?q=" + encodeURIComponent(zh ? "空调" : "aircond"));
      return true;
    }
    // Hub chips with no matching results page (Repairs, Plumbing, Tuition, Renovation, Childcare, Events and ZH). Use the existing mini-app test sheet so the tap is not silent.
    if (api.route === "hub" && /^(repairs|plumbing|tuition|renovation|childcare|events|家电维修|水电维修|补习|装修|托育保姆|活动策划)$/.test(label)) {
      api.sheet({
        title: zh ? "小程序（测试）" : "Mini app (test)",
        body: zh ? "目前只有 CoolServe 的小程序，暂未打开 " + label + " 的小程序。" : "Only the CoolServe mini app is available for now. The mini app is not open for " + label + ".",
        actions: [{ label: zh ? "关闭" : "Close", primary: true }],
      });
      return true;
    }
    // Round 12: hub Manage / See all / Verified only / Top rated were silent. No manage page, expanded list or hub sort exists, so show the existing mini-app test sheet naming the control. Listings are not reordered.
    if (api.route === "hub" && /^(manage|see all|verified only|top rated|管理|查看全部|只看认证|好评优先)$/.test(label)) {
      const names = { "manage": "Manage", "see all": "See all", "verified only": "Verified only", "top rated": "Top rated" };
      const name = names[label] || label;
      api.sheet({
        title: zh ? "小程序（测试）" : "Mini app (test)",
        body: zh ? "这个功能即将推出：" + name + "。页面没有改变。" : "This feature is coming soon: " + name + ". Nothing on the page was changed.",
        actions: [{ label: zh ? "关闭" : "Close", primary: true }],
      });
      return true;
    }
    // Round 54: on the desktop business page, the "Who can join" chip "Shops" / 商铺 opened Local Services.
    // The other chips in that row (Service providers, Property agents, Car dealers, Employers) stay on the page. Stay for Shops too.
    if (api.route === "business" && /^(shops|商铺)$/.test(label)) {
      const pt = ((el.parentElement && el.parentElement.textContent) || "").replace(/\s+/g, " ").trim();
      if (/^(Who can join:|入驻对象：)/.test(pt) && pt.length < 120) return true;
    }
    if (CATS[label]) {
      // Category icons and feed tabs share some labels (Apartments / 公寓). Feed tabs stay on home.
      if (api.route === "home" && (label === "apartments" || label === "公寓") && isHomeFeedTab(el)) {
        filterFeed(doc, "apartments");
        return true;
      }
      api.go("/category/" + CATS[label]);
      return true;
    }
    const map = {
      // Round 15: on results the desktop sort reads "Sort: Recommended"; let that click reach the sort control.
      "recommended": () => { if (api.route !== "home") return false; filterFeed(doc, "recommended"); },
      // Round 43: the Chinese desktop sort reads "排序： 推荐". Let that click reach the sort control, as English "Recommended" does.
      "推荐": () => { if (api.route !== "home") return false; filterFeed(doc, "recommended"); },
      "near you": () => filterFeed(doc, "all"),
      "附近": () => filterFeed(doc, "all"),
      "services": () => api.route === "home" ? filterFeed(doc, "services") : api.go("/category/services"),
      // Round 54: on the Chinese post page, the 服务 badge on the "Preview in results" card opened Local Services.
      // The English "Service" badge opens the own preview listing of the user. Leave the badge to the preview handler.
      "服务": (el) => {
        // Round 61: on the Chinese home, the 服务 badge on a feed card photo (CoolServe, SparkleHome, movers) made a tap
        // on the photo filter the feed to 服务. The English "Service" badge photo opens the card's listing, and the
        // Chinese card title opens it too. Only the 服务 feed tab itself filters.
        if (api.route === "home") {
          const grid = homeGrid(doc);
          if (grid && el && grid.contains(el)) return false;
          return filterFeed(doc, "services");
        }
        // Round 55: same for the 服务 badge on the full form "在搜索结果中的预览" card; there the English "Service" badge stays on the form.
        if (api.route === "post" || api.route === "draft" || api.route === "form") {
          let n = el;
          for (let i = 0; i < 8 && n && n !== doc.body; i++, n = n.parentElement) {
            const t = (n.textContent || "").replace(/\s+/g, " ").trim();
            if (t.length < 500 && /^在搜索结果中的预览/.test(t)) return false;
          }
        }
        api.go("/category/services");
      },
      "search": () => {
        const value = doc.querySelector("[data-m58='q']")?.value?.trim();
        api.go(value ? "/search?q=" + encodeURIComponent(value) : "/search");
      },
      "搜索": () => map.search(),
      "mini apps": (el) => api.route === "home" ? homeMiniApps(doc, el) : api.go("/mini"),
      // Dashboard sidebar 小程序 is the same item as EN "Mini app" (CoolServe mini app); it used to open the mini-apps hub.
      // Round 45: on the expired page the badge 小程序 beside "CoolServe 空调服务" opened the mini-apps hub. EN "Mini app" there opens the CoolServe mini app.
      "小程序": (el) => api.route === "dashboard" || api.route === "expired" ? api.go("/mini/coolserve") : api.route === "home" ? homeMiniApps(doc, el) : api.go("/mini"),
      "mini app": () => api.go("/mini/coolserve"),
      "book & chat": () => api.go("/mini"),
      "预约 · 聊天": () => api.go("/mini"),
      "book today": () => api.go("/search?q=aircond%20service"),
      "今日可约": () => api.go("/search?q=aircond"),
      "nearby jobs": () => api.go("/category/jobs"),
      "附近工作": () => api.go("/category/jobs"),
      "verified homes": () => api.go("/category/rent?f=verified"),
      "认证房源": () => api.go("/category/rent?f=verified"),
      // Round 62: on the home promo cards, the subtitle of "Verified homes" / 认证房源 ("Checked" / 已核实) and of
      // "Nearby jobs" / 附近工作 ("Near SS2" / "SS2 附近") stayed on home. The titles of those cards open
      // /category/rent?f=verified and /category/jobs, and the subtitles of the neighbouring cards ("Book today" / 今日可约,
      // "Book & chat" / 预约 · 聊天) already open the same place as their titles. The subtitles now do the same as their card title.
      "checked": () => { if (api.route !== "home" && api.route !== "category") return false; api.go("/category/rent?f=verified"); },
      "已核实": () => { if (api.route !== "home" && api.route !== "category") return false; api.go("/category/rent?f=verified"); },
      "near ss2": () => { if (api.route !== "home" && api.route !== "category") return false; api.go("/category/jobs"); },
      "ss2 附近": () => { if (api.route !== "home" && api.route !== "category") return false; api.go("/category/jobs"); },
      "list my business": () => api.go("/business"),
      // Round 25: on the business page this button reloaded the same page. Let the existing View (test) sheet show, like "See how it works".
      "how it works": () => { if (api.route === "business") return false; api.go("/business"); },
      "了解流程": () => { if (api.route === "business") return false; api.go("/business"); },
      "download": () => appOnly(api),
      "app store": () => appOnly(api),
      "google play": () => appOnly(api),
      "scan to download": () => appOnly(api),
      "扫码下载": () => appOnly(api),
      "下载": () => appOnly(api),
      // Round 53: the Help topic card title "Boosts & memberships" / 推广与会员 opened the Boosts page.
      // The rest of that card and the other topic cards show the existing help View (test) sheet. Let that sheet show for the title too.
      // Footer and header links with the same text still open Boosts.
      "boosts & memberships": (el) => { if (api.route === "help" && el.closest && el.closest(".card")) return false; api.go("/business/boosts"); },
      "推广与会员": (el) => { if (api.route === "help" && el.closest && el.closest(".card")) return false; api.go("/business/boosts"); },
      // 商务合作 has no page. Without this it fell through to the listing matcher and opened deep cleaning.
      // Round 12: Partner / Privacy / Terms have no page. Show the existing View (test) sheet naming the link instead of staying silent.
      "商务合作": () => { const n = "商务合作"; api.sheet({
        title: zh ? "查看（测试）" : "View (test)",
        body: zh ? "暂时没有这条信息的详情页：" + n + "。没有打开其他信息。" : "There is no listing page yet for: " + n + ". No other listing was opened.",
        actions: [{ label: zh ? "关闭" : "Close", primary: true }],
      }); },
      "partner with us": () => { const n = "Partner with us"; api.sheet({
        title: zh ? "查看（测试）" : "View (test)",
        body: zh ? "暂时没有这条信息的详情页：" + n + "。没有打开其他信息。" : "There is no listing page yet for: " + n + ". No other listing was opened.",
        actions: [{ label: zh ? "关闭" : "Close", primary: true }],
      }); },

      "已核验房源": () => api.go("/category/rent"),
      "same-day fixes": () => api.go("/search?q=aircond"),
      "当天维修": () => api.go("/search?q=" + encodeURIComponent("空调")),
      "open": (el) => { if (api.route === "hub") { hubOpen(api, el); return; } api.go("/mini/coolserve"); },
      "打开": (el) => { if (api.route === "hub") { hubOpen(api, el); return; } api.go("/mini/coolserve"); },
      "shop": () => openShop(api, id),
      "店铺": () => openShop(api, id),
      "book": () => api.go("/mini/book"),
      "预约": () => api.go("/mini/book"),
      "chat": () => demoContact(api, "chat"),
      "call": () => demoContact(api, "call"),
      "whatsapp": () => demoContact(api, "whatsapp"),
      "whatsapp (poster allows it)": () => demoContact(api, "whatsapp"),
      "whatsapp（发布者已开启）": () => demoContact(api, "whatsapp"),
      "share": () => api.toast(zh ? "分享链接已准备好，没有分享给任何人。" : "The share link is ready. Nothing was shared with anyone."),
      "分享": () => api.toast(zh ? "分享链接已准备好，没有分享给任何人。" : "The share link is ready. Nothing was shared with anyone."),
      "copy link": () => copyListingLink(api),
      "复制链接": () => copyListingLink(api),
      "report listing": () => api.sheet({ title: zh ? "举报信息（测试）" : "Report listing (test)", body: zh ? "感谢反馈。目前举报只保存在这台设备上，不会发送。" : "Thanks for the report. For now it is saved on this device only and is not sent.", actions: [{ label: zh ? "关闭" : "Close", primary: true }] }),
      "举报信息": () => map["report listing"](),
      // Round 12: no Privacy / Terms pages. Existing View (test) sheet naming the link; no legal text added.
      "privacy notice": () => { const n = "Privacy notice"; api.sheet({
        title: zh ? "查看（测试）" : "View (test)",
        body: zh ? "暂时没有这条信息的详情页：" + n + "。没有打开其他信息。" : "There is no listing page yet for: " + n + ". No other listing was opened.",
        actions: [{ label: zh ? "关闭" : "Close", primary: true }],
      }); },
      "隐私声明": () => { const n = "隐私声明"; api.sheet({
        title: zh ? "查看（测试）" : "View (test)",
        body: zh ? "暂时没有这条信息的详情页：" + n + "。没有打开其他信息。" : "There is no listing page yet for: " + n + ". No other listing was opened.",
        actions: [{ label: zh ? "关闭" : "Close", primary: true }],
      }); },
      "terms of use": () => { const n = "Terms of use"; api.sheet({
        title: zh ? "查看（测试）" : "View (test)",
        body: zh ? "暂时没有这条信息的详情页：" + n + "。没有打开其他信息。" : "There is no listing page yet for: " + n + ". No other listing was opened.",
        actions: [{ label: zh ? "关闭" : "Close", primary: true }],
      }); },
      "使用条款": () => { const n = "使用条款"; api.sheet({
        title: zh ? "查看（测试）" : "View (test)",
        body: zh ? "暂时没有这条信息的详情页：" + n + "。没有打开其他信息。" : "There is no listing page yet for: " + n + ". No other listing was opened.",
        actions: [{ label: zh ? "关闭" : "Close", primary: true }],
      }); },
      "帮助与安全": () => api.go("/help"),
      "聊天": () => demoContact(api, "chat"),
      // Round 55: on the Chinese post tweak page, the contact field label 电话 (next to 012-345 6789 and 已认证) opened the Call (test) sheet. The English "Phone" label stays on the page. A field label is not a call button.
      "电话": (el) => { if (api.route === "tweak" && el && el.nextElementSibling && /^012-345 6789$/.test((el.nextElementSibling.textContent || "").trim())) return true; demoContact(api, "call"); },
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
      // Round 24: the Chinese business sign-up button is "下一步" and did nothing. It now continues to the setup steps, like the English "Continue".
      "下一步": () => { if (api.route !== "business") return false; map["continue"](); },
      "save and continue": () => api.toast(zh ? "已保存（测试）" : "Saved (test)"),
      "保存并继续": () => api.toast(zh ? "已保存（测试）" : "Saved (test)"),
      "skip for now": () => api.toast(zh ? "可以稍后认证（测试）" : "You can verify later (test)"),
      "暂时跳过": () => api.toast(zh ? "可以稍后认证（测试）" : "You can verify later (test)"),
      "submit for verification": () => api.toast(zh ? "已提交审核（测试）。" : "Submitted for review (test)."),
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
      // Round 54: on Chinese business signup steps, the "图库" badge on a business photo (English "stock") opened the post image bank.
      // The English "stock" badge stays on the page. A badge on a photo is not the Image bank button, so stay.
      // Round 55: the "图库" badge on a photo (English "stock") also opened the post image bank on the Chinese post, draft, tweak, form, edit and edit full form pages. A photo badge stays on the page, like "stock". The real 图库 / 选择图库图片 buttons still open the image bank.
      "图库": (el) => { if (api.route === "steps" && el && el.closest && el.closest("[data-m58-biz-orig],[data-m58-list-orig]")) return true; if (/^(post|draft|tweak|form|edit|editform)$/.test(api.route) && el && /position:\s*absolute/.test(el.getAttribute("style") || "") && el.parentElement && el.parentElement.querySelector("svg")) return true; api.go("/post/bank"); },
      "take a photo": () => filePhoto(api, doc),
      // Round 13: Camera / Upload on the post flow opened the CoolServe listing. Use the existing photo picker instead.
      "camera / upload": () => filePhoto(api, doc),
      "camera / upload take or choose photos": () => filePhoto(api, doc),
      "拍照 / 上传": () => filePhoto(api, doc),
      "拍照 / 上传 拍照或选择照片": () => filePhoto(api, doc),
      "拍照 / 上传 拍摄或选择照片": () => filePhoto(api, doc),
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
      // Round 36: the CoolServe listing package price "RM 80" was read as the draft price chip and opened the post draft.
      "rm 80": () => { if (!/^(post|draft|tweak|edit|form|editform)$/.test(api.route)) return false; setPrice(api, 80); },
      "rm 90": () => { if (!/^(post|draft|tweak|edit|form|editform)$/.test(api.route)) return false; setPrice(api, 90); },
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
      // Round 41: Chinese tweak chip "更简洁" did nothing. Same as "Shorter" / "更短".
      "更简洁": () => applyTweak(api, "shorter"),
      "add price": () => applyTweak(api, "add price"),
      "加上价格": () => applyTweak(api, "add price"),
      "friendlier": () => applyTweak(api, "friendlier"),
      "更亲切": () => applyTweak(api, "friendlier"),
      "use these changes": () => applySampleEdit(api),
      "采用这些改动": () => applySampleEdit(api),
      "keep as before": () => api.toast(zh ? "保持原样" : "Kept as before"),
      "保持原样": () => api.toast(zh ? "保持原样" : "Kept as before"),
      "save changes": (el) => { applySampleEdit(api, true, editPageDescription(api, el)); },
      "保存修改": (el) => map["save changes"](el),
      "confirm booking": () => doBook(api),
      "确认预约": () => doBook(api),
      "confirm · use 1 trial credit": () => doCheckout(api),
      "use 1 trial credit": () => doCheckout(api),
      "使用 1 次试用额度": () => doCheckout(api),
      "确认 · 使用 1 次试用额度": () => doCheckout(api),
      "try a boost with a trial credit": () => api.go("/business/checkout"),
      "use a trial credit": () => api.go("/business/checkout"),
      "使用试用额度": () => api.go("/business/checkout"),
      "用试用额度试试推广": () => api.go("/business/checkout"),
      "用试用额度体验推广": () => api.go("/business/checkout"),
      "boost": () => api.go("/business/checkout"),
      // Round 55: the 推广 button on a listing in the Chinese edit listing pages and business dashboard opened Boosts & memberships. The English "Boost" button opens Boost checkout.
      "推广": () => /^(edit|editform|dashboard)$/.test(api.route) ? api.go("/business/checkout") : api.go("/business/boosts"),
      // Round 36: booking contact "Edit" opened Edit listing with AI. Use the same Contact (test) sheet as "Change" on that page.
      "edit": () => { if (api.route === "booking") { map.change(); return; } api.go("/post/edit"); },
      // Round 36 (continued): Chinese booking contact 修改 did nothing. Use the same Contact (test) sheet as English Edit.
      "修改": () => { if (api.route === "booking") { map.change(); return; } return false; },
      // Round 57: on the Chinese booking page, 更换 beside the service address did nothing. The English "Change" on the same row opens the Contact (test) sheet.
      "更换": () => { if (api.route === "booking") { map.change(); return; } return false; },
      "编辑": () => api.go("/post/edit"),
      // Round 39: the post form step label "Details" opened the Booking details (test) sheet. Only booking cards use it.
      // Round 42: the "Details" step label on Business signup (phone) opened the Booking details (test) sheet. It is a step label, so stay.
      "details": (el) => { if (api.route === "form" || api.route === "editform" || api.route === "steps") return false; return bookingDetails(api, el); },
      "查看详情": (el) => bookingDetails(api, el),
      "联系商家": () => demoContact(api, "chat"),
      "view": (el) => threadView(api, el),
      "查看": (el) => threadView(api, el),
      "send": () => sendMessage(api, doc),
      "发送": () => sendMessage(api, doc),
      "get the app": () => appOnly(api),
      "下载 app": () => appOnly(api),
      "open in app": () => appOnly(api),
      "在 app 中打开": () => appOnly(api),
      // Round 39: Chinese phone listing bottom button "App 打开" did nothing. Same Test build sheet as "Open in app".
      "app 打开": () => appOnly(api),
      // Round 41: phone expired-listing header "Open app" / "打开 App" did nothing. Same Test build sheet as "Open in app".
      "open app": () => appOnly(api),
      "打开 app": () => appOnly(api),
      "open in the app": () => appOnly(api),
      "help": () => api.go("/help"),
      "帮助": () => api.go("/help"),
      "help & safety": () => api.go("/help"),
      "help centre": () => api.go("/help"),
      "帮助中心": () => api.go("/help"),
      "help chat": () => demoContact(api, "chat"),
      "联系客服": () => demoContact(api, "chat"),
      "联系我们": () => api.sheet({ title: zh ? "联系我们（测试）" : "Contact us (test)", body: zh ? "可以拨打示例电话 012-345 6789 联系我们。这里不会发送邮件或消息。" : "Reach us on the sample number 012-345 6789. Nothing is emailed or messaged from here.", actions: [{ label: zh ? "知道了" : "OK", primary: true }] }),
      "意见反馈": () => api.sheet({ title: zh ? "意见反馈（测试）" : "Feedback (test)", body: zh ? "感谢你的意见。内容只保存在这台浏览器里，暂时不会发送。" : "Thanks for your feedback. Your notes stay in this browser only for now.", actions: [{ label: zh ? "知道了" : "OK", primary: true }] }),
      "contact us": () => map["联系我们"](),
      "feedback": () => map["意见反馈"](),
      "report a problem": () => api.sheet({ title: zh ? "报告问题（测试）" : "Report a problem (test)", body: zh ? "感谢反馈。目前举报只保存在这台设备上，不会发送。" : "Thanks for the report. For now it is saved on this device only and is not sent.", actions: [{ label: zh ? "关闭" : "Close", primary: true }] }),
      "反馈问题": () => map["report a problem"](),
      "my listings": () => { if (api.route === "dashboard") return false; api.go("/me"); },
      "我的信息": () => { if (api.route === "dashboard") return false; api.go("/me"); },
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
      // Round 63: on the Chinese business signup page, the "Preferred language for support" dropdown shows "中文".
      // It was taken as the 中文 language switch and did nothing. The English dropdown "English" shows the existing View (test) sheet.
      "中文": (el) => {
        if (api.route === "business" && el && el.closest) {
          const dd = el.closest("div[style*='height:44px']");
          if (dd && /border:1pxsolid#DCDCDC/i.test((dd.getAttribute("style") || "").replace(/\s/g, "")) && dd.querySelector("svg")) return false;
        }
        setLang(api, "zh");
      },
    };
    if (map[label]) { return map[label](el) !== false; }
    // Round 16: Send location has no location picker. It used to fall through to the row of quick replies and paste all of them into the message box.
    if (label === "send location" || label === "发送位置") {
      api.sheet({
        title: zh ? "查看（测试）" : "View (test)",
        body: zh ? "这个页面即将推出。" : "This page is coming soon.",
        actions: [{ label: zh ? "关闭" : "Close", primary: true }],
      });
      return true;
    }
    // Only a single quick-reply chip fills the message box, not the row that holds several chips.
    if (el.children.length === 0 && (label.startsWith("is it still") || label.startsWith("can you come") || label.startsWith("还在") || label.startsWith("今天能"))) {
      const input = doc.querySelector("[data-m58='compose']");
      if (input) input.value = el.textContent.trim();
      return true;
    }
    // Round 51: desktop home business banner title and hero subtitle are descriptive text, not controls.
    // They were searched as their own text and opened a 0-result page. They now stay on home.
    // The banner's own buttons (List my business for free / Business dashboard) still open their pages.
    if (api.route === "home" && /^(own a business in petaling jaya\? list it for free|在 petaling jaya 经营生意？免费入驻|petaling jaya · verified sellers · prices in rm · english and 中文|petaling jaya · 认证商家 · 价格以 rm 显示 · 支持中英文)$/.test(label)) {
      return true;
    }
    if (/petaling jaya|subang|kelana jaya/.test(label) && label.length > 18 && api.route === "home" && !listingFrom(el) && !/malaysia\s*58/i.test(el.textContent || "")) {
      api.go("/search?q=" + encodeURIComponent(el.textContent.trim()));
      return true;
    }
    return false;
  };

  // Round 43: full post form "Posting as" Business / 商家 did not become selected. Swap the existing selected
  // and unselected styles between the two options on the same page. Individual / 个人 selects again when tapped.
  // Round 50: full post form "I have read and accept the Listing Terms." / 我已阅读并同意《发布条款》。 stayed checked when tapped.
  // It is a checkbox, so it now toggles the existing checked style off and on, on the same page.
  doc.addEventListener("click", (e) => {
    if (!api || (api.route !== "form" && api.route !== "editform")) return;
    let c = e.target && e.target.nodeType === 1 ? e.target : e.target && e.target.parentElement;
    for (let i = 0; i < 3 && c && c !== doc.body; i++, c = c.parentElement) {
      const t = (c.textContent || "").replace(/\s+/g, " ").trim();
      if (!/^(I have read and accept the Listing Terms\.|我已阅读并同意《发布条款》。)$/.test(t)) continue;
      const row = c.tagName === "SPAN" && c.previousElementSibling ? c.parentElement : c;
      const box = row.firstElementChild;
      if (!box || box.tagName !== "SPAN" || !/width:18px/.test((box.getAttribute("style") || "").replace(/\s/g, ""))) continue;
      const st = box.getAttribute("style") || "";
      const on = /background:#E02E24/i.test(st.replace(/\s/g, ""));
      box.setAttribute("style", st.replace(/background:#[0-9A-Fa-f]{3,6}/, on ? "background:#fff" : "background:#E02E24").replace(/border:1\.5px solid #[0-9A-Fa-f]{3,6}/, on ? "border:1.5px solid #CCC" : "border:1.5px solid #E02E24"));
      const svg = box.querySelector("svg");
      if (svg) svg.style.display = on ? "none" : "block";
      e.stopPropagation();
      return;
    }
  }, true);

  // Round 66: tapping the blank padding or the arrow of a home promo card (Nearby jobs, Verified homes, Same-day fixes, Mini apps)
  // did nothing on desktop and on the Chinese phone layout, while tapping its title went to the page. Pass a tap anywhere on the card
  // that is not already the title or subtitle text on to the card title, so it goes to the same place. No new destination.
  doc.addEventListener("click", (e) => {
    if (!api || api.route !== "home") return;
    let n = e.target && e.target.nodeType === 1 ? e.target : e.target && e.target.parentElement;
    if (!n || n === doc.body) return;
    let card = null;
    for (let i = 0; i < 4 && n && n !== doc.body; i++, n = n.parentElement) {
      const row = n.parentElement;
      if (!row || row.children.length !== 4) continue;
      const st = (row.getAttribute("style") || "").replace(/\s/g, "");
      if (st.indexOf("display:flex") < 0) continue;
      const first = row.children[0];
      const leaf = [...first.querySelectorAll("*")].find((x) => !x.children.length && (x.textContent || "").trim());
      if (/^(Nearby jobs|附近工作)$/.test(((leaf && leaf.textContent) || "").trim())) { card = n; break; }
    }
    if (!card) return;
    const title = card.firstElementChild;
    const t = e.target.nodeType === 1 ? e.target : e.target.parentElement;
    // Text of the title or the subtitle is handled by the normal handlers.
    const sub = title && title.nextElementSibling;
    if (!title || t === title || title.contains(t) || (sub && (t === sub || sub.contains(t)) && (sub.textContent || "").trim())) return;
    e.stopImmediatePropagation();
    e.preventDefault();
    title.click();
  }, true);

  // Round 67: the app layout has the same promo cards (Nearby jobs, Verified homes, Mini apps) as a row of three 56 px cards.
  // Tapping their blank padding did nothing on the phone (EN Verified homes and Mini apps, ZH all three), while the title tap works.
  // Same rule as Round 66: a tap on the card that is not the title or subtitle text goes to the card title. No new destination.
  doc.addEventListener("click", (e) => {
    if (!api || (api.route !== "home" && api.route !== "category")) return;
    let n = e.target && e.target.nodeType === 1 ? e.target : e.target && e.target.parentElement;
    if (!n || n === doc.body) return;
    let card = null;
    for (let i = 0; i < 4 && n && n !== doc.body; i++, n = n.parentElement) {
      const st = (n.getAttribute("style") || "").replace(/\s/g, "");
      if (st.indexOf("height:56px") < 0 || st.indexOf("border-radius:10px") < 0 || st.indexOf("overflow:hidden") < 0) continue;
      const lead = n.firstElementChild;
      if (/^(Nearby jobs|Verified homes|Mini apps|Same-day fixes|附近工作|认证房源|小程序|当天可约)$/.test(((lead && lead.textContent) || "").trim())) { card = n; break; }
    }
    if (!card) return;
    const title = card.firstElementChild;
    const t = e.target.nodeType === 1 ? e.target : e.target.parentElement;
    const sub = title.nextElementSibling;
    if (t === title || title.contains(t) || (sub && (t === sub || sub.contains(t)) && (sub.textContent || "").trim())) return;
    e.stopImmediatePropagation();
    e.preventDefault();
    title.click();
  }, true);

  // Round 67: blank padding of the CoolServe mini app card on search / Local Services results (phone) opened the mini app,
  // while the card title opens the CoolServe listing. The card text contains "Open" / 打开, so the listing fallback sent the card
  // to the mini app. A tap on the card that is not on a text, a chip or a button now goes to the card title. The Open / 打开 button,
  // the "Mini app" / 小程序 badge and the chips keep their own behaviour. No new destination.
  doc.addEventListener("click", (e) => {
    if (!api || (api.route !== "search" && api.route !== "category")) return;
    const t = e.target && e.target.nodeType === 1 ? e.target : e.target && e.target.parentElement;
    if (!t || t === doc.body) return;
    const card = t.closest && t.closest("[data-m58-sample='aircond']");
    if (!card) return;
    if (t.closest("svg,button,a") && t !== card) return;
    for (const n of t.childNodes) if (n.nodeType === 3 && n.textContent.trim()) return;
    const title = [...card.querySelectorAll("span")].find((x) => !x.children.length && /^CoolServe/.test((x.textContent || "").trim()));
    if (!title || t === title || title.contains(t)) return;
    e.stopImmediatePropagation();
    e.preventDefault();
    title.click();
  }, true);

  // Round 67: on the app layout home, the Second-hand / 二手 category tile has a "Hot" / 热门 badge. A tap on the tile's blank
  // padding (and on the icon) was read as "HotSecond-hand" / "热门二手" and opened /search?q=laptop, while the label opens
  // /category/secondhand. A tap on the tile that is not the badge or the label now goes to the label. The badge keeps its behaviour.
  doc.addEventListener("click", (e) => {
    if (!api || api.route !== "home" && api.route !== "category") return;
    let n = e.target && e.target.nodeType === 1 ? e.target : e.target && e.target.parentElement;
    if (!n || n === doc.body) return;
    let tile = null;
    for (let i = 0; i < 4 && n && n !== doc.body; i++, n = n.parentElement) {
      const st = (n.getAttribute("style") || "").replace(/\s/g, "");
      if (st.indexOf("flex-direction:column") < 0) continue;
      const txt = (n.textContent || "").replace(/\s+/g, "");
      if (/^(Hot|热门)(Second-hand|二手)$/i.test(txt)) { tile = n; break; }
    }
    if (!tile) return;
    const label = [...tile.querySelectorAll("span")].find((x) => !x.children.length && /^(Second-hand|二手)$/.test((x.textContent || "").trim()));
    if (!label) return;
    const t = e.target.nodeType === 1 ? e.target : e.target.parentElement;
    if (t === label || label.contains(t)) return;
    // Round 68: decision made. As in 58, a tap anywhere on the tile, the Hot / HOT / 热门 badge included, opens the tile's category.
    // (Before, the badge opened /search?q=laptop.)
    e.stopImmediatePropagation();
    e.preventDefault();
    label.click();
  }, true);

  // Round 68: on the app layout Local Services page, several service tiles, side menu items and category chips did nothing on the
  // title or the padding (for example Confinement nanny, 居民搬家, and the Nanny / 保姆 tile). Each one that did nothing now opens its
  // search results when that search finds listings; otherwise it shows the existing View (test) sheet naming it. Tiles that already
  // opened something are left alone. The Hot / 热门 badge on the Nanny / 保姆 tile does what the tile does (item 2 decision).
  // "More categories" shows the same More categories sheet as "More ›". The selected "Popular" / 热门 chip and the selected
  // "Home services" / 家政服务 side item stay as they are.
  doc.addEventListener("click", (e) => {
    if (!api || api.route !== "category" || !/\/category\/services/.test(api.path || "")) return;
    if (!doc.body.classList.contains("full")) return;
    const zh = api.lang === "zh";
    let n = e.target && e.target.nodeType === 1 ? e.target : e.target && e.target.parentElement;
    if (!n || n === doc.body) return;
    const SEARCH = zh
      ? { "\u5bb6\u653f": "\u5bb6\u653f", "\u642c\u5bb6": "\u642c\u5bb6", "\u6e05\u6d01": "\u6e05\u6d01", "\u7ef4\u4fee": "\u7ef4\u4fee", "\u5c45\u6c11\u642c\u5bb6": "\u5c45\u6c11\u642c\u5bb6", "\u529e\u516c\u5ba4\u642c\u8fc1": "\u642c\u5bb6", "\u7a7a\u8c03\u7ef4\u4fee": "\u7a7a\u8c03\u7ef4\u4fee", "\u6c34\u7ba1\u7ef4\u4fee": "\u6c34\u7ba1\u7ef4\u4fee", "\u7535\u8def\u7ef4\u4fee": "\u7535\u8def\u7ef4\u4fee", "\u6df1\u5ea6\u6e05\u6d01": "\u6df1\u5ea6\u6e05\u6d01", "\u529e\u516c\u5ba4\u6e05\u6d01": "\u529e\u516c\u5ba4\u6e05\u6d01" }
      : { "Housekeeping": "house cleaning", "Moving": "moving", "Cleaning": "cleaning", "Repairs": "repairs" };
    const SHEET = zh
      ? ["\u4fdd\u59c6", "\u6708\u5ac2", "\u949f\u70b9\u5de5", "\u56de\u6536", "\u6c7d\u8f66\u670d\u52a1", "\u5bb6\u6559", "\u6d3b\u52a8\u7b56\u5212", "\u88c5\u4fee", "\u5546\u52a1\u670d\u52a1", "\u5305\u88f9\u9012\u9001", "\u6c99\u53d1\u6e05\u6d17", "\u670d\u52a1\u4fdd\u969c"]
      : ["Nanny", "Confinement nanny", "Babysitter", "Hourly helper", "Recycling", "Car service", "Tuition", "Events", "Renovation", "Business", "Service guarantee"];
    const MORE = zh ? "\u66f4\u591a\u5206\u7c7b" : "More categories";
    // Round 68 verification (decision): these tiles opened an unrelated listing (deep-clean, CoolServe or movers).
    // Their own search finds no matching listing (for "repair" words it only lists the aircond repair listing), so they show
    // the View (test) sheet naming the tile. Second-hand mall / 二手商城 opens the Second-hand category.
    const REL = zh
      ? ["\u5bb6\u7535\u7ef4\u4fee", "\u623f\u5c4b\u7ef4\u4fee", "\u5f00\u9501", "\u8dd1\u817f\u9001\u8d27", "\u6309\u6469", "\u6c34\u7ba1\u7ef4\u4fee", "\u7535\u8def\u7ef4\u4fee", "\u5305\u88f9\u9012\u9001"]
      : ["Appliance repair", "House repair", "Locksmith", "Delivery", "Massage", "Plumbing", "Electrical", "Parcel delivery"];
    const MALL = zh ? "\u4e8c\u624b\u5546\u57ce" : "Second-hand mall";
    let hit = null;
    for (let i = 0; i < 4 && n && n !== doc.body; i++, n = n.parentElement) {
      const st = (n.getAttribute("style") || "").replace(/\s/g, "");
      const txt = (n.textContent || "").replace(/\s+/g, " ").trim();
      const bare = txt.replace(/^\u9001\s*/, "").replace(/^(Hot|\u70ed\u95e8)\s*/, "").replace(/^(Deal|\u4f18\u60e0)\s*/, "").replace(/\u2011/g, "-").trim(); // delivery tiles carry a "送" glyph in the icon; the mall tile a Deal / 优惠 badge
      const tile = st.indexOf("height:112px") >= 0 && st.indexOf("flex-direction:column") >= 0;
      const side = st.indexOf("height:52px") >= 0 && st.indexOf("padding-left:14px") >= 0;
      const chip = n.tagName === "SPAN" && st.indexOf("border-radius:15px") >= 0;
      const big = st.indexOf("height:60px") >= 0 && st.indexOf("border-radius:30px") >= 0;
      if (!(tile || side || chip || big)) continue;
      if (SEARCH[bare] || SHEET.indexOf(bare) >= 0 || (tile && (REL.indexOf(bare) >= 0 || bare === MALL)) || (big && bare === MORE)) hit = { label: bare, kind: tile ? "tile" : side ? "side" : chip ? "chip" : "big" };
      break;
    }
    // Round 68 verification: on the ZH app Local Services page the selected chip reads 热门 (EN: "Popular"). It is the
    // current Popular filter, not a Hot badge, but the generic Hot/热门 rule read it as a badge and opened /zh/search?q=laptop.
    // As with the selected EN "Popular" chip, a tap on the selected 热门 chip now stays on the page.
    if (!hit) {
      const t0 = e.target && e.target.nodeType === 1 ? e.target : e.target && e.target.parentElement;
      if (zh && t0 && t0.tagName === "SPAN" && (t0.getAttribute("style") || "").replace(/\s/g, "").indexOf("border-radius:15px") >= 0 && (t0.textContent || "").trim() === "\u70ed\u95e8") {
        e.stopImmediatePropagation();
        e.preventDefault();
      }
      return;
    }
    e.stopImmediatePropagation();
    e.preventDefault();
    if (hit.label === MORE) {
      api.sheet({
        title: zh ? "\u66f4\u591a\u5206\u7c7b" : "More categories",
        body: zh ? "\u6d4b\u8bd5\u91cc\uff0c\u66f4\u591a\u5206\u7c7b\u5148\u6253\u5f00\u672c\u5730\u670d\u52a1\u9875\u3002\u627e\u5de5\u4f5c\u3001\u79df\u623f\u3001\u4e8c\u624b\u623f\u3001\u4e8c\u624b\u8f66\u53ef\u4ee5\u4ece\u9996\u9875\u56fe\u6807\u8fdb\u5165\u3002" : "More opens Local Services. Jobs, Rent, Property and Cars are on the home icons.",
        actions: [{ label: zh ? "\u672c\u5730\u670d\u52a1" : "Local Services", primary: true, go: "/category/services" }, { label: zh ? "\u5173\u95ed" : "Close" }],
      });
      return;
    }
    if (hit.label === MALL) { api.go("/category/secondhand"); return; }
    if (REL.indexOf(hit.label) < 0 && SEARCH[hit.label]) { api.go("/search?q=" + encodeURIComponent(SEARCH[hit.label])); return; }
    api.sheet({
      title: zh ? "\u67e5\u770b\uff08\u6d4b\u8bd5\uff09" : "View (test)",
      body: zh ? "\u6d4b\u8bd5\u7248\u91cc\u6ca1\u6709\u8fd9\u6761\u4fe1\u606f\u7684\u8be6\u60c5\u9875\uff1a" + hit.label + "\u3002\u6ca1\u6709\u6253\u5f00\u5176\u4ed6\u4fe1\u606f\u3002" : "There is no listing page yet for: " + hit.label + ". No other listing was opened.",
      actions: [{ label: zh ? "\u5173\u95ed" : "Close", primary: true }],
    });
  }, true);

  // Round 50: booking page note chips (Please call on arrival / 中文沟通 / Bring ladder and ZH 到达请电话联系 / 中文沟通 / 请带梯子)
  // did nothing when tapped. They are choice chips, so they now toggle on/off on the same page.
  doc.addEventListener("click", (e) => {
    if (!api || api.route !== "booking") return;
    const chip = e.target && e.target.nodeType === 1 ? e.target : e.target && e.target.parentElement;
    if (!chip || chip.tagName !== "SPAN" || chip.children.length) return;
    const t = (chip.textContent || "").replace(/\s+/g, " ").trim();
    if (!/^(Please call on arrival|中文沟通|Bring ladder|到达请电话联系|请带梯子)$/.test(t)) return;
    const st = (chip.getAttribute("style") || "").replace(/\s/g, "");
    if (st.indexOf("border-radius:12px") < 0) return;
    const on = chip.getAttribute("data-note-on") === "1";
    chip.setAttribute("data-note-on", on ? "0" : "1");
    chip.style.background = on ? "#F5F5F5" : "#FFF5F4";
    chip.style.color = on ? "#555" : "#E02E24";
    chip.style.boxShadow = on ? "none" : "inset 0 0 0 1px #E02E24";
    e.stopPropagation();
  }, true);

  doc.addEventListener("click", (e) => {
    if (!api || api.route !== "form") return;
    let node = e.target && e.target.nodeType === 1 ? e.target : e.target && e.target.parentElement;
    let opt = null;
    for (let i = 0; i < 4 && node && node !== doc.body; i++, node = node.parentElement) {
      const st = (node.getAttribute("style") || "").replace(/\s/g, "");
      if (st.indexOf("border-radius:10px") >= 0 && /border:1\.5pxsolid/.test(st) && node.children.length === 2) { opt = node; break; }
    }
    if (!opt) return;
    const group = opt.parentElement;
    const label = group && group.parentElement;
    if (!label || !/^(Posting as|发布身份)/.test((label.textContent || "").trim())) return;
    const opts = [...group.children];
    if (opts.length !== 2) return;
    const paint = (o, on) => {
      o.style.border = on ? "1.5px solid #E02E24" : "1.5px solid #E0E0E0";
      o.style.background = on ? "#FFF5F4" : "#fff";
      const ring = o.children[0];
      if (!ring) return;
      ring.style.border = on ? "2px solid #E02E24" : "2px solid #CCC";
      if (on) {
        if (!ring.firstElementChild) {
          const dot = doc.createElement("span");
          dot.style.cssText = "width:9px;height:9px;border-radius:5px;background:#E02E24";
          ring.appendChild(dot);
        }
      } else {
        while (ring.firstElementChild) ring.removeChild(ring.firstElementChild);
      }
    };
    opts.forEach((o) => paint(o, o === opt));
  });
  doc.addEventListener("click", (e) => {
    // Round 35: Camera / Upload opens a hidden file input with input.click(). That click bubbles to this handler.
    // On /zh/post/tweak the Chinese page text is short enough for listingFrom to read the body as CoolServe, so the tile left the tweak page.
    // A file input click is not a page control.
    if (e.target && e.target.tagName === "INPUT" && e.target.type === "file") return;
    // Round 70a: the Localoop logo image replaces the old "Malaysia 58" text logo. Clicking it goes home, as the old logo did.
    if (e.target && e.target.closest && e.target.closest("img[src*='localoop-logo']")) { api.go("/"); return; }
    // Round 14: location controls have no picker. The English search-bar location searched "Petaling JayaSearch".
    // Stop that search. Silent location controls show the existing View (test) sheet. No picker is added.
    {
      const hit = e.target.closest && e.target.closest("div,span");
      if (hit) {
        const own = [...hit.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join("").replace(/\s+/g, " ").trim();
        const parentText = (hit.parentElement && hit.parentElement.textContent || "").replace(/\s+/g, " ").trim();
        const isHeaderLoc = (own === "Petaling Jaya" || own === "PJ") && hit.getBoundingClientRect().top < 180;
        const isSearchLoc = own === "Petaling Jaya" && /^Petaling Jaya\s*(Search|搜索)$/.test(parentText);
        if (isHeaderLoc || isSearchLoc) {
          const name = own === "PJ" ? "PJ" : "Petaling Jaya";
          api.sheet({
            title: zh ? "查看（测试）" : "View (test)",
            body: zh ? "当前地区：" + name + "。可以定位我的位置。" : "Current location: " + name + ". You can detect your location.",
            actions: [detectAction(api, "header"), { label: zh ? "关闭" : "Close", primary: true }],
          });
          return;
        }
      }
    }
    if (handleBankClick(doc, api, e, api.lang === "zh")) return;
    if (handleMessageTabs(doc, api, e)) return;
    if (handleProviderTab(doc, api, e)) return;
    const idNode = e.target.closest?.("[data-m58-id]");
    // Round 29: the home sofa card shown in search results has no listing page. Use the existing View (test) sheet naming it.
    if (idNode && idNode.dataset.m58Id === "home-sofa") {
      const n = zh ? "三人布艺沙发，成色好" : "3-seater fabric sofa, good condition";
      api.sheet({
        title: zh ? "查看（测试）" : "View (test)",
        body: zh ? "暂时没有这条信息的详情页：" + n + "。没有打开其他信息。" : "There is no listing page yet for: " + n + ". No other listing was opened.",
        actions: [{ label: zh ? "关闭" : "Close", primary: true }],
      });
      return;
    }
    if (idNode) { api.go("/l/" + idNode.dataset.m58Id); return; }
    if (e.target.closest?.("[data-m58='demo-login']")) { doLogin(api, doc, true); return; }
    if (e.target.closest?.("[data-m58='mic']")) { listen(api, doc); return; }
    if (e.target.closest?.("[data-m58='community-post']")) {
      const card = e.target.closest("[data-m58='community-post']");
      const nameEl = card && card.querySelector("b");
      const lines = card ? [...card.querySelectorAll("div")] : [];
      const textEl = lines.length ? lines[lines.length - 1] : null;
      const name = ((nameEl && nameEl.textContent) || "").trim();
      const text = ((textEl && textEl.textContent) || "").trim();
      api.sheet({
        title: name || (zh ? "示例帖子" : "Sample post"),
        body: text,
        actions: [{ label: zh ? "知道了" : "OK", primary: true }],
      });
      return;
    }
    if (e.target.closest?.("[contenteditable='true']")) return;

    // Phone website listing: heart saves, share icon shows the same test toast as Share.
    if (api.route === "detail") {
      const btn = e.target.closest && e.target.closest("span");
      const st = btn ? (btn.getAttribute("style") || "") : "";
      if (btn && st.includes("rgba(255,255,255,.92)") && btn.querySelector("svg")) {
        const html = btn.innerHTML;
        if (html.includes("M12 20s-7.5-4.6")) {
          const lid = (api.path.match(/\/l\/([^/?]+)/) || [])[1] || "coolserve";
          toggleSave(api, lid);
          const on = state.saved.includes(lid);
          const svg = btn.querySelector("svg");
          svg.setAttribute("fill", on ? "#E02E24" : "none");
          svg.setAttribute("stroke", on ? "#E02E24" : "#333");
          return;
        }
        if (html.includes("M8.2 10.8l7-4")) {
          api.toast(zh ? "分享链接已准备好，没有分享给任何人。" : "The share link is ready. Nothing was shared with anyone.");
          // Round 18: phone share toast covered the Description. Move it to the top, like the posted toast.
          if (window.innerWidth < 820) {
            const t = document.getElementById("toast");
            if (t && t.classList.contains("show")) {
              t.style.top = "104px";
              t.style.bottom = "auto";
              setTimeout(() => { t.style.top = ""; t.style.bottom = ""; }, 2700);
            }
          }
          return;
        }
      }
    }
    // Desktop header account icon: Me when logged in, login when logged out.
    {
      const t = e.target;
      const person = t.closest && t.closest("div");
      let acct = null;
      let n = t.nodeType === 1 ? t : t.parentElement;
      for (let i = 0; i < 4 && n; i++, n = n.parentElement) {
        const st = (n.getAttribute && n.getAttribute("style")) || "";
        const r = n.getBoundingClientRect();
        if (r.top > 160 || r.top < 30) break;
        if (st.includes("border-radius:17px") && st.includes("#F2F2F2") && n.querySelector("circle") && /M4\.8 20a7\.2/.test(n.innerHTML)) { acct = n; break; }
        if (st.includes("border-radius:20px") && st.includes("#F5F5F5") && n.querySelector("svg") && (n.textContent || "").trim().length < 20 && r.height < 50) { acct = n; break; }
      }
      if (acct) { api.go(state.user ? "/me" : "/login"); return; }
    }
    // Round 46: desktop home "See all near Petaling Jaya" / "查看 Petaling Jaya 附近全部" searched its own label and showed 0 results.
    // Open the existing Petaling Jaya search, which lists sample listings near Petaling Jaya.
    if (api.route === "home") {
      const ts = e.target.nodeType === 1 ? e.target : e.target.parentElement;
      const ls = ts ? (ts.textContent || "").replace(/\s+/g, " ").trim() : "";
      if (/^(See all near Petaling Jaya|查看 Petaling Jaya 附近全部)$/.test(ls)) { api.go("/search?q=Petaling%20Jaya"); return; }
    }
    // Home Show more: there are no more sample cards.
    if (api.route === "home") {
      const t = e.target.nodeType === 1 ? e.target : e.target.parentElement;
      const label = t ? (t.textContent || "").trim() : "";
      if (label === "Show more" || label === "查看更多") {
        api.sheet({
          title: zh ? "查看更多（测试）" : "Show more (test)",
          body: zh ? "没有更多信息了。" : "There are no more listings.",
          actions: [{ label: zh ? "关闭" : "Close", primary: true }],
        });
        return;
      }
    }

    // Popular search chips on home. Only chips whose words match an existing search page.
    {
      const chip = e.target.closest && e.target.closest("span,div");
      const chipText = chip ? (chip.textContent || "").replace(/\s+/g, " ").trim() : "";
      const chipBox = chip && chip.parentElement;
      const boxText = chipBox ? (chipBox.textContent || "").replace(/\s+/g, " ").trim() : "";
      const headEl = chipBox && (chipBox.previousElementSibling || chipBox.parentElement && chipBox.parentElement.previousElementSibling);
      const headText = headEl ? (headEl.textContent || "").trim() : "";
      // Round 41: the same Related searches chips on search and category results did nothing (the FAQ block guard stopped them).
      const inRelated = (api.route === "expired" || api.route === "search" || api.route === "category") && /^(Related searches|相关搜索)$/.test(headText);
      if (chip && inRelated && chipText) {
        let q = null;
        if (/^aircond (service|repair) /i.test(chipText)) q = "aircond service";
        else if (/^house cleaning /i.test(chipText)) q = "house cleaning";
        else if (/冷气维修$/.test(chipText) || /空调维修$/.test(chipText)) q = "空调维修";
        else if (/家庭清洁$/.test(chipText)) q = "家庭清洁";
        // Round 41: search/category chips "Aircond chemical wash PJ", "Aircond installation KL", "PJ 空调化学清洗", "KL 空调安装" use the same aircond search.
        else if (/^aircond (chemical wash|installation)\b/i.test(chipText)) q = "aircond service";
        else if (/空调化学清洗$/.test(chipText) || /空调安装$/.test(chipText)) q = "空调维修";
        if (q) { api.go("/search?q=" + encodeURIComponent(q)); return; }
      }
      const inPopular = /^(Popular:|热门搜索：|Popular searches|热门搜索)/.test(boxText) || /^(Popular searches by area|按地区热门搜索)$/.test(headText) || /^(Popular searches|热门搜索)$/.test(headText);
      const POPULAR = {
        "aircond service": "aircond service",
        "rooms for rent, no agent fee": "rooms for rent",
        "part-time jobs": "part-time jobs",
        "house cleaning": "house cleaning",
        "movers": "movers",
        "空调维修": "空调维修",
        "租房免中介费": "租房",
        "兼职": "兼职",
        "家庭清洁": "家庭清洁",
        "搬家": "搬家",
      };
      if (chip && inPopular && chipText) {
        const key = chipText.toLowerCase();
        let q = POPULAR[key] || POPULAR[chipText];
        if (!q) {
          if (/^aircond service (petaling jaya|subang jaya|shah alam)$/i.test(chipText)) q = "aircond service";
          else if (/^room for rent (ss2|kelana jaya)$/i.test(chipText)) q = "room for rent";
          else if (/^part-time jobs subang$/i.test(chipText)) q = "part-time jobs";
          else if (/^house cleaning petaling jaya$/i.test(chipText)) q = "house cleaning";
          else if (/^movers (petaling jaya|shah alam)$/i.test(chipText)) q = "movers";
          else if (/^(PJ|Subang Jaya|Shah Alam) 冷气维修$/.test(chipText)) q = "空调维修";
          else if (/^(SS2|Kelana Jaya) 租房$/.test(chipText)) q = "租房";
          else if (/^Subang 兼职$/.test(chipText)) q = "兼职";
          else if (/^PJ 家庭清洁$/.test(chipText)) q = "家庭清洁";
          else if (/^(PJ|Shah Alam) 搬家$/.test(chipText)) q = "搬家";
        }
        if (q) {
          // Round 14: keep the area named in the link when that area already exists on matching listings.
          let area = "";
          if (/subang jaya|subang/i.test(chipText) && /aircond|冷气|空调/i.test(chipText + " " + q)) area = "Subang Jaya";
          else if (/kelana jaya/i.test(chipText)) area = "Kelana Jaya";
          // Round 24: SS2 and Shah Alam footer/popular links should keep that area when it already exists in the area filter.
          else if (/\bss2\b/i.test(chipText)) area = "SS2";
          else if (/shah alam/i.test(chipText)) area = "Shah Alam";
          const dest = "/search?q=" + encodeURIComponent(q) + (area ? "&area=" + encodeURIComponent(area) : "");
          api.go(dest);
          return;
        }
        // Round 12: Tuition, 家教, plumber and 水管维修 have no matching listings. Show the existing View (test) sheet naming the chip so the tap is not silent.
        if (/tuition|家教|plumber|水管/i.test(chipText)) {
          const n = chipText;
          api.sheet({
        title: zh ? "查看（测试）" : "View (test)",
        body: zh ? "暂时没有这条信息的详情页：" + n + "。没有打开其他信息。" : "There is no listing page yet for: " + n + ". No other listing was opened.",
        actions: [{ label: zh ? "关闭" : "Close", primary: true }],
      });
          return;
        }
      }
    }

    const bar = e.target.closest?.(".tabbar");
    if (bar) {
      const items = [...bar.children].filter((n) => n.nodeType === 1);
      if (items.length >= 5) {
        const item = e.target.closest(".tabbar > div");
        const idx = items.indexOf(item);
        const dest = ["/", "/community", "/post", "/messages", "/me"];
        const tabLabel = ((item && item.textContent) || "").trim();
        if (tabLabel.indexOf("Orders") >= 0 || tabLabel.indexOf("订单") >= 0) {
          api.go("/mini/mine");
          return;
        }
        if (idx >= 0 && idx < dest.length) { api.go(dest[idx]); return; }
      }
    }

    // Round 20: business setup steps. Back opened the CoolServe listing; it goes back to the existing signup page.
    // Draft again and Save as draft opened the CoolServe listing. They have no page here, so show the existing View (test) sheet.
    if (api.route === "steps") {
      let node = e.target.nodeType === 1 ? e.target : e.target.parentElement;
      for (let i = 0; i < 3 && node && node !== doc.body; i++, node = node.parentElement) {
        const t = (node.textContent || "").replace(/\s+/g, " ").trim().toLowerCase();
        if (/^(back|返回|上一步)$/.test(t)) { api.go("/business"); return; }
        // Round 22: Camera / Upload on the setup page adds the chosen file to the Business photos row.
        if (/^(camera \/ upload|拍照 \/ 上传)/.test(t) && t.length < 40) { stepsChooseBizPhoto(api, doc); return; }
        // Round 21: Upload SSM certificate did nothing. Open the same file chooser the post flow Camera / Upload uses.
        // The chosen file is not stored or shown, so no document or photo is invented.
        if (/^(\+\s*)?(upload ssm certificate|上传 ssm 证书)/.test(t) && t.length < 50) {
          const input = doc.createElement("input");
          input.type = "file";
          input.accept = "image/*,application/pdf";
          input.style.display = "none";
          doc.body.appendChild(input);
          // Round 22: show the chosen file in the IC card's existing uploaded style, with the chosen file's own name.
          input.onchange = () => {
            const file = input.files && input.files[0];
            if (!file) return;
            const done = (data) => {
              const b = stepsBizState();
              b.ssm = { name: file.name, type: file.type || "", data: data || null };
              save();
              applySsmUploaded(doc, b.ssm);
            };
            if (/^image\//.test(file.type || "")) {
              const reader = new FileReader();
              reader.onload = () => done(reader.result);
              reader.readAsDataURL(file);
            } else done(null);
          };
          input.click();
          return;
        }
        // The "Next" / "下一步" step badges are labels, not buttons. The badge on step 4 opened the CoolServe listing.
        if (/^(next|下一步)$/.test(t) && node.tagName === "SPAN" && /height:18px/.test((node.getAttribute("style") || "").replace(/\s/g, ""))) return;
        // Round 21: these setup controls opened the CoolServe listing.
        if (/^(back to listings|返回信息列表|回到信息列表|返回列表)$/.test(t)) { api.go("/"); return; }
        if (/^(edit english|edit\s*中文|编辑\s*english|编辑\s*中文)$/.test(t)) { api.go("/post/edit"); return; }
        if (/^(main category\*?|主营分类\*?|local services › aircond service|本地服务 › 空调维修|service area\*?|服务区域\*?|petaling jaya, subang jaya, shah alam)$/.test(t) && node.querySelector("svg")) {
          api.sheet({
            title: zh ? "查看（测试）" : "View (test)",
            body: zh ? "这个页面即将推出。" : "This page is coming soon.",
            actions: [{ label: zh ? "关闭" : "Close", primary: true }],
          });
          return;
        }
        if (/^(english|中文|bahasa melayu)$/.test(t) && node.tagName === "SPAN" && /border-radius:16px/.test((node.getAttribute("style") || "").replace(/\s/g, ""))) {
          const st = (node.getAttribute("style") || "");
          const on = /#FDECEB/i.test(st);
          let next = st
            .replace(/border:1px solid #[0-9A-Fa-f]{6}/, on ? "border:1px solid #E0E0E0" : "border:1px solid #F1A9A4")
            .replace(/background:#[0-9A-Fa-f]{3,6}/, on ? "background:#fff" : "background:#FDECEB")
            .replace(/color:#[0-9A-Fa-f]{6}/, on ? "color:#333" : "color:#C1271E")
            .replace(/font-weight:\d+/, on ? "font-weight:500" : "font-weight:600");
          node.setAttribute("style", next);
          const svg = node.querySelector("svg");
          if (svg) svg.style.display = on ? "none" : "block";
          else if (!on) {
            const src = node.parentElement && [...node.parentElement.children].map(c => c.querySelector("svg")).find(Boolean);
            if (src) { const c = src.cloneNode(true); c.style.display = "block"; node.insertBefore(c, node.firstChild); }
          }
          return;
        }
        if (/^(open on weekends|周末营业)$/.test(t)) {
          const box = node.tagName === "SPAN" && node.previousElementSibling && node.previousElementSibling.querySelector("svg") ? node.previousElementSibling : (node.querySelector("span") || null);
          if (box) {
            const st = box.getAttribute("style") || "";
            const on = /background:#E02E24/i.test(st.replace(/\s/g, ""));
            box.setAttribute("style", st.replace(/background:#[0-9A-Fa-f]{3,6}/, on ? "background:#fff" : "background:#E02E24").replace(/border:1.5px solid #[0-9A-Fa-f]{6}/, on ? "border:1.5px solid #BDBDBD" : "border:1.5px solid #E02E24"));
            const svg = box.querySelector("svg");
            if (svg) svg.style.display = on ? "none" : "block";
            return;
          }
        }
        // Round 22: the x on a photo is a remove control. Remove that photo and update the existing Business photos count.
        {
          let x = e.target.nodeType === 1 ? e.target : e.target.parentElement;
          const mark = x && x.closest ? x.closest("span") : null;
          const ms = mark ? (mark.getAttribute("style") || "").replace(/\s/g, "") : "";
          if (mark && /position:absolute/.test(ms) && /right:5px/.test(ms) && /top:5px/.test(ms) && mark.querySelector("svg")) {
            const tile = mark.parentElement;
            const b = stepsBizState();
            if (tile && tile.hasAttribute("data-m58-biz-add")) {
              b.added.splice(Number(tile.getAttribute("data-m58-biz-add")), 1);
            } else if (tile && tile.hasAttribute("data-m58-biz-orig")) {
              const i = Number(tile.getAttribute("data-m58-biz-orig"));
              if (!b.removed.includes(i)) b.removed.push(i);
            } else if (tile && tile.hasAttribute("data-m58-list-orig")) {
              const i = Number(tile.getAttribute("data-m58-list-orig"));
              if (!b.listingRemoved.includes(i)) b.listingRemoved.push(i);
            }
            save();
            applyStepsPhotos(doc);
            return;
          }
        }
        // Round 21: opening-hours dropdowns did nothing. No time list exists here, so show the existing View (test) sheet.
        if (/^(\d{1,2}:\d{2}\s*(am|pm))$/.test(t)) {
          let box = node;
          while (box && box !== doc.body && !/height:44px/.test((box.getAttribute("style") || "").replace(/\s/g, ""))) box = box.parentElement;
          if (box && box !== doc.body && box.querySelector("svg")) {
            api.sheet({
              title: zh ? "查看（测试）" : "View (test)",
              body: zh ? "这个页面即将推出。" : "This page is coming soon.",
              actions: [{ label: zh ? "关闭" : "Close", primary: true }],
            });
            return;
          }
        }
        if (/^(draft again|save as draft|重新生成|保存草稿|存为草稿)$/.test(t)) {
          api.sheet({
            title: zh ? "查看（测试）" : "View (test)",
            body: zh ? "这个页面即将推出。" : "This page is coming soon.",
            actions: [{ label: zh ? "关闭" : "Close", primary: true }],
          });
          return;
        }
      }
    }
    // Round 19: Boost checkout. "Change" next to the listing opened the contact-name sheet. Boost choices, 30 days and payment labels opened the CoolServe listing.
    // None of these has a page or choice behaviour here. Show the existing View (test) sheet. No payment or listing picker is added.
    if (api.route === "checkout") {
      let node = e.target.nodeType === 1 ? e.target : e.target.parentElement;
      for (let i = 0; i < 4 && node && node !== doc.body; i++, node = node.parentElement) {
        const t = (node.textContent || "").replace(/\s+/g, " ").trim();
        // Round 20: boost choices are radio choices on this page. Select them with the existing selected style.
        if (/^(Bump|刷新置顶|Featured|精选|Urgent \/ Highlight|加急 \/ 醒目)$/i.test(t)) {
          let card = node;
          while (card && card !== doc.body && !/border:1\.5px/.test((card.getAttribute("style") || "").replace(/\s/g, ""))) card = card.parentElement;
          if (card && card !== doc.body && card.parentElement) {
            for (const c of card.parentElement.children) {
              const on = c === card;
              c.style.borderColor = on ? "#E02E24" : "#E0E0E0";
              c.style.background = on ? "#FFF5F4" : "#fff";
              const dot = c.firstElementChild;
              if (dot && dot.tagName === "SPAN") {
                dot.style.borderColor = on ? "#E02E24" : "#CCC";
                const inner = dot.firstElementChild;
                if (on && !inner) {
                  const d = doc.createElement("span");
                  d.setAttribute("style", "width:10px;height:10px;border-radius:5px;background:#E02E24");
                  dot.appendChild(d);
                } else if (!on && inner) inner.remove();
              }
            }
            const nameEl = card.querySelector("span[style*='font-weight:800']");
            const name = ((nameEl && nameEl.textContent) || t).trim();
            const row = [...doc.querySelectorAll("div")].find((d) => { const k = d.children; return k.length === 2 && /^(Boost|推广方式)$/.test((k[0].textContent || "").trim()) && /space-between/.test(d.getAttribute("style") || ""); });
            if (row) row.children[1].textContent = name;
          }
          return;
        }
        // Round 20: 7 days is already the selected duration. Keep it selected and show no sheet. 30 days stays disabled as drawn.
        if (/^(7 days\s*1 trial credit|7 天\s*1 次试用额度)$/.test(t) || /^(30 days|30 天)$/.test(t)) return;
        if (/^(Change|更改|更换|DuitNow QR|FPX online banking|FPX 网上银行)$/i.test(t) && t.length < 30) {
          api.sheet({
            title: zh ? "查看（测试）" : "View (test)",
            body: zh ? "这个页面即将推出。" : "This page is coming soon.",
            actions: [{ label: zh ? "关闭" : "Close", primary: true }],
          });
          return;
        }
      }
    }
    // Round 34: the "+" button beside the message box sits in the same row as Send, so its click was read as "Send"
    // and added a test message. It has no attachment page, so it shows the existing View (test) sheet and sends nothing.
    if (api.route === "messages") {
      let m = e.target.nodeType === 1 ? e.target : e.target.parentElement;
      for (let i = 0; i < 3 && m && m !== doc.body; i++, m = m.parentElement) {
        const st = (m.getAttribute("style") || "").replace(/\s/g, "");
        if (m.tagName === "SPAN" && /width:40px/.test(st) && /height:40px/.test(st) && /border-radius:20px/.test(st) && !(m.textContent || "").trim() && m.querySelector("svg")) {
          api.sheet({
            title: zh ? "查看（测试）" : "View (test)",
            body: zh ? "这个页面即将推出。" : "This page is coming soon.",
            actions: [{ label: zh ? "关闭" : "Close", primary: true }],
          });
          return;
        }
      }
    }
    // Round 34: controls that did nothing and have no page or behaviour in this build show the existing View (test) sheet.
    // Edit listing prompt chips: Change price, Add photos, Improve description, Change service area (ZH 改价格, 加照片, 优化描述, 改服务区域).
    // CoolServe listing photo tile "+3", and reviews "See all ›" / 全部 › on the CoolServe listing and the CoolServe mini app.
    {
      let m = e.target.nodeType === 1 ? e.target : e.target.parentElement;
      for (let i = 0; i < 3 && m && m !== doc.body; i++, m = m.parentElement) {
        const t = (m.textContent || "").replace(/\s+/g, " ").trim();
        const editChip = api.route === "edit" && /^(Change price|Add photos|Improve description|Change service area|改价格|加照片|优化描述|改服务区域)$/.test(t);
        const plus3 = api.route === "detail" && t === "+3";
        // Round 34 (continued): the CoolServe mini app Photos "All 8 ›" / ZH equivalent did nothing.
        const allPhotos = api.route === "provider" && /^(All 8|全部 8 张|全部 8|全部8)\s*›?$/.test(t);
        const seeAll = (api.route === "detail" || api.route === "provider") && /^(See all|All|全部)\s*›?$/.test(t) && /Reviews|评价/.test((m.parentElement && m.parentElement.parentElement && m.parentElement.parentElement.textContent) || "");
        // Round 67: the CoolServe mini app (app layout) "Map ›" / 查看地图 › did nothing. There is no map page; show the existing
        // location sheet (the existing Round 14 one, naming Petaling Jaya). The English reviews "All ›" shows the same View (test)
        // sheet as the Chinese 全部 ›.
        if (api.route === "provider" && /^(Map|查看地图|地图)\s*›?$/.test(t)) {
          api.sheet({
            title: zh ? "查看（测试）" : "View (test)",
            body: zh ? "目前只支持 Petaling Jaya，其他地区即将开放。" : "Only Petaling Jaya is available for now. Other areas are coming soon.",
            actions: [{ label: zh ? "关闭" : "Close", primary: true }],
          });
          return;
        }
        if (editChip || plus3 || seeAll || allPhotos) {
          api.sheet({
            title: zh ? "查看（测试）" : "View (test)",
            body: zh ? "这个页面即将推出。" : "This page is coming soon.",
            actions: [{ label: zh ? "关闭" : "Close", primary: true }],
          });
          return;
        }
      }
    }
    // Round 49: the 预约 stat label on the Chinese business dashboard ("预约 14 · 3 个待确认") matched the generic
    // "预约" action and opened the customer booking page /mini/book. The English "Bookings" stat stays on the dashboard.
    // Stay on the dashboard, like English. Only the stat label itself; other dashboard controls are unchanged.
    if (api.route === "dashboard") {
      const dl = e.target && e.target.nodeType === 1 ? e.target : e.target && e.target.parentElement;
      const dp = dl && dl.parentElement && dl.parentElement.parentElement;
      const dpt = ((dp && dp.textContent) || "").replace(/\s+/g, " ").trim();
      // The enquiry row tag 预约 (Lee T.) is not the stat. Its English "Booking" tag opens Messages, so it opens Messages too.
      if (dl && (dl.textContent || "").trim() === "预约" && /Lee T\./.test(dpt) && dpt.length < 60) { state.activeThread = "lee"; save(); api.go("/messages"); return; }
      if (dl && (dl.textContent || "").trim() === "预约" && /^预约\s*\d+/.test(dpt) && /待确认/.test(dpt) && dpt.length < 30) return;
    }
    // Round 49: the 预约 tag on a Chinese Messages conversation row matched the generic "预约" action and opened
    // the booking page /mini/book. The English "Booking" tag on the same row opens that conversation. Let the
    // Chinese tag fall through to the conversation row, like English.
    if (api.route === "messages") {
      const tg = e.target && e.target.nodeType === 1 ? e.target : e.target && e.target.parentElement;
      if (tg && (tg.textContent || "").trim() === "预约" && tg.closest && tg.closest("[data-m58-thread]")) {
        const row = tg.closest("[data-m58-thread]");
        openThread(api, doc, row.getAttribute("data-m58-thread"), true);
        return;
      }
    }
    let el = e.target;
    for (let i = 0; i < 7 && el && el !== doc.body; i++) {
      const own = norm(ownText(el)).replace(/[▾›▼]/g, "").trim();
      const full = norm(el.textContent || "").replace(/[▾›▼]/g, "").trim();
      const label = (own && own.length < 80 && own) || (full.length > 0 && full.length <= 60 ? full : "");
      if (label && act(label, el)) return;
      el = el.parentElement;
    }

    const capsuleBox = e.target && e.target.closest ? e.target.closest("div") : null;
    const capsuleStyle = capsuleBox ? ((capsuleBox.getAttribute("style") || "").replace(/\s/g, "")) : "";
    if (capsuleBox && (capsuleStyle.includes("rgba(255,255,255,.85)") || capsuleStyle.includes("rgba(255,255,255,0.85)")) && capsuleBox.querySelectorAll("i").length === 3 && capsuleBox.querySelector("circle")) {
      const box = capsuleBox.getBoundingClientRect();
      if (e.clientX >= box.left + box.width / 2) {
        // Round 57: same as the Round 56 back arrow. On a mini app page opened directly in a fresh tab, the capsule close (right half)
        // left the site (about:blank). With no in-site history, go home in the current language.
        if (history.length > 1 && history.state) history.back();
        else api.go("/");
        return;
      }
    }
    // Round 12: phone-width hamburger icon has no menu (none designed). Show the existing View (test) sheet naming it so the tap is not silent.
    {
      const hb = e.target.closest?.("svg");
      const hd = hb ? (hb.querySelector("path")?.getAttribute("d") || "") : "";
      if (hd === "M4 7h16M4 12h16M4 17h16") {
        api.sheet({
          title: zh ? "查看（测试）" : "View (test)",
          body: zh ? "这个菜单即将推出。" : "This menu is coming soon.",
          actions: [{ label: zh ? "关闭" : "Close", primary: true }],
        });
        return;
      }
    }
    let svg = e.target.closest?.("svg");
    if (!svg && e.target?.querySelector && e.target.children?.length <= 2) svg = e.target.querySelector("svg");
    if (svg) {
      const d = svg.querySelector("path")?.getAttribute("d") || "";
      if (d.startsWith("M15 5l-7 7")) {
        // Round 56: on a page opened directly (fresh tab), history.length is 2 because of the blank first entry,
        // so history.back() left the site (about:blank). Pages opened inside the site carry the history state set by go().
        // With no in-site history, go home in the current language.
        if (history.length > 1 && history.state) history.back();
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
    // Round 23: Messages. Open provider mini app / 打开商家小程序 did nothing. It now opens the CoolServe mini app.
    if (api.route === "messages") {
      let node = e.target.nodeType === 1 ? e.target : e.target.parentElement;
      for (let i = 0; i < 3 && node && node !== doc.body; i++, node = node.parentElement) {
        const t = (node.textContent || "").replace(/\s+/g, " ").trim();
        if (/^(Open provider mini app|打开商家小程序)$/.test(t)) { api.go("/mini/coolserve"); return; }
      }
    }
    if (api.route === "messages") {
      const row = e.target.closest("[data-m58-thread]");
      if (row) {
        openThread(api, doc, row.getAttribute("data-m58-thread"), true);
        return;
      }
      // Round 18: the Messages header icon with the badge has no page. Show the existing View (test) sheet.
      const bell = e.target.closest && e.target.closest("div");
      if (bell && bell.querySelector("svg path[d^='M4 5.5A2.5']") && bell.getBoundingClientRect().top < 160) {
        api.sheet({
          title: zh ? "查看（测试）" : "View (test)",
          body: zh ? "这个页面即将推出。" : "This page is coming soon.",
          actions: [{ label: zh ? "关闭" : "Close", primary: true }],
        });
        return;
      }
      // Round 39: Messages breadcrumb "Home" / 首页 did nothing (this route returns for unmatched clicks). It goes home.
      {
        const el0 = e.target.nodeType === 1 ? e.target : e.target.parentElement;
        const t0 = ((el0 && el0.textContent) || "").trim();
        const rt = ((el0 && el0.parentElement && el0.parentElement.textContent) || "").replace(/\s+/g, " ").trim();
        if (/^(Home|首页)$/.test(t0) && /^(Home|首页)\s*›/.test(rt) && rt.length < 60) { api.go("/"); return; }
      }
      return;
    }
    if (handleCopySampleLink(doc, api, e)) return;
    if (handleDashboardTab(doc, api, e)) return;
    // Business signup controls sit inside a form prefilled with CoolServe Aircond, so unmatched clicks fell through to the CoolServe listing.
    // Round 34: "Back to listings" / 返回浏览 in the business header did nothing on the dashboard, boosts and business pages.
    // It opens the home listings page, in the current language.
    if (/^(dashboard|boosts|business|checkout|steps)$/.test(api.route)) {
      let m = e.target.nodeType === 1 ? e.target : e.target.parentElement;
      for (let i = 0; i < 3 && m && m !== doc.body; i++, m = m.parentElement) {
        const t = (m.textContent || "").replace(/\s+/g, " ").trim().toLowerCase();
        if (/^(back to listings|返回浏览)$/.test(t)) { api.go("/"); return; }
      }
    }
    if (api.route === "business") {
      const t = e.target.nodeType === 1 ? e.target : e.target.parentElement;
      const lab = ((t && t.textContent) || "").replace(/\s+/g, " ").trim().toLowerCase();
      // Round 38: business signup FAQ questions did nothing. The answers are already on the page (same as Help FAQ),
      // so toggle them open/closed. No FAQ answers are invented.
      {
        let node = e.target.nodeType === 1 ? e.target : e.target.parentElement;
        for (let i = 0; i < 5 && node && node !== doc.body; i++, node = node.parentElement) {
          const st = node.getAttribute("style") || "";
          if (!(/padding:16px 0/.test(st) || /padding:12px 0/.test(st)) || !/border-bottom/.test(st)) continue;
          const head = node.firstElementChild;
          const ans = [...node.children].find((ch) => ch !== head && /font-size:\s*(12\.5px|14px)/.test(ch.getAttribute("style") || ""));
          if (!head || !ans) continue;
          const q = (head.textContent || "").replace(/\s+/g, " ").trim();
          if (!/[?？]$/.test(q) || q.length > 90) continue;
          const chev = head.querySelector("span[style*='transform'], svg");
          const isOpen = ans.getAttribute("data-m58-faq") === "1" || (ans.getAttribute("data-m58-faq") == null && ans.style.display !== "none");
          ans.style.display = isOpen ? "none" : "";
          ans.setAttribute("data-m58-faq", isOpen ? "0" : "1");
          if (chev && chev.tagName === "SPAN") chev.style.transform = isOpen ? "rotate(0deg)" : "rotate(180deg)";
          return;
        }
      }
      // Round 19: these signup controls did nothing. Log in to business dashboard opens the existing dashboard. The others show the existing View (test) sheet.
      {
        let m = e.target.nodeType === 1 ? e.target : e.target.parentElement;
        for (let i = 0; i < 3 && m && m !== doc.body; i++, m = m.parentElement) {
          const t = (m.textContent || "").replace(/\s+/g, " ").trim().toLowerCase();
          if (/^(log in to business dashboard|登录商家后台)$/.test(t)) { api.go("/business/dashboard"); return; }
          // Round 20: business / individual are radio choices. Move the existing selected style.
          if (/^(i am an individual|i am a business|我是个人|我是商家)$/.test(t)) {
            let card = m;
            while (card && card !== doc.body && !/border:1\.5px/.test((card.getAttribute("style") || "").replace(/\s/g, ""))) card = card.parentElement;
            if (card && card !== doc.body && card.parentElement) {
              for (const c of card.parentElement.children) {
                const on = c === card;
                c.style.borderColor = on ? "#E02E24" : "#E0E0E0";
                c.style.background = on ? "#FFF5F4" : "#fff";
                const dot = c.firstElementChild;
                if (dot && dot.tagName === "SPAN") {
                  dot.style.borderColor = on ? "#E02E24" : "#CCC";
                  const inner = dot.firstElementChild;
                  if (on && !inner) {
                    const d = doc.createElement("span");
                    d.setAttribute("style", "width:9px;height:9px;border-radius:5px;background:#E02E24");
                    dot.appendChild(d);
                  } else if (!on && inner) inner.remove();
                }
              }
            }
            return;
          }
          if (/^(send code|see how it works|list without ssm|获取验证码|了解如何运作|看看如何运作|了解入驻流程|了解流程|how it works|无 ssm 也可发布)$/.test(t)) {
            api.sheet({
              title: zh ? "查看（测试）" : "View (test)",
              body: zh ? "这个页面即将推出。" : "This page is coming soon.",
              actions: [{ label: zh ? "关闭" : "Close", primary: true }],
            });
            return;
          }
        }
      }
      // Round 21: signup checkboxes (terms, onboarding tips) did nothing. Toggle the existing checked style.
      {
        let c = e.target.nodeType === 1 ? e.target : e.target.parentElement;
        for (let i = 0; i < 3 && c && c !== doc.body; i++, c = c.parentElement) {
          const t = (c.textContent || "").replace(/\s+/g, " ").trim().toLowerCase();
          if (!/^(i agree to the business terms|send me onboarding tips|我同意《商家条款》|向我发送入驻指引)/.test(t) || t.length > 80) continue;
          const row = c.tagName === "SPAN" && c.previousElementSibling ? c.parentElement : c;
          const box = row.firstElementChild;
          if (!box || box.tagName !== "SPAN" || !/width:18px/.test((box.getAttribute("style") || "").replace(/\s/g, ""))) continue;
          const st = box.getAttribute("style") || "";
          const on = /background:#E02E24/i.test(st.replace(/\s/g, ""));
          box.setAttribute("style", st.replace(/background:#[0-9A-Fa-f]{3,6}/, on ? "background:#fff" : "background:#E02E24").replace(/border:1.5px solid #[0-9A-Fa-f]{3,6}/, on ? "border:1.5px solid #CCC" : "border:1.5px solid #E02E24"));
          const svg = box.querySelector("svg");
          if (svg) svg.style.display = on ? "none" : "block";
          else if (!on) {
            const src = [...row.parentElement.querySelectorAll("svg")].find(Boolean);
            if (src) { const k = src.cloneNode(true); k.style.display = "block"; box.appendChild(k); }
          }
          return;
        }
      }
      // Round 21: signup dropdowns (Category, Service area, Preferred language) did nothing. No option list exists here, so show the existing View (test) sheet.
      {
        let d = e.target.nodeType === 1 ? e.target : e.target.parentElement;
        while (d && d !== doc.body && !/height:44px/.test((d.getAttribute("style") || "").replace(/\s/g, ""))) d = d.parentElement;
        // Round 63: the phone status bar (clock 9:41 and signal icons) is also height:44px and holds svgs,
        // so tapping it on the business signup page opened the dropdown View (test) sheet. It is not a control.
        if (d && d !== doc.body && /background:#EFEFF1/i.test((d.getAttribute("style") || "").replace(/\s/g, ""))) d = null;
        if (d && d !== doc.body && d.querySelector("svg")) {
          api.sheet({
            title: zh ? "查看（测试）" : "View (test)",
            body: zh ? "这个页面即将推出。" : "This page is coming soon.",
            actions: [{ label: zh ? "关闭" : "Close", primary: true }],
          });
          return;
        }
      }
      if (/^(i am an individual|i am a business|send code|我是个人|我是商家|获取验证码)$/.test(lab)) return;
      if (listingFrom(e.target) === "coolserve" && !/coolserve/i.test((t && t.textContent) || "") ) {
        // fall through only if the click is not inside the signup form
      }
      return;
    }
    // Dashboard sidebar tabs have no page of their own except Mini app and Boosts (handled above). Unmatched ones opened CoolServe or Me.
    if (api.route === "dashboard") {
      // One dashboard page, no separate views per sidebar item. Move only the sidebar highlight to the clicked item.
      let n = e.target.nodeType === 1 ? e.target : e.target.parentElement;
      for (let i = 0; i < 4 && n && n !== doc.body; i++, n = n.parentElement) {
        const lab = (n.textContent || "").replace(/\s+/g, " ").trim().replace(/\s*\d+$/, "").toLowerCase();
        if (/^(overview|my listings|enquiries|membership|insights|settings|概览|我的信息|咨询|会员|数据|设置)$/.test(lab)) {
          // Round 33: Insights and Settings have no page or section. Show the existing View (test) sheet naming the item.
          // Round 34: Membership has no page of its own either; same sheet. "View memberships" is unchanged.
          if (/^(insights|settings|membership|数据|设置|会员)$/.test(lab)) {
            const name = (n.textContent || "").replace(/\s+/g, " ").trim();
            api.sheet({
              title: zh ? "查看（测试）" : "View (test)",
              body: zh ? "这个页面即将推出：" + name + "。" : "This page is coming soon: " + name + ".",
              actions: [{ label: zh ? "关闭" : "Close", primary: true }],
            });
          }
          const menu = n.parentElement;
          if (menu && menu.children.length >= 6) {
            for (const item of menu.children) {
              const on = item === n;
              item.style.background = on ? "#FDECEB" : "transparent";
              item.style.color = on ? "#C1271E" : "#333";
              item.style.fontWeight = on ? "700" : "500";
              const svg = item.querySelector("svg");
              if (svg) svg.setAttribute("stroke", on ? "#C1271E" : "#666");
            }
          }
          return;
        }
      }
      // Round 18: on the phone dashboard, View on the chemical wash and gas refill rows opened the CoolServe listing.
      // Those rows have no listing page of their own. Show the existing View (test) sheet naming the row.
      // The first row is CoolServe's own listing. The installation row is left as instructed.
      {
        let m = e.target.nodeType === 1 ? e.target : e.target.parentElement;
        let isView = false;
        for (let i = 0; i < 2 && m && m !== doc.body; i++, m = m.parentElement) {
          if (/^(view|查看)$/i.test((m.textContent || "").replace(/\s+/g, " ").trim())) { isView = true; break; }
        }
        if (isView) {
          let row = m.parentElement;
          for (let i = 0; i < 5 && row && row !== doc.body; i++, row = row.parentElement) {
            const t = (row.textContent || "").replace(/\s+/g, " ").trim();
            if (/edit|编辑/i.test(t) && /boost|推广/i.test(t) && t.length > 20 && t.length < 260) break;
          }
          const rt = row ? (row.textContent || "").replace(/\s+/g, " ").trim() : "";
          if (row && row !== doc.body && /^(Aircond chemical wash|Gas refill|空调化学清洗|加氟)/.test(rt)) {
            const title = rt.replace(/\s*(Active|In review|Paused|展示中|审核中|已暂停).*$/, "").trim();
            api.sheet({
              title: zh ? "查看（测试）" : "View (test)",
              body: zh ? "暂时没有这条信息的详情页：" + title + "。没有打开其他信息。" : "There is no listing page yet for: " + title + ". No other listing was opened.",
              actions: [{ label: zh ? "关闭" : "Close", primary: true }],
            });
            return;
          }
        }
      }
      // Round 19: "Search my listings" is a label with no input, so typing is not possible. Show the existing View (test) sheet.
      {
        let m = e.target.nodeType === 1 ? e.target : e.target.parentElement;
        for (let i = 0; i < 3 && m && m !== doc.body; i++, m = m.parentElement) {
          const t = (m.textContent || "").replace(/\s+/g, " ").trim();
          if (/^(Search my listings|搜索我的信息)$/.test(t)) {
            api.sheet({
              title: zh ? "查看（测试）" : "View (test)",
              body: zh ? "这个页面即将推出。" : "This page is coming soon.",
              actions: [{ label: zh ? "关闭" : "Close", primary: true }],
            });
            return;
          }
        }
      }
      // Round 18: dashboard buttons with an existing page opened nothing. Send them to that page.
      // Buttons with no page show the existing View (test) sheet.
      {
        let m = e.target.nodeType === 1 ? e.target : e.target.parentElement;
        for (let i = 0; i < 3 && m && m !== doc.body; i++, m = m.parentElement) {
          const t = (m.textContent || "").replace(/\s+/g, " ").trim().replace(/^[+＋]\s*/, "").toLowerCase();
          const go = {
            "post a new listing": "/post", "发布新信息": "/post", "post": "/post", "发布": "/post",
            "open inbox ›": "/messages", "open inbox": "/messages", "打开消息 ›": "/messages", "打开消息": "/messages",
            "view memberships": "/business/boosts", "查看会员方案": "/business/boosts",
            "see options": "/business/boosts", "查看方案": "/business/boosts",
            "use a credit": "/business/boosts", "使用额度": "/business/boosts",
          }[t];
          if (go) { api.go(go); return; }
          if (/^(view all ›|view all|查看全部 ›|查看全部|edit mini app|编辑小程序|add ›|add|去完成 ›|去完成)$/.test(t)) {
            api.sheet({
              title: zh ? "查看（测试）" : "View (test)",
              body: zh ? "这个页面即将推出。" : "This page is coming soon.",
              actions: [{ label: zh ? "关闭" : "Close", primary: true }],
            });
            return;
          }
        }
      }
    // Round 24: dashboard enquiry rows (Nurul L., Wang X., Aiman K., Lee T.) did nothing.
    // Messages has a thread for each of these names, so the row opens Messages on that thread.
    if (api.route === "dashboard") {
      const threads = { "nurul l.": "nurul", "wang x.": "wang", "王先生": "wang", "aiman k.": "aiman", "lee t.": "lee" };
      let m = e.target.nodeType === 1 ? e.target : e.target.parentElement;
      for (let i = 0; i < 6 && m && m !== doc.body; i++, m = m.parentElement) {
        const t = (m.textContent || "").replace(/\s+/g, " ").trim();
        if (t.length > 220) break;
        const hit = Object.keys(threads).find((n) => t.toLowerCase().indexOf(n) === 0 || t.toLowerCase().indexOf(" " + n) >= 0);
        if (hit && !/Open inbox|打开消息/.test(t)) {
          state.activeThread = threads[hit];
          save();
          api.go("/messages");
          return;
        }
      }
    }
      return;
    }
    // Round 24: on the Chinese booking page, the "合计 · 2 台" / "RM 300" summary in the bottom bar opened the CoolServe listing.
    // It is a summary value, not a control, so it now stays on the booking page, like the English "Total".
    if (api.route === "booking") {
      let m = e.target.nodeType === 1 ? e.target : e.target.parentElement;
      for (let i = 0; i < 3 && m && m !== doc.body; i++, m = m.parentElement) {
        const t = (m.textContent || "").replace(/\s+/g, " ").trim();
        if (/^(合计\s*·\s*\d+\s*台|RM\s*\d+|合计\s*·\s*\d+\s*台\s*RM\s*\d+)$/.test(t) && m.closest(".tabbar")) return;
      }
    }
    // Round 33: My mini apps Clear removes the recent tiles; "All ›" has no bookings list page, so it shows the existing View (test) sheet.
    if (api.route === "mine") {
      let n = e.target.nodeType === 1 ? e.target : e.target.parentElement;
      for (let i = 0; i < 3 && n && n !== doc.body; i++, n = n.parentElement) {
        const t = (n.textContent || "").replace(/\s+/g, " ").trim();
        if (/^(Clear|清空)$/.test(t)) {
          state.mineRecentCleared = true;
          save();
          paintMineRecent(doc, api);
          return;
        }
        if (/^(All\s*›|全部\s*›)$/.test(t)) {
          api.sheet({
            title: zh ? "查看（测试）" : "View (test)",
            body: zh ? "全部预约页面即将推出。" : "The All bookings page is coming soon.",
            actions: [{ label: zh ? "关闭" : "Close", primary: true }],
          });
          return;
        }
      }
    }
    // Round 32: booking choices select with the drawn selected styles; other unmatched booking clicks stay on the booking page.
    if (api.route === "booking") {
      bookingChoice(doc, api, e.target);
      return;
    }
    // Round 40: My mini apps tiles (Following, Recently used, Earlier) did nothing. Same as the hub:
    // CoolServe opens its mini app; the others show the existing mini-app test sheet naming the tile.
    if (api.route === "mine") {
      let n = e.target.nodeType === 1 ? e.target : e.target.parentElement;
      for (let i = 0; i < 4 && n && n !== doc.body; i++, n = n.parentElement) {
        const txt = (n.textContent || "").replace(/\s+/g, " ").trim();
        if (/^(CoolServe|SparkleHome|BrightPath|KL Movers|PJ Plumbing|FixIt|HomeFix Reno|PartyPop|LittleNest|KL 搬家|PJ 水管|HomeFix 装修)$/.test(txt)) {
          if (txt === "CoolServe") { api.go("/mini/coolserve"); return; }
          api.sheet({
            title: zh ? "小程序（测试）" : "Mini app (test)",
            body: zh ? "目前只有 CoolServe 的小程序，暂未打开 " + txt + " 的小程序。" : "Only the CoolServe mini app is available for now. The mini app is not open for " + txt + ".",
            actions: [{ label: zh ? "关闭" : "Close", primary: true }],
          });
          return;
        }
        if (txt.length > 30) break;
      }
    }
    // Mini-app hub cards: CoolServe opens its mini app. Other providers have no mini app here, so say so instead of opening a listing.
    if (api.route === "hub") {
      // Recently used tiles and New verified mini apps cards did nothing. CoolServe opens its mini app; the others get the existing mini-app test sheet.
      {
        let n = e.target.nodeType === 1 ? e.target : e.target.parentElement;
        for (let i = 0; i < 5 && n && n !== doc.body; i++, n = n.parentElement) {
          const txt = (n.textContent || "").replace(/\s+/g, " ").trim();
          const recent = /^(CoolServe|SparkleHome|KL Movers|BrightPath|PJ Plumbing|KL 搬家|PJ 水管)$/.test(txt);
          const fresh = /^(LittleNest Childcare|FixIt Repairs|LittleNest 托育|FixIt 家电维修)/.test(txt) && txt.length < 80 && !/(Open|打开)$/.test(txt);
          if (recent || fresh) {
            if (/^CoolServe$/.test(txt)) { api.go("/mini/coolserve"); return; }
            const name = txt.replace(/\s*(SSM · PJ|ID verified · SS2|SSM 注册 · PJ|身份已认证 · SS2).*$/, "").trim();
            api.sheet({
              title: zh ? "小程序（测试）" : "Mini app (test)",
              body: zh ? "目前只有 CoolServe 的小程序，暂未打开 " + name + " 的小程序。" : "Only the CoolServe mini app is available for now. The mini app is not open for " + name + ".",
              actions: [{ label: zh ? "关闭" : "Close", primary: true }],
            });
            return;
          }
        }
      }
      let n = e.target.nodeType === 1 ? e.target : e.target.parentElement;
      let card = null;
      for (let i = 0; i < 6 && n && n !== doc.body; i++, n = n.parentElement) {
        const txt = (n.textContent || "").replace(/\s+/g, " ").trim();
        if (txt.length > 20 && txt.length < 260 && /(open|打开)$/i.test(txt) && /\(\d+\)|★|\d\.\d/.test(txt)) { card = n; break; }
      }
      const openBtn = (() => { let m = e.target.nodeType === 1 ? e.target : e.target.parentElement; for (let i=0;i<3&&m;i++,m=m.parentElement) { const t=(m.textContent||"").trim(); if (/^(Open|打开)$/.test(t)) return true; } return false; })();
      if (card || openBtn) {
        let box = card;
        if (!box && openBtn) { box = e.target.nodeType === 1 ? e.target : e.target.parentElement; for (let i=0;i<6&&box;i++) { if ((box.textContent||"").length > 30) break; box = box.parentElement; } }
        const txt = (box && box.textContent) || "";
        if (/coolserve/i.test(txt)) { api.go("/mini/coolserve"); return; }
        const name = (txt.replace(/\s+/g, " ").trim().split(/\s\d\.\d|\s★/)[0] || "").replace(/\s*(Open|打开)$/, "").trim();
        api.sheet({
          title: zh ? "小程序（测试）" : "Mini app (test)",
          body: zh ? "目前只有 CoolServe 的小程序。" + (name ? "这里不会打开 " + name + " 的小程序。" : "") : "Only the CoolServe mini app is available for now." + (name ? " It does not open the mini app for " + name + "." : ""),
          actions: [{ label: zh ? "关闭" : "Close", primary: true }],
        });
        return;
      }
      return;
    }
    // Round 19: Boosts "Use a trial credit" buttons and the "Free trial" labels did nothing. Show the existing View (test) sheet. No payment or trial flow is added.
    if (api.route === "boosts") {
      let node = e.target.nodeType === 1 ? e.target : e.target.parentElement;
      for (let i = 0; i < 2 && node && node !== doc.body; i++, node = node.parentElement) {
        const t = (node.textContent || "").replace(/\s+/g, " ").trim();
        if (/^(Free trial|免费试用)$/.test(t)) {
          api.sheet({
            title: zh ? "查看（测试）" : "View (test)",
            body: zh ? "这个页面即将推出。" : "This page is coming soon.",
            actions: [{ label: zh ? "关闭" : "Close", primary: true }],
          });
          return;
        }
      }
    }
    // Round 18: on desktop Boosts, the payment labels sit inside the Featured preview block, so they opened the CoolServe listing.
    // They have no page. Show the existing View (test) sheet naming the label. Nothing is paid.
    if (api.route === "boosts") {
      let node = e.target.nodeType === 1 ? e.target : e.target.parentElement;
      for (let i = 0; i < 3 && node && node !== doc.body; i++, node = node.parentElement) {
        const t = (node.textContent || "").replace(/\s+/g, " ").trim();
        if (/^(DuitNow QR|FPX online banking|FPX 网上银行|Card|银行卡)$/.test(t)) {
          api.sheet({
            title: zh ? "查看（测试）" : "View (test)",
            body: zh ? "这个页面即将推出。" : "This page is coming soon.",
            actions: [{ label: zh ? "关闭" : "Close", primary: true }],
          });
          return;
        }
      }
    }
    // Round 19: Help topic cards, popular chips, article links and FAQ questions did nothing. Show the existing View (test) sheet naming the item.
    // Round 24: FAQ rows that already include an answer toggle that answer open/closed. No FAQ answers are invented.
    if (api.route === "help") {
      let node = e.target.nodeType === 1 ? e.target : e.target.parentElement;
      let name = "";
      for (let i = 0; i < 5 && node && node !== doc.body; i++, node = node.parentElement) {
        const st = node.getAttribute("style") || "";
        const pst = (node.parentElement && node.parentElement.getAttribute("style")) || "";
        const t = (node.textContent || "").replace(/\s+/g, " ").trim();
        const chip = node.tagName === "SPAN" && /border-radius:14px/.test(st) && t.length < 40;
        const card = (/padding:\s*18px/.test(st) || /padding:12px/.test(st)) && /display:flex/.test(st) && node.querySelector("div[style*='font-weight:800']") && t.length < 120;
        const article = /border-bottom/.test(pst) && /space-between/.test(pst) && node.tagName === "SPAN" && t.length < 80;
        const faqItem = (/padding:16px 0/.test(st) || /padding:12px 0/.test(st)) && /border-bottom/.test(st) && node.querySelector("svg");
        if (faqItem) {
          const head = node.firstElementChild;
          const ans = [...node.children].find((ch) => ch !== head && /font-size:\s*(14px|12\.5px)/.test(ch.getAttribute("style") || ""));
          const chev = node.querySelector("span[style*='transform']");
          if (ans) {
            const isOpen = ans.getAttribute("data-m58-faq") === "1" || (ans.getAttribute("data-m58-faq") == null && ans.style.display !== "none");
            ans.style.display = isOpen ? "none" : "";
            ans.setAttribute("data-m58-faq", isOpen ? "0" : "1");
            if (chev) chev.style.transform = isOpen ? "rotate(0deg)" : "rotate(180deg)";
            return;
          }
          // Round 40: Help FAQ rows after the first have no answer on the page, so they did nothing.
          // No answers are invented. Show the existing help View (test) sheet naming the question.
          name = ((head && head.textContent) || t).replace(/\s+/g, " ").trim();
          break;
        }
        if (card) { const title = node.querySelector("div[style*='font-weight:800']"); name = ((title && title.textContent) || t).replace(/\s+/g, " ").trim(); break; }
        if (chip || article) { name = t; break; }
      }
      if (name) {
        api.sheet({
          title: zh ? "查看（测试）" : "View (test)",
          body: zh ? "这篇帮助文章即将推出：" + name + "。" : "This help article is coming soon: " + name + ".",
          actions: [{ label: zh ? "关闭" : "Close", primary: true }],
        });
        return;
      }
    }
    // Similar-services cards. Aiman's card has its own page. The chemical wash promo (SparkleHome on Boosts) and the
    // office maintenance card have no listing page, so name them in the existing "View (test)" sheet instead of opening CoolServe.
    // The installation card is CoolServe's own dashboard listing and is left as it is.
    {
      // Similar cards use .card; phone-width search rows do not, so fall back to the row holding the title.
      let card = e.target.closest && e.target.closest(".card");
      // Desktop search wraps all rows in one .card, so a big .card is not a single listing.
      if (card && (card.textContent || "").replace(/\s+/g, " ").trim().length >= 320) card = null;
      if (!card) {
        let m = e.target.nodeType === 1 ? e.target : e.target.parentElement;
        for (let i = 0; i < 5 && m && m !== doc.body; i++, m = m.parentElement) {
          const st = m.getAttribute("style") || "";
          // Boosts "How Featured looks in results" preview rows have no border.
          const boostPreview = api.route === "boosts" && /display:\s*flex/.test(st) && m.children.length === 2;
          if (m.querySelector && m.querySelector(".clamp2") && (/border-bottom/.test(st) || boostPreview)) { card = m; break; }
        }
      }
      const t = card ? (card.textContent || "").replace(/\s+/g, " ").trim() : "";
      if (card && t.length < 320) {
        if (/^(Aircond repair, gas refill & installation – 30-day|空调维修、加氟、安装 – 30 天保修)/.test(t)) {
          api.go("/l/aircond-repair");
          return;
        }
        if (/^(Aircond chemical wash promo|空调化学清洗优惠|Office & shop lot aircond maintenance contract|办公室及店面空调保养合约|Aircond troubleshooting & water leak|空调故障排查及漏水维修|Cassette aircond service|商铺及餐厅天花嵌入式空调清洗|Aircond filter cleaning|家用空调滤网清洗|Portable aircond rental|活动用移动空调出租)/.test(t)) {
          const titleEl = card.querySelector(".clamp2");
          const listing = ((titleEl ? titleEl.textContent : t) || "").replace(/\s+/g, " ").trim();
          api.sheet({
            title: zh ? "查看（测试）" : "View (test)",
            body: zh
              ? "暂时没有这条信息的详情页：" + listing + "。没有打开其他信息。"
              : "There is no listing page yet for: " + listing + ". No other listing was opened.",
            actions: [{ label: zh ? "关闭" : "Close", primary: true }],
          });
          return;
        }
      }
    }
    // Round 16: Save search has no page. It opened the CoolServe listing. Show the existing View (test) sheet instead.
    {
      let node = e.target, saveText = "";
      for (let i = 0; i < 4 && node && node !== doc.body; i++, node = node.parentElement) {
        const t = (node.textContent || "").replace(/\s+/g, " ").trim();
        if (t.length > 60) break;
        if (/^(Save search( & get alerts in the app)?|保存搜索|在 App 中保存搜索并接收提醒)$/.test(t)) { saveText = t; break; }
      }
      if (saveText && (api.route === "results" || api.route === "search" || api.route === "category")) {
        api.sheet({
          title: zh ? "查看（测试）" : "View (test)",
          body: zh ? "这个页面即将推出。" : "This page is coming soon.",
          actions: [{ label: zh ? "关闭" : "Close", primary: true }],
        });
        return;
      }
    }
    // Round 18: the Messages header chat/notification icon with the badge has no page. Show the existing View (test) sheet.
    {
      const bell = e.target.closest && e.target.closest("div");
      if (bell && api.route === "messages" && bell.querySelector("svg path[d^='M4 5.5A2.5']") && bell.getBoundingClientRect().top < 160) {
        api.sheet({
          title: zh ? "查看（测试）" : "View (test)",
          body: zh ? "这个页面即将推出。" : "This page is coming soon.",
          actions: [{ label: zh ? "关闭" : "Close", primary: true }],
        });
        return;
      }
    }
    // Round 18: on phone width the share toast covered the Description. Put the share toast at the top, like the posted toast.
    {
      const shareBtn = e.target.closest && e.target.closest("span,div,button");
      const shareIcon = api.route === "detail" && ((shareBtn && /^(share|分享)$/i.test((shareBtn.textContent || "").trim())) || (e.target.closest && e.target.closest("svg") && (e.target.closest("svg").innerHTML.includes("M8.2 10.8l7-4"))));
      if (shareIcon && window.innerWidth < 820) {
        setTimeout(() => {
          const t = document.getElementById("toast");
          if (t && t.classList.contains("show")) {
            t.style.top = "104px";
            t.style.bottom = "auto";
            setTimeout(() => { t.style.top = ""; t.style.bottom = ""; }, 2700);
          }
        }, 0);
      }
    }
    // Round 12: home sofa card has no listing page. Show the existing View (test) sheet naming it instead of staying silent.
    if (api.route === "home") {
      const sofaCard = e.target.closest && e.target.closest("div");
      let node = e.target, sofaText = "";
      for (let i = 0; i < 6 && node; i++, node = node.parentElement) {
        const t = (node.textContent || "").replace(/\s+/g, " ").trim();
        if (t.length > 300) break;
        if (/^(3-seater fabric sofa|三人布艺沙发)/.test(t) || (/sofa, good condition|沙发，成色好/.test(t) && t.length < 200)) { sofaText = t; break; }
      }
      if (sofaText) {
        const n = zh ? "三人布艺沙发，成色好" : "3-seater fabric sofa, good condition";
        api.sheet({
        title: zh ? "查看（测试）" : "View (test)",
        body: zh ? "暂时没有这条信息的详情页：" + n + "。没有打开其他信息。" : "There is no listing page yet for: " + n + ". No other listing was opened.",
        actions: [{ label: zh ? "关闭" : "Close", primary: true }],
      });
        return;
      }
    }

    // Round 14: Preview in results is the user's own draft. Open the user's test listing, not CoolServe.
    if (api.route === "post" || api.route === "draft") {
      let node = e.target;
      let preview = false;
      for (let i = 0; i < 8 && node && node !== doc.body; i++) {
        const t = (node.textContent || "").replace(/\s+/g, " ").trim();
        // Round 39: on the Chinese post page the right column also holds "第 1 步 · 你已添加" and the "2 步轻松发布" help,
        // and those opened the preview listing. Only the preview card itself (text starts with the heading) counts.
        if (t.length < 500 && (/^Preview in results/.test(t) || /^在搜索结果中的预览/.test(t))) { preview = true; break; }
        node = node.parentElement;
      }
      if (preview) {
        const listing = previewListingFromDraft(api);
        api.go("/l/" + listing.id);
        return;
      }
    }

    // Round 32: tapping a photo tag (hint: "tap a tag to remove") opened the CoolServe listing. Remove that tag and stay on the draft.
    if (api.route === "edit" || api.route === "post" || api.route === "draft") {
      const t0 = e.target.nodeType === 1 ? e.target : e.target.parentElement;
      const tag = t0 && t0.closest ? t0.closest("span") : null;
      const ts = tag ? (tag.getAttribute("style") || "").replace(/\s/g, "") : "";
      const head = taggedHead(doc);
      const row = head && head.parentElement ? head.parentElement.nextElementSibling : null;
      if (tag && row && row.contains(tag) && /border-radius:10px/.test(ts) && /background:#FFF5F4/.test(ts)) {
        let slot = tag.parentElement;
        while (slot && slot.parentElement !== row) slot = slot.parentElement;
        if (slot) {
          if (!slot.hasAttribute("data-m58-tag-orig")) slot.setAttribute("data-m58-tag-orig", String([...row.children].indexOf(slot)));
          const key = api.route === "edit" ? "edit" : "post";
          if (!state.photoTagsRemoved) state.photoTagsRemoved = {};
          const gone = state.photoTagsRemoved[key] || [];
          const id = slot.getAttribute("data-m58-tag-orig") + ":" + (tag.textContent || "").trim();
          if (!gone.includes(id)) gone.push(id);
          state.photoTagsRemoved[key] = gone;
          tag.remove();
          save();
        }
        return;
      }
    }
    // Round 22: x on a tagged photo opened the CoolServe listing. Remove that photo and update the existing count.
    if (api.route === "edit" || api.route === "post" || api.route === "draft") {
      let x = e.target.nodeType === 1 ? e.target : e.target.parentElement;
      const mark = x && x.closest ? x.closest("span") : null;
      const ms = mark ? (mark.getAttribute("style") || "").replace(/\s/g, "") : "";
      const head = taggedHead(doc);
      const row = head && head.parentElement ? head.parentElement.nextElementSibling : null;
      if (mark && row && row.contains(mark) && /position:absolute/.test(ms) && /right:5px/.test(ms) && /top:5px/.test(ms) && mark.querySelector("svg")) {
        let slot = mark.parentElement;
        while (slot && slot.parentElement !== row) slot = slot.parentElement;
        if (slot) {
          const key = api.route === "edit" ? "edit" : "post";
          if (!state.taggedRemoved) state.taggedRemoved = {};
          if (slot.hasAttribute("data-m58-upload")) {
            state.photo = null;
            slot.remove();
          } else {
            const i = Number(slot.getAttribute("data-m58-tag-orig"));
            const gone = state.taggedRemoved[key] || [];
            if (!gone.includes(i)) gone.push(i);
            state.taggedRemoved[key] = gone;
          }
          save();
          applyTaggedRemovals(doc, api);
        }
        return;
      }
    }
    // Round 23: post draft, tweak, full form, edit full form and image bank controls that opened the CoolServe listing.
    // Add from image bank / 从图库添加 opens the existing image bank. Cancel / 取消 on tweak and on the image bank returns to the draft.
    // The other controls have no page or behaviour here, so they show the existing View (test) sheet. No tags, dropdown options or rewritten text are added.
    if (/^(post|draft|tweak|form|editform|bank)$/.test(api.route)) {
      const viewSheet = () => api.sheet({
        title: zh ? "查看（测试）" : "View (test)",
        body: zh ? "这个页面即将推出。" : "This page is coming soon.",
        actions: [{ label: zh ? "关闭" : "Close", primary: true }],
      });
      let node = e.target.nodeType === 1 ? e.target : e.target.parentElement;
      for (let i = 0; i < 3 && node && node !== doc.body; i++, node = node.parentElement) {
        const t = (node.textContent || "").replace(/\s+/g, " ").trim();
        if (api.route === "tweak" && /^(Add from image bank|从图库添加)$/.test(t)) { api.go("/post/bank"); return; }
        if ((api.route === "tweak" || api.route === "bank") && /^(Cancel|取消)$/.test(t)) { api.go("/post/draft"); return; }
        if (/^(post|draft)$/.test(api.route) && /^(\+\s*)?(Add tag|添加标签)$/.test(t)) { viewSheet(); return; }
        if (/^(post|draft)$/.test(api.route) && /^(Also draft in 中文|同时生成 English 草稿)/.test(t) && t.length < 80) { viewSheet(); return; }
        if (api.route === "tweak" && /^(Make shorter|Add my services|Rewrite|改短一些|补充我的服务|重写)$/.test(t)) { viewSheet(); return; }
        if (api.route === "tweak" && /^(from \/ per unit|起 \/ 每台)\s*▾?$/.test(t)) { viewSheet(); return; }
        if ((api.route === "form" || api.route === "editform") && /^(Help me write this with AI|用 AI 帮我写)$/.test(t)) { viewSheet(); return; }
        if ((api.route === "form" || api.route === "editform") && /^(from \/ per unit|起 \/ 每台)\s*▾?$/.test(t)) { viewSheet(); return; }
        if ((api.route === "form" || api.route === "editform") && /^(Add \(\d+\)|添加 \(\d+\))$/.test(t)) { viewSheet(); return; }
        // Round 23: Cancel on the image bank panel beside the full form / edit full form, and the bottom Cancel on the edit full form, opened the CoolServe listing.
        // The panel Cancel stays on the page. The bottom Cancel goes back to Edit listing, or to the post draft from the full form.
        if ((api.route === "form" || api.route === "editform") && /^(Cancel|取消)$/.test(t)) {
          const inBank = !!(node.parentElement && /Image bank|图库/.test(node.parentElement.textContent || ""));
          if (inBank) return;
          api.go(api.route === "editform" ? "/post/edit" : "/post/draft");
          return;
        }
        // Round 23: category names in that image bank panel opened the CoolServe listing. Filter the panel with the image bank's own category filter.
        if ((api.route === "form" || api.route === "editform") && /^(Aircond service|Cleaning|Moving|Repairs|Second-hand|Rent & rooms|Cars|Jobs|Tuition|Renovation|Events|空调服务|清洁|搬家|维修|二手|租房|二手车|找工作|家教|装修|活动策划)$/.test(t)) {
          const rail = node.parentElement;
          if (rail && /Aircond service|空调服务/.test(rail.textContent || "") && rail.children.length >= 4) { showSideBankCategory(doc, api, rail, t); return; }
        }
      }
    }
    // Round 23: CoolServe mini app. Copy / 复制 opened the CoolServe listing; it now shows the existing "Link copied (test)" toast.
    // Book a service / 预约服务 did nothing; it now opens the existing booking page, like the Book buttons. Follow / 关注 did nothing and has no page, so it shows the existing View (test) sheet.
    if (api.route === "provider") {
      let node = e.target.nodeType === 1 ? e.target : e.target.parentElement;
      for (let i = 0; i < 3 && node && node !== doc.body; i++, node = node.parentElement) {
        const t = (node.textContent || "").replace(/\s+/g, " ").trim();
        if (/^(Copy|复制)$/.test(t)) { copyListingLink(api); return; }
        if (/^(Book a service|预约服务)$/.test(t)) { api.go("/mini/book"); return; }
        if (/^(\+\s*)?(Follow|关注)$/.test(t)) {
          api.sheet({
            title: zh ? "查看（测试）" : "View (test)",
            body: zh ? "这个页面即将推出。" : "This page is coming soon.",
            actions: [{ label: zh ? "关闭" : "Close", primary: true }],
          });
          return;
        }
      }
    }
    // Round 23: Boost checkout. The "7 days" / "7 天" value in the Order summary opened the CoolServe listing. It is not a control; stay on checkout.
    if (api.route === "checkout") {
      let node = e.target.nodeType === 1 ? e.target : e.target.parentElement;
      for (let i = 0; i < 3 && node && node !== doc.body; i++, node = node.parentElement) {
        const t = (node.textContent || "").replace(/\s+/g, " ").trim();
        if (/^(7 days|7 天)$/.test(t) && node.parentElement && /^(Duration|时长|推广时长)$/.test(((node.parentElement.children[0] || {}).textContent || "").trim())) return;
      }
    }
    // Round 22: Edit listing page. Skip and Use suggestion opened the CoolServe listing. Skip hides the suggestion box.
    // Use suggestion writes the suggested description, taken from the suggestion text already on the page, into Description.
    // Pause listing, Mark as done, Delete listing and Cancel did nothing; they show the existing View (test) sheet.
    if (api.route === "edit") {
      let node = e.target.nodeType === 1 ? e.target : e.target.parentElement;
      for (let i = 0; i < 3 && node && node !== doc.body; i++, node = node.parentElement) {
        const t = (node.textContent || "").replace(/\s+/g, " ").trim().toLowerCase();
        if (/^(skip|跳过)$/.test(t)) {
          const box = node.parentElement && node.parentElement.parentElement;
          if (box) box.style.display = "none";
          return;
        }
        if (/^(use suggestion|采用建议)$/.test(t)) {
          const box = node.parentElement && node.parentElement.parentElement;
          const sug = box ? [...box.children].find((c) => c.querySelector && c.querySelector("b")) : null;
          const labels = [...doc.querySelectorAll("div,span")].filter((x) => x.children.length === 0 && /^(Description|详情描述|描述)$/.test((x.textContent || "").trim()));
          const lab = labels.find((x) => x.nextElementSibling);
          if (sug && lab) {
            // Round 23: replacing the whole Description with the shortened suggestion dropped the other sentences.
            // Apply the suggestion inside the existing Description: change "PJ and Subang" to the suggestion's own
            // "PJ, Subang and Shah Alam" (ZH "PJ 和 Subang" to "PJ、Subang 和 Shah Alam"). Other sentences stay.
            const sugText = (sug.textContent || "").replace(/\s+/g, " ").trim();
            const desc = lab.nextElementSibling;
            const cur = desc.textContent || "";
            const enNew = (sugText.match(/Same-day slots in (PJ, Subang and Shah Alam)\./) || [])[1];
            const zhNew = (sugText.match(/(PJ、Subang 和 Shah Alam) 可当天上门/) || [])[1];
            if (enNew && cur.includes("Same-day slots in PJ and Subang.")) {
              desc.textContent = cur.replace("Same-day slots in PJ and Subang.", "Same-day slots in " + enNew + ".");
            } else if (zhNew && cur.includes("PJ 和 Subang 可当天上门")) {
              desc.textContent = cur.replace("PJ 和 Subang 可当天上门", zhNew + " 可当天上门");
            }
          }
          if (box) box.style.display = "none";
          return;
        }
        // Round 42: the description line under Pause listing / Mark as done / Delete listing on Edit listing did nothing,
        // while the row title shows the View (test) sheet. The description line now shows the same sheet.
        if (/^(pause listing|mark as done|delete listing|cancel|暂停展示|标记为已完成|删除信息|取消)$/.test(t)
          || /^(hide it for now; turn it back on any time\.|for example, the item is sold or the job is filled\.|removes it permanently\..*|暂时隐藏，可随时重新开启。|例如物品已售出或职位已招满。|永久删除。.*)$/.test(t)) {
          api.sheet({
            title: zh ? "查看（测试）" : "View (test)",
            body: zh ? "这个页面即将推出。" : "This page is coming soon.",
            actions: [{ label: zh ? "关闭" : "Close", primary: true }],
          });
          return;
        }
      }
    }
    // Round 21: the setup page is prefilled with CoolServe Aircond, so unmatched clicks fell through to the CoolServe listing
    // (field labels, the business address, photo tiles, draft text). Stay on the setup page instead.
    if (api.route === "steps") return;
    // Round 42: on the edit full form (/post/edit/form), "View listing" / 查看信息 did nothing. Same destination as on Edit listing.
    if (api.route === "editform") {
      let node = e.target.nodeType === 1 ? e.target : e.target.parentElement;
      for (let i = 0; i < 3 && node && node !== doc.body; i++, node = node.parentElement) {
        const t = (node.textContent || "").replace(/\s+/g, " ").trim();
        if (/^(View listing|查看信息|查看刊登)$/.test(t)) { api.go("/l/coolserve"); return; }
      }
    }
    // Round 42: on the edit full form, Pause listing / Mark as done / Delete listing did nothing.
    // On Edit listing they show the existing View (test) sheet. Same sheet here.
    if (api.route === "editform") {
      let node = e.target.nodeType === 1 ? e.target : e.target.parentElement;
      for (let i = 0; i < 4 && node && node !== doc.body; i++, node = node.parentElement) {
        const t = (node.textContent || "").replace(/\s+/g, " ").trim().toLowerCase();
        if (/^(pause listing|mark as done|delete listing|暂停展示|标记为已完成|删除信息)(hide it for now.*|for example.*|removes it permanently.*|暂时隐藏.*|例如.*|永久删除.*)?$/.test(t) && t.length < 120) {
          api.sheet({
            title: zh ? "查看（测试）" : "View (test)",
            body: zh ? "这个页面即将推出。" : "This page is coming soon.",
            actions: [{ label: zh ? "关闭" : "Close", primary: true }],
          });
          return;
        }
      }
    }
    // Round 35: "View listing" / 查看信息 on Edit listing reached the CoolServe listing only through the fallback below.
    if (api.route === "edit") {
      let node = e.target.nodeType === 1 ? e.target : e.target.parentElement;
      for (let i = 0; i < 3 && node && node !== doc.body; i++, node = node.parentElement) {
        const t = (node.textContent || "").replace(/\s+/g, " ").trim();
        if (/^(View listing|查看信息|查看刊登)$/.test(t)) { api.go("/l/coolserve"); return; }
      }
    }
    // Round 39: breadcrumb "Home" / 首页 on Messages, Post a listing, the full form, draft preview and Edit listing
    // did nothing. It goes home, like the listing and search breadcrumbs.
    if (["messages", "post", "form", "draft", "edit", "editform", "tweak"].includes(api.route)) {
      const el0 = e.target.nodeType === 1 ? e.target : e.target.parentElement;
      const t0 = ((el0 && el0.textContent) || "").trim();
      if (/^(Home|首页)$/.test(t0)) {
        const row = el0.parentElement;
        const rt = ((row && row.textContent) || "").replace(/\s+/g, " ").trim();
        if (/^(Home|首页)\s*›/.test(rt) && rt.length < 60) { api.go("/"); return; }
      }
    }
    // Round 35: on the post flow, field labels and text (Category, Title, Price, Service area, Description, Tags, Cover,
    // "AI tagged your photos") fell through to the CoolServe listing. Handled controls have already returned above. Stay on the page.
    if (/^(post|draft|tweak|edit|form|editform)$/.test(api.route)) return;
    // Round 35: Chinese footer headings and text (商家服务, 关于, 热门搜索, 分类) fell through to the deep-clean listing,
    // because the footer column text mentions 家庭清洁. Footer links are handled above. Stay on the page.
    {
      const ft = e.target && e.target.closest ? e.target.closest("footer, [style*='FAFAFA']") : null;
      if (ft && /热门搜索|Popular searches/.test(ft.textContent || "") && /© 2026/.test(ft.textContent || "")) return;
    }
    // Round 36: text that fell through to the listing fallback and opened the wrong page.
    {
      const near = [];
      let n = e.target.nodeType === 1 ? e.target : e.target.parentElement;
      for (let i = 0; i < 4 && n && n !== doc.body; i++, n = n.parentElement) near.push((n.textContent || "").replace(/\s+/g, " ").trim());
      const has = (re) => near.some((t) => re.test(t));
      // Expired page breadcrumb "Home" / 首页 opened the CoolServe listing. It goes home, like "Back to home".
      if (api.route === "expired" && has(/^(Home|首页)$/)) {
        const crumb = e.target.closest && e.target.closest("div");
        if (crumb && /›/.test(crumb.textContent || "") && (crumb.textContent || "").length < 80) { api.go("/"); return; }
      }
      // Chinese expired page: breadcrumb 本地服务, "查看 PJ 冷气维修" and "返回首页" opened the CoolServe listing.
      // Follow the English page: Local Services category, aircond search, home.
      if (api.route === "expired" && zh) {
        if (has(/^本地服务$/) && e.target.closest && /›/.test((e.target.closest("div") || {}).textContent || "") && ((e.target.closest("div") || {}).textContent || "").length < 80) { api.go("/category/services"); return; }
        if (has(/^查看 PJ 冷气维修$/)) { api.go("/search?q=" + encodeURIComponent("空调维修")); return; }
        if (has(/^返回首页$/)) { api.go("/"); return; }
      }
      // Round 36 (continued): listing breadcrumb "Home" / 首页 did nothing. It goes home.
      if (api.route === "detail" && has(/^(Home|首页)$/)) {
        const crumb = e.target.closest && e.target.closest("div");
        const ct = ((crumb && crumb.textContent) || "").replace(/\s+/g, " ").trim();
        // Round 37: this only covered Local Services listings. Home on Rent, Jobs and Cars listing breadcrumbs still did nothing.
        // Round 52: the laptop listing breadcrumb is "Home › Second-hand › ...", so Home / 首页 there did nothing.
        if (/^(Home\s*(Local Services|Rent|Jobs|Cars|Property|Second-hand)|首页\s*(本地服务|租房|找工作|二手车|二手房|二手))/.test(ct) && ct.length < 90) { api.go("/"); return; }
      }
      // Round 37/38: listing breadcrumb "Aircond service in Petaling Jaya" / PJ 冷气维修.
      // Confirmed from screenshots: open the aircond results (search), not only Local Services.
      if (api.route === "detail" && has(/^(Aircond service in Petaling Jaya|PJ 冷气维修)$/)) {
        const a = e.target.closest && e.target.closest("a");
        const crumb = a && a.parentElement;
        const ct = ((crumb && crumb.textContent) || "").replace(/\s+/g, " ").trim();
        if (a && /^(Home|首页)/.test(ct) && ct.length < 90) {
          api.go(zh ? "/search?q=" + encodeURIComponent("空调维修") : "/search?q=aircond");
          return;
        }
      }
      // Round 37: on the Chinese expired page the provider row text ("CoolServe 空调服务", "该商家仍在营业 · 查看全部服务并预约")
      // opened the removed CoolServe listing. The English row stays on the expired page. 打开 still opens the mini app (handled above).
      if (api.route === "expired" && zh && !has(/^(打开|Open)$/)) {
        let m = e.target.nodeType === 1 ? e.target : e.target.parentElement;
        for (let i = 0; i < 5 && m && m !== doc.body; i++, m = m.parentElement) {
          const t = (m.textContent || "").replace(/\s+/g, " ").trim();
          if (/^CoolServe 空调服务\s*小程序/.test(t) && /该商家仍在营业/.test(t) && t.length < 120) return;
          if (t.length > 120) break;
        }
      }
      // Expired page breadcrumb "Aircond service" / 空调维修 opened the removed CoolServe listing. Open the Local Services category, like the Local Services crumb.
      if (api.route === "expired" && has(/^(Aircond service|空调维修)$/)) {
        const crumb = e.target.closest && e.target.closest("div");
        const ct = ((crumb && crumb.textContent) || "");
        if (/›/.test(ct) && ct.length < 80) { api.go("/category/services"); return; }
      }
      // Round 36 (continued): text in the expired page notice ("Expired or removed", "The link you opened", the removed listing title and price)
      // opened the removed CoolServe listing. It is not a link. Stay on the expired page.
      if (api.route === "expired") {
        let m = e.target.nodeType === 1 ? e.target : e.target.parentElement;
        for (let i = 0; i < 7 && m && m !== doc.body; i++, m = m.parentElement) {
          const t = (m.textContent || "").replace(/\s+/g, " ").trim();
          if (/^(Expired or removed|已过期或已删除)/.test(t) && t.length < 420) return;
          if (t.length > 420) break;
        }
      }
      // Round 36/37/38: expired page "See all" / 查看全部. Confirmed: open aircond service results.
      if (api.route === "expired" && has(/^See all in Petaling Jaya\s*›?$|^查看 Petaling Jaya 全部\s*›?$|^See all\s*›$|^查看全部\s*›$/)) {
        api.go(zh ? "/search?q=" + encodeURIComponent("空调维修") : "/search?q=aircond");
        return;
      }
      // Listing "Service packages" rows are part of this listing. "Deep clean, 1 unit · 30-day warranty" opened the deep-clean listing.
      if (api.route === "detail") {
        let m = e.target.nodeType === 1 ? e.target : e.target.parentElement;
        for (let i = 0; i < 6 && m && m !== doc.body; i++, m = m.parentElement) {
          const t = (m.textContent || "").replace(/\s+/g, " ").trim();
          if (/^(Service packages|服务套餐)/.test(t) && t.length < 400) return;
          if (t.length > 400) break;
        }
      }
      // Boost checkout: choice descriptions select their card, like the choice title. Other checkout text stays on the page.
      if (api.route === "checkout") {
        let card = e.target.nodeType === 1 ? e.target : e.target.parentElement;
        while (card && card !== doc.body && !/border:1\.5px/.test((card.getAttribute("style") || "").replace(/\s/g, ""))) card = card.parentElement;
        if (card && card !== doc.body && card.parentElement && /^(Bump|Featured|Urgent)/.test((card.textContent || "").trim()) || (card && card !== doc.body && /^(刷新置顶|精选|加急)/.test((card.textContent || "").trim()))) {
          const title = [...card.querySelectorAll("span,div")].find((x) => /^(Bump|刷新置顶|Featured|精选|Urgent \/ Highlight|加急 \/ 醒目)$/.test((x.textContent || "").trim()));
          if (title && title !== e.target) { title.click(); return; }
          if (title) return;
        }
        return;
      }
      // Community subtitle, image bank captions and the suggested category word, the phone home heading 按地区热门搜索,
      // and services FAQ questions and answers opened a listing. None is a link. Stay on the page.
      if (api.route === "community" || api.route === "bank") return;
      if (api.route === "home" && has(/^按地区热门搜索$/)) return;
      if (api.route === "category" || api.route === "search") {
        let m = e.target.nodeType === 1 ? e.target : e.target.parentElement;
        for (let i = 0; i < 5 && m && m !== doc.body; i++, m = m.parentElement) {
          const t = (m.textContent || "").replace(/\s+/g, " ").trim();
          if (/^(About |关于 )/.test(t) && /[?？]/.test(t)) return;
        }
      }
    }
    // Round 37: on other listings (Surian 798 and similar), plain text such as "The apartment", "1/1",
    // "Furnished" and the description opened the CoolServe listing. If the fallback finds a different listing
    // than the one on screen, stay, unless the click is inside a similar-listing card (those still open).
    if (api.route === "detail") {
      const here = (api.path.match(/\/l\/([^/?#]+)/) || [])[1];
      const target = listingFrom(e.target);
      if (target && here && target !== here) {
        let m = e.target.nodeType === 1 ? e.target : e.target.parentElement;
        let similar = false;
        for (let i = 0; i < 8 && m && m !== doc.body; i++, m = m.parentElement) {
          // Round 45: the phone similar-services grid is repeat(2), so the installation card on phone Aiman / ZH did nothing.
          if (/repeat\([24]/.test((m.getAttribute("style") || "").replace(/\s/g, ""))) { similar = true; break; }
        }
        if (!similar) return;
      }
    }
    // Round 49: the "›" separators in the expired page breadcrumb opened the removed CoolServe listing.
    // A separator is not a link. Stay on the expired page.
    if (api.route === "expired") {
      const sp = e.target && e.target.nodeType === 1 ? e.target : e.target && e.target.parentElement;
      const pt = ((sp && sp.parentElement && sp.parentElement.textContent) || "").replace(/\s+/g, " ").trim();
      if (sp && (sp.textContent || "").trim() === "›" && /^(Home|首页)\s*›/.test(pt) && pt.length < 90) return;
    }
    // Round 49: on desktop Local Services results, "View mini app ›" / 查看小程序 › on the CoolServe featured card
    // opened the CoolServe listing. It names the mini app, so it opens the existing CoolServe mini app.
    // The same link on the PJ Cassette Care card keeps its existing View (test) sheet.
    if (api.route === "category" || api.route === "search") {
      const vm = e.target && e.target.nodeType === 1 ? e.target : e.target && e.target.parentElement;
      const vt = ((vm && vm.textContent) || "").replace(/\s+/g, " ").trim();
      if (/^(View mini app|查看小程序)\s*›?$/.test(vt) && listingFrom(vm) === "coolserve") { api.go("/mini/coolserve"); return; }
    }
    // Round 49: on the CoolServe listing, clicking a review tag (On time 96% / Clean work / Fair price,
    // 准时 96% / 干净整洁 / 价格公道) fell through to the listing fallback, which opened /l/coolserve again.
    // The page reloaded at the top. Stay on the page so the reviews remain in view. The tags do not select or filter.
    if (api.route === "detail") {
      const tagEl = e.target && e.target.nodeType === 1 ? e.target : e.target && e.target.parentElement;
      const tagText = ((tagEl && tagEl.textContent) || "").replace(/\s+/g, " ").trim();
      if (/^(On time \d+%|Clean work|Fair price|准时 \d+%|干净整洁|价格公道)$/.test(tagText)) return;
    }
    // Round 37/38: CoolServe mini app. Service lines, reviews, About, badges and stats opened the CoolServe listing.
    // Book, chat, tabs and sheets are handled above. Stay on the mini app for other text, like the booking page stays.
    if (api.route === "provider") {
      const el0 = e.target.nodeType === 1 ? e.target : e.target.parentElement;
      const crumb = el0 && el0.closest("span,a");
      const row = crumb && crumb.parentElement;
      const rt = ((row && row.textContent) || "").replace(/\s+/g, " ").trim();
      const ct = ((crumb && crumb.textContent) || "").trim();
      // Breadcrumb Home / 首页 did nothing. It goes home.
      if (row && /^(Home|首页)/.test(rt) && rt.length < 90 && /^(Home|首页)$/.test(ct)) { api.go("/"); return; }
      return;
    }
    // Round 45: the phone results breadcrumb is one text line ("Home › Local Services › Aircond service"),
    // so the span checks below never matched. On aircond search and Local Services every part opened CoolServe;
    // on Rent, Jobs and other phone results Home did nothing. Use the clicked segment: Home / 首页 goes home,
    // the middle category opens that existing category, and "Aircond service" / 空调维修 opens Local Services.
    if (api.route === "search" || api.route === "category") {
      const elc = e.target.nodeType === 1 ? e.target : e.target.parentElement;
      let crumb = elc && elc.closest("[data-m58-crumb]");
      // Aircond phone results keep the design query, so the crumb line is not marked. Match the line itself.
      if (!crumb && elc && elc.children.length === 0 && /^(Home|首页)\s*›/.test((elc.textContent || "").trim()) && (elc.textContent || "").trim().length < 80) crumb = elc;
      if (crumb && crumb.children.length === 0 && crumb.firstChild && crumb.firstChild.nodeType === 3) {
        const tn = crumb.firstChild;
        const text = tn.nodeValue || "";
        const parts = text.split("›").map((x) => x.trim()).filter(Boolean);
        if (parts.length >= 2 && /^(Home|首页)$/.test(parts[0])) {
          let off = -1;
          const rg = doc.caretRangeFromPoint ? doc.caretRangeFromPoint(e.clientX, e.clientY) : null;
          if (rg && rg.startContainer === tn) off = rg.startOffset;
          let idx = -1;
          if (off >= 0) {
            let pos = 0;
            for (let k = 0; k < parts.length; k++) {
              const at = text.indexOf(parts[k], pos);
              const end = at + parts[k].length;
              pos = end;
              if (off <= end || k === parts.length - 1) { idx = k; break; }
            }
          }
          if (idx === 0) { api.go("/"); return; }
          if (idx === 1) {
            const mid = { "Local Services": "services", "本地服务": "services", "Rent": "rent", "租房": "rent", "Jobs": "jobs", "找工作": "jobs", "招聘": "jobs", "Second-hand": "second-hand", "二手": "second-hand" }[parts[1]];
            if (mid) { api.go("/category/" + mid); return; }
            return;
          }
          if (idx >= 2) {
            if (/^(Aircond service|空调维修)$/.test(parts[idx])) { api.go("/category/services"); return; }
            return;
          }
          return;
        }
      }
      // Round 45: the Chinese phone aircond results count "7 条结果 · Petaling Jaya" opened the CoolServe listing.
      // It is a label, like the English count. Stay.
      const cnt = ((elc && elc.textContent) || "").replace(/\s+/g, " ").trim();
      if (elc && elc.children.length === 0 && /^\d+\s*条结果(\s*·.*)?$/.test(cnt) && cnt.length < 48) return;
    }
    // Round 37: search and category breadcrumbs. "Home" / 首页 did nothing on Rent and Jobs results, and opened
    // the CoolServe listing on aircond results. It goes home. "Aircond service" / 空调维修 opened CoolServe; it opens Local Services.
    if (api.route === "search" || api.route === "category") {
      const el0 = e.target.nodeType === 1 ? e.target : e.target.parentElement;
      const crumb = el0 && el0.closest("span,a");
      const row = crumb && crumb.parentElement;
      const rt = ((row && row.textContent) || "").replace(/\s+/g, " ").trim();
      const inCrumb = row && /^(Home|首页)/.test(rt) && rt.length < 90 && /Petaling Jaya/.test(rt);
      const ct = ((crumb && crumb.textContent) || "").trim();
      if (inCrumb && /^(Home|首页)$/.test(ct)) { api.go("/"); return; }
      if (inCrumb && /^(Aircond service|空调维修)$/.test(ct)) { api.go("/category/services"); return; }
      // Filter panel headings and the "Better in the app" box text opened the CoolServe listing. They are not links. Stay.
      let m = el0;
      for (let i = 0; i < 4 && m && m !== doc.body; i++, m = m.parentElement) {
        const t = (m.textContent || "").replace(/\s+/g, " ").trim();
        if (/^(Filters|筛选|Area in Petaling Jaya|Petaling Jaya 区域|Trust & features|认证与特点|Price|价格)$/.test(t)) return;
        if (/^(Better in the app|在 App 中体验更好|Scan to open in the app|扫码在 App 中打开)/.test(t) && t.length < 160) return;
        if (/^Provide aircond services\?|^您提供空调服务吗|^提供空调服务/.test(t) && t.length < 120) return;
      }
    }
    // Round 38: Chinese desktop login benefit text opened the deep-clean listing. English stayed.
    // Handled controls (Demo login, List your business, legal sheets) already returned above. Stay on login.
    if (api.route === "login") return;
    // Round 38: boosts page text such as "Pay on the website" and the payment note opened CoolServe.
    // Trial credit buttons are handled above. Preview sample cards still open their listings.
    if (api.route === "boosts") {
      let m = e.target.nodeType === 1 ? e.target : e.target.parentElement;
      let inPreview = false;
      for (let i = 0; i < 7 && m && m !== doc.body; i++, m = m.parentElement) {
        const t = (m.textContent || "").replace(/\s+/g, " ").trim();
        if (/^Preview:|^预览：/.test(t) && t.length < 400) { inPreview = true; break; }
      }
      if (!inPreview) return;
    }
    // Round 40: the "–" between the price Min and Max boxes in the results filter opened the CoolServe listing. It is not a link.
    if (api.route === "search" || api.route === "category") {
      const el2 = e.target.nodeType === 1 ? e.target : e.target.parentElement;
      if (/^[–-]$/.test(((el2 && el2.textContent) || "").trim())) {
        const row = el2.parentElement;
        if (row && row.querySelector("input")) return;
      }
    }
    // Round 39: "End of results" / 没有更多了 under search and category results opened the last listing. It is not a link.
    if (api.route === "search" || api.route === "category") {
      const el1 = e.target.nodeType === 1 ? e.target : e.target.parentElement;
      if (/^(End of results|没有更多了|已显示全部)$/.test(((el1 && el1.textContent) || "").trim())) return;
    }
    // Round 68: on the EN website layout at phone width, the title "CoolServe Aircond" of the CoolServe mini app card on search and
    // Local Services results did nothing. That card has no "Aircond service" text, so the listing fallback did not recognise it.
    // ZH ("CoolServe 空调服务"), the app layout and desktop open the CoolServe listing from the title. Do the same here. Only the title itself.
    if (api.route === "search" || api.route === "category") {
      const tt = e.target && e.target.nodeType === 1 ? e.target : e.target && e.target.parentElement;
      if (tt && (tt.textContent || "").trim() === "CoolServe Aircond" && tt.closest && tt.closest("[data-m58-sample='aircond']")) { api.go("/l/coolserve"); return; }
    }
    // Round 41: EN phone search/category CoolServe card links "Book online", "Chat in 中文", "Prices", "Reviews" did nothing.
    // The card text has no "aircond service", so the listing fallback missed it. Desktop EN and ZH phone open the CoolServe listing.
    if (api.route === "search" || api.route === "category") {
      const t0 = ((e.target.nodeType === 1 ? e.target : e.target.parentElement) || {}).textContent || "";
      if (/^(Book online|Chat in 中文|Prices|Reviews)$/.test(t0.trim())) {
        let m = e.target.nodeType === 1 ? e.target : e.target.parentElement;
        for (let i = 0; i < 4 && m && m !== doc.body; i++, m = m.parentElement) {
          const ct = (m.textContent || "").replace(/\s+/g, " ").trim();
          if (/^CoolServe Aircond/.test(ct) && /Book online/.test(ct) && /Reviews/.test(ct) && ct.length < 300) { api.go("/l/coolserve"); return; }
        }
      }
    }
    const found = listingFrom(e.target);
    if (found === "coolserve" && /coolserve/i.test(e.target.closest("div")?.textContent || "") && /open|打开|book online/.test(norm(e.target.closest("div")?.textContent || "")) && (e.target.closest("div")?.textContent || "").length < 420) {
      api.go("/mini/coolserve");
      return;
    }
    if (found) api.go("/l/" + found);
  });

  applyUpgrades(doc, api);
}

function threadView(api, el) {
  const zh = api.lang === "zh";
  const card = el && el.parentElement;
  const inThread = card && card.querySelector && card.querySelector("[data-m58='thread-listing']");
  // Round 18: dashboard phone rows use a View button. Every row opened the CoolServe listing.
  // The first row is CoolServe's own listing. The chemical wash and gas refill rows have no listing page, so name them in the test sheet.
  // The installation row is left as instructed.
  if (api.route === "dashboard") {
    let row = el;
    for (let i = 0; i < 5 && row && row !== document.body; i++, row = row.parentElement) {
      const t = (row.textContent || "").replace(/\s+/g, " ").trim();
      if (/edit|编辑/i.test(t) && /boost|推广/i.test(t) && t.length > 20 && t.length < 260) break;
    }
    const rt = row ? (row.textContent || "").replace(/\s+/g, " ").trim() : "";
    if (row && /^(Aircond chemical wash|Gas refill|空调化学清洗|加氟)/.test(rt)) {
      const title = rt.replace(/\s*(Active|In review|Paused|展示中|审核中|已暂停).*$/, "").trim();
      api.sheet({
        title: zh ? "查看（测试）" : "View (test)",
        body: zh ? "暂时没有这条信息的详情页：" + title + "。没有打开其他信息。" : "There is no listing page yet for: " + title + ". No other listing was opened.",
        actions: [{ label: zh ? "关闭" : "Close", primary: true }],
      });
      return;
    }
    api.go("/l/coolserve");
    return;
  }
  if (!inThread || api.route !== "messages") { api.go("/l/coolserve"); return; }
  const id = state.activeThread || "coolserve";
  if (id === "coolserve") { api.go("/l/coolserve"); return; }
  if (id === "lee") { api.go("/l/movers"); return; }
  const t = THREADS[id];
  const listing = t ? (zh ? t.listingZh : t.listingEn) : "";
  api.sheet({
    title: zh ? "查看（测试）" : "View (test)",
    body: zh
      ? "暂时没有这条信息的详情页：" + listing + "。没有打开其他信息。"
      : "There is no listing page yet for: " + listing + ". No other listing was opened.",
    actions: [{ label: zh ? "关闭" : "Close", primary: true }],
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

function isHomeFeedTab(el) {
  let n = el;
  for (let i = 0; i < 8 && n; i++) {
    const st = (n.getAttribute && n.getAttribute("style")) || "";
    if (/display:\s*flex/i.test(st) && n.children && n.children.length >= 3) {
      const labels = [...n.children].map((c) => norm(ownText(c) || ((c.textContent || "").trim())).slice(0, 24));
      const joined = labels.join(" ");
      if (/(recommended|推荐)/.test(joined) && (/(near you|附近)/.test(joined) || /(services|服务)/.test(joined) || /(apartments|公寓)/.test(joined))) return true;
    }
    n = n.parentElement;
  }
  return false;
}
function filterFeed(doc, which) {
  const grid = homeGrid(doc);
  if (!grid) return;
  for (const card of [...grid.children]) {
    const textRaw = card.textContent || "";
    // Prefer the photo badge (short label), not the first SVG/chrome span.
    const badgeEl = [...card.querySelectorAll("span")].find((s) => {
      const t = (s.textContent || "").trim();
      return t.length > 0 && t.length < 18 && /^(Rent|Service|Local Services|Cleaning|Moving|Property|Jobs|Cars|Second-hand|租房|服务|本地服务|清洁|搬家|二手房|找工作|二手车|二手)$/i.test(t);
    }) || card.querySelector("span");
    const badge = ((badgeEl && badgeEl.textContent) || "").trim();
    // Housing "serviced" / 服务式 must not count as Local Services
    const text = textRaw
      .replace(/serviced\s+(apartment|suite|residence|studio)/gi, "")
      .replace(/服务式(公寓|套房|住宅)/g, "");
    const service = /^(Service|Local Services|Cleaning|Moving|本地服务|清洁|搬家|服务)$/i.test(badge)
      || ((/aircond|chemical wash|deep clean|moving|lorry|空调|清洗|清洁|搬家/i.test(text)) && !/^(Rent|Property|Jobs|Cars|租房|二手房|找工作|二手车)$/i.test(badge));
    // Match home-slug rent filter: Rent/租房 badges (not Property for-sale)
    const apartment = /^(Rent|租房)$/i.test(badge) || (/Surian 798|Setia 798|studio room|serviced/i.test(textRaw) && /rent|租/i.test(badge));
    if (which === "services") card.style.display = service ? "" : "none";
    else if (which === "apartments") card.style.display = apartment ? "" : "none";
    else if (which === "mini") card.style.display = /mini app|小程序|CoolServe|Open/i.test(textRaw) && service ? "" : "none";
    else card.style.display = "";
  }
  paintFeedTab(doc, which);
  state.feedTab = which === "all" || which === "apartments" || which === "services" || which === "recommended" || which === "mini" ? which : "recommended";
  save();
}
// Move the red underline (and bold style) to the feed tab that was tapped.
function paintFeedTab(doc, which) {
  const labels = [...doc.querySelectorAll("span")].filter((s) => /^(Recommended|推荐)$/.test((s.textContent || "").trim()));
  let row = null;
  for (const s of labels) {
    const p = s.parentElement;
    if (!p || p.children.length < 4 || p.children.length > 6) continue;
    const names = [...p.children].map((c) => (ownText(c) || (c.textContent || "").trim()).slice(0, 24));
    if (!/^(Recommended|推荐)$/.test(names[0] || "")) continue;
    if (!names.some((t) => /^(Near you|附近|Services|服务|Apartments|公寓)$/.test(t))) continue;
    row = p;
    break;
  }
  if (!row) return;
  const tabs = [...row.children];
  const names = tabs.map((t) => (ownText(t) || (t.textContent || "").trim()).toLowerCase());
  let idx = 0;
  if (which === "all" || which === "near") idx = Math.max(0, names.findIndex((t) => /^(near you|附近)/.test(t)));
  else if (which === "apartments") idx = Math.max(0, names.findIndex((t) => /^(apartments|公寓)/.test(t)));
  else if (which === "services") idx = Math.max(0, names.findIndex((t) => /^(services|服务)$/.test(t)));
  else if (which === "mini") idx = Math.max(0, names.findIndex((t) => /^(mini apps|小程序)/.test(t)));
  else idx = Math.max(0, names.findIndex((t) => /^(recommended|推荐)$/.test(t)));
  let bar = null;
  for (const t of tabs) {
    const b = [...t.children].find((c) => /#E02E24/i.test(c.getAttribute("style") || "") || c.tagName === "I");
    if (b) { bar = b; break; }
  }
  if (!bar) {
    bar = doc.createElement("span");
    bar.setAttribute("style", "position:absolute;left:50%;bottom:0;transform:translateX(-50%);width:18px;height:3px;border-radius:2px;background:#E02E24");
  }
  tabs.forEach((t, i) => {
    const on = i === idx;
    t.style.position = on ? "relative" : "";
    // Keep desktop's larger type; only toggle weight/color/underline.
    const base = parseFloat((doc.defaultView || window).getComputedStyle(t).fontSize) || 20;
    t.style.fontSize = (base >= 18 ? (on ? 20 : 20) : (on ? 17 : 15)) + "px";
    t.style.fontWeight = on ? "800" : "500";
    t.style.color = on ? "#111" : "#666";
  });
  if (tabs[idx]) tabs[idx].appendChild(bar);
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

// Round 24: Save changes on Edit listing ignored the Description shown on the edit page, so the listing kept
// "Same-day slots in PJ and Subang" even after Use suggestion added Shah Alam. Read the Description as shown.
function editPageDescription(api, el) {
  if (api.route !== "edit" || !el || !el.ownerDocument) return "";
  const doc = el.ownerDocument;
  const labels = [...doc.querySelectorAll("div,span")].filter((x) => x.children.length === 0 && /^(Description|详情描述|描述)$/.test((x.textContent || "").trim()));
  const lab = labels.find((x) => x.nextElementSibling);
  return lab ? (lab.nextElementSibling.textContent || "").replace(/\s+/g, " ").trim() : "";
}

function applySampleEdit(api, andLeave, shownDesc) {
  // Round 22: with no draft, the base was built from the edit instruction, so Save changes opened the listing titled
  // "Price is now RM 80, and add Shah Alam to my area". Start from the listing as the edit page shows it.
  // Round 66: the base was whatever draft was in progress, so with a Moving draft active Save changes gave CoolServe the moving
  // title and description (and mixed Chinese into the English page). Use the in-progress draft only when it is the CoolServe draft.
  // Otherwise use the CoolServe listing (its earlier saved edits over the sample listing) and leave the other draft as it is.
  const listing = { titleEn: ANCHOR.titleLongEn, titleZh: ANCHOR.titleLongZh, priceEn: "From RM 80", priceZh: "RM 80 起", area: ANCHOR.area, descEn: ANCHOR.descEn, descZh: ANCHOR.descZh };
  const saved = state.edits.coolserve || null;
  const prevDraft = state.draft || null;
  const isCoolDraft = !!prevDraft && (prevDraft.id === "aircond"
    || (!prevDraft.id && (prevDraft.titleEn === ANCHOR.titleLongEn || prevDraft.titleEn === ANCHOR.titleEn || (!!saved && prevDraft.titleEn === saved.titleEn))));
  const base = isCoolDraft ? prevDraft : (saved ? { ...listing, ...saved } : listing);
  // The words of another draft (such as the Moving draft) are not an edit instruction for CoolServe.
  const instruction = !isCoolDraft && prevDraft && prevDraft.words && state.words === prevDraft.words ? "" : state.words;
  const parsed = parseEdit(instruction || "price is now RM 80, and add Shah Alam to my area", base);
  if (shownDesc) {
    if (api.lang === "zh") parsed.next.descZh = shownDesc;
    else parsed.next.descEn = shownDesc;
  }
  state.edits.coolserve = parsed.next;
  if (!prevDraft || isCoolDraft) state.draft = { ...base, ...parsed.next, matchesDesign: false };
  save();
  api.toast(api.lang === "zh" ? "已采用这些改动（测试）" : "Changes applied (test)");
  if (andLeave) api.go("/l/coolserve");
}


  // Round 32: booking page choices (package, units, date, time slot, payment) did nothing, and on the Chinese page
  // those clicks fell through to the CoolServe listing. Use the styles already drawn for the selected choices.
  function bookingChoice(doc, api, target) {
    const zh = api.lang === "zh";
    const st = (n) => ((n && n.getAttribute && n.getAttribute("style")) || "").replace(/\s/g, "");
    const txt = (n) => ((n && n.textContent) || "").replace(/\s+/g, " ").trim();
    let node = target && target.nodeType === 1 ? target : target && target.parentElement;
    const chain = [];
    for (let i = 0; i < 6 && node && node !== doc.body; i++, node = node.parentElement) chain.push(node);
    const check = '<svg width="12" height="12" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    const pick = state.bookingPick || (state.bookingPick = {});

    // Quantity − / +
    const step = chain.find((n) => n.tagName === "SPAN" && /^[−+]$/.test(txt(n)) && /border-radius:14px/.test(st(n.parentElement)));
    if (step) {
      const box = step.parentElement;
      const num = box.children[1];
      let q = Math.max(1, (Number(txt(num)) || 1) + (txt(step) === "+" ? 1 : -1));
      num.textContent = String(q);
      pick.qty = q;
      updateBookingTotals(doc, api);
      save();
      return true;
    }
    // Time slot
    const slot = chain.find((n) => n.tagName === "DIV" && /height:34px/.test(st(n)) && /^\d\d:\d\d–\d\d:\d\d$/.test(txt(n)));
    if (slot) {
      if (/text-decoration:line-through/.test(st(slot))) return true;
      [...slot.parentElement.children].forEach((s) => {
        if (/text-decoration:line-through/.test(st(s))) return;
        s.style.background = "#fff"; s.style.color = "#333"; s.style.border = "1.5px solid #EEEEEE"; s.style.fontWeight = "";
      });
      slot.style.background = "#FDECEB"; slot.style.color = "#C1271E"; slot.style.border = "1.5px solid #E02E24"; slot.style.fontWeight = "700";
      pick.slot = txt(slot);
      updateBookingWhen(doc, api);
      save();
      return true;
    }
    // Date
    const day = chain.find((n) => n.tagName === "DIV" && /width:54px/.test(st(n)) && /height:56px/.test(st(n)) && n.children.length === 2);
    if (day) {
      if (/background:#F6F6F6/.test(st(day))) return true;
      [...day.parentElement.children].forEach((d) => {
        if (/background:#F6F6F6/.test(st(d)) || /color:rgb\(192, 192, 192\)/.test(d.getAttribute("style") || "")) return;
        if (/#C0C0C0/i.test(st(d))) return;
        d.style.background = "#fff"; d.style.color = "#111"; d.style.border = "1.5px solid #EEEEEE";
        if (d.children[0]) d.children[0].style.color = "#888";
      });
      day.style.background = "#E02E24"; day.style.color = "#fff"; day.style.border = "1.5px solid #E02E24";
      if (day.children[0]) day.children[0].style.color = "#fff";
      pick.dayLabel = txt(day.children[0]);
      pick.day = txt(day.children[1]);
      updateBookingWhen(doc, api);
      save();
      return true;
    }
    // Package or payment card
    const card = chain.find((n) => n.tagName === "DIV" && /border-radius:10px/.test(st(n)) && /border:1.5pxsolid/.test(st(n)) && n.querySelector("span[style*='border-radius:10px']"));
    if (card) {
      const radio = [...card.children].find((c) => c.tagName === "SPAN" && /width:20px/.test(st(c)) && /border-radius:10px/.test(st(c)));
      if (!radio) return false;
      const group = [...card.parentElement.children].filter((c) => c.tagName === "DIV" && /border-radius:10px/.test(st(c)));
      const isPackage = group.some((c) => /RM\s*\d+\s*\/(unit|台)/.test(txt(c)));
      const stepper = [...doc.querySelectorAll("div")].find((d) => /border-radius:14px/.test(d.getAttribute("style") || "") && d.children.length === 3 && /^[−+]$/.test((d.children[0].textContent || "").trim()));
      group.forEach((c) => {
        const r = [...c.children].find((k) => k.tagName === "SPAN" && /width:20px/.test(st(k)) && /border-radius:10px/.test(st(k)));
        if (!r) return;
        const on = c === card;
        c.style.border = on ? "1.5px solid #E02E24" : "1.5px solid #EEEEEE";
        c.style.background = on ? "#FFF5F4" : "#fff";
        if (on) { r.style.background = "#E02E24"; r.style.border = ""; r.style.display = "flex"; r.style.alignItems = "center"; r.style.justifyContent = "center"; r.innerHTML = check; }
        else { r.style.background = ""; r.style.border = "1.5px solid #D0D0D0"; r.innerHTML = ""; }
      });
      if (isPackage) {
        if (stepper && stepper.parentElement !== card) {
          const price = [...card.children].find((c) => /^RM\s*\d+/.test(txt(c)));
          card.insertBefore(stepper, price || null);
        }
        const nameEl = card.querySelector("div[style*='font-weight:700']");
        pick.pkg = txt(nameEl);
        const priceEl = [...card.children].find((c) => /^RM\s*\d+/.test(txt(c)));
        pick.unit = Number((txt(priceEl).match(/\d+/) || [0])[0]);
        updateBookingTotals(doc, api);
      } else {
        pick.pay = txt(card);
      }
      save();
      return true;
    }
    return false;
  }

  function updateBookingTotals(doc, api) {
    const zh = api.lang === "zh";
    const pick = state.bookingPick || {};
    const stepper = [...doc.querySelectorAll("div")].find((d) => /border-radius:14px/.test(d.getAttribute("style") || "") && d.children.length === 3 && /^[−+]$/.test((d.children[0].textContent || "").trim()));
    const qty = stepper ? Math.max(1, Number((stepper.children[1].textContent || "").trim()) || 1) : 2;
    const card = stepper && stepper.parentElement;
    const priceEl = card && [...card.children].find((c) => /^RM\s*\d+/.test((c.textContent || "").trim()));
    const unit = priceEl ? Number(((priceEl.textContent || "").match(/\d+/) || [150])[0]) : 150;
    const nameEl = card && card.querySelector("div[style*='font-weight:700']");
    const name = nameEl ? (nameEl.textContent || "").trim() : (zh ? "化学深度清洗" : "Chemical wash");
    const total = unit * qty;
    const line = [...doc.querySelectorAll("div")].find((d) => d.children.length === 2 && /×\s*\d+\s*(units|台)/.test(d.textContent || "") && /justify-content:space-between/.test(d.getAttribute("style") || ""));
    if (line) {
      line.children[0].textContent = zh ? name + " × " + qty + " 台" : name + " × " + qty + (qty === 1 ? " unit" : " units");
      line.children[1].textContent = "RM " + total;
    }
    [...doc.querySelectorAll("span,div")].forEach((n) => {
      if (n.children.length) return;
      const t = (n.textContent || "").trim();
      if (/^Total · \d+ units?$/.test(t)) n.textContent = "Total · " + qty + (qty === 1 ? " unit" : " units");
      else if (/^合计 · \d+ 台$/.test(t)) n.textContent = "合计 · " + qty + " 台";
    });
    // Round 33: the Price summary "Total" row stayed at RM 300.
    [...doc.querySelectorAll("div")].forEach((row) => {
      if (row.children.length !== 2) return;
      if (/^(Total|合计)$/.test((row.children[0].textContent || "").trim()) && /^RM\s*\d+$/.test((row.children[1].textContent || "").trim())) row.children[1].textContent = "RM " + total;
    });
    const bar = doc.querySelector(".tabbar") || doc.body;
    [...bar.querySelectorAll("span,div")].forEach((n) => {
      if (!n.children.length && /^RM\s*\d+$/.test((n.textContent || "").trim()) && n.closest(".tabbar")) n.textContent = "RM " + total;
    });
    pick.qty = qty; pick.unit = unit; pick.pkg = name; pick.total = total;
  }

  function updateBookingWhen(doc, api) {
    const zh = api.lang === "zh";
    const pick = state.bookingPick || {};
    const note = [...doc.querySelectorAll("div")].find((d) => !d.children.length && /(Grey slots are full|灰色时段已约满)/.test(d.textContent || ""));
    if (!note) return;
    const slotEl = [...doc.querySelectorAll("div")].find((d) => /height:34px/.test((d.getAttribute("style") || "").replace(/\s/g, "")) && /#E02E24|rgb\(224, 46, 36\)/i.test(d.getAttribute("style") || "") && /^\d\d:\d\d–/.test((d.textContent || "").trim()));
    const slot = slotEl ? slotEl.textContent.trim() : "10:00–12:00";
    const dayEl = [...doc.querySelectorAll("div")].find((d) => /width:54px/.test((d.getAttribute("style") || "").replace(/\s/g, "")) && /background:\s*(#E02E24|rgb\(224,\s*46,\s*36\))/i.test(d.getAttribute("style") || ""));
    if (!dayEl) return;
    let label = (dayEl.children[0].textContent || "").trim();
    const num = (dayEl.children[1].textContent || "").trim();
    if (/^(Today|今天)$/.test(label)) {
      const wd = new Date(2026, 11, Number(num)).getDay();
      label = zh ? ["周日","周一","周二","周三","周四","周五","周六"][wd] : ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"][wd];
    }
    note.textContent = zh ? "12月" + num + "日 " + label + " · " + slot + " · 灰色时段已约满" : label + " " + num + " Dec · " + slot + " · Grey slots are full";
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
