import { state } from "./state.js";
import { filterListings, searchPool } from "./catalog.js";
import { loadPhotos, mountSvg } from "./photos.js";

const SAMPLE_NEEDLES = ["Aircond service &", "Aircond repair", "Aircond chemical", "Office & shop", "Aircond installation", "Aircond troubleshooting", "Cassette aircond", "Aircond filter", "Portable aircond", "空调"];

function esc(s) {
  return String(s || "").replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));
}

function cardOf(el, doc) {
  let card = el;
  while (card.parentElement && card.parentElement !== doc.body) {
    const parent = card.parentElement;
    if (parent.classList.contains("phone") || parent.classList.contains("wrap")) break;
    if ((parent.textContent || "").length > 520) break;
    if ([...parent.querySelectorAll("div")].some((d) => d.children.length === 0 && /^(Filters|筛选)$/.test(d.textContent.trim()))) break;
    card = parent;
  }
  return card;
}

function tagSamples(doc) {
  if (doc.body.dataset.m58Samples) return;
  const titles = [...doc.querySelectorAll("div")].filter((el) => {
    const own = [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join("").trim();
    return own.length > 8 && own.length < 180 && SAMPLE_NEEDLES.some((n) => own.includes(n));
  });
  for (const title of titles) cardOf(title, doc).dataset.m58Sample = "aircond";
  const promos = [...doc.querySelectorAll("div")].filter((el) => {
    const t = (el.textContent || "").replace(/\s+/g, " ").trim();
    return /CoolServe/.test(t) && t.length < 500 && t.length > 20;
  });
  const promoLeaves = promos.filter((el) => !promos.some((other) => other !== el && el.contains(other)));
  for (const promo of promoLeaves) cardOf(promo, doc).dataset.m58Sample = "aircond";
  doc.body.dataset.m58Samples = "1";
}

function cardHtml(row, lang, wide) {
  const title = lang === "zh" ? row.titleZh : row.titleEn;
  const price = lang === "zh" ? row.priceZh : row.priceEn;
  const meta = lang === "zh" ? row.metaZh : row.metaEn;
  const badge = row.cat === "rent" ? (lang === "zh" ? "租房" : "Rent")
    : row.cat === "property" ? (lang === "zh" ? "二手房" : "Property")
    : row.cat === "cars" ? (lang === "zh" ? "二手车" : "Cars")
    : row.cat === "jobs" ? (lang === "zh" ? "找工作" : "Jobs")
    : row.cat === "secondhand" ? (lang === "zh" ? "二手" : "Second-hand")
    : (lang === "zh" ? "本地服务" : "Local Services");
  const w = wide ? 168 : 84;
  const h = wide ? 118 : 72;
  return `<div data-m58-dyn="1" data-m58-id="${row.id}" style="display:flex;padding:12px;margin:8px 12px;background:#fff;border-radius:12px;border:1px solid #F0F0F0;cursor:pointer;${wide ? "margin:0 0 12px" : ""}">
    <div data-m58-photo="${String(row.id||"").indexOf("mine-")===0 ? "coolserve" : row.id}" style="position:relative;width:${w}px;height:${h}px;border-radius:8px;overflow:hidden;flex:none;background:#EFEAE3"><span style="position:absolute;left:4px;bottom:4px;z-index:1;background:rgba(0,0,0,.55);color:#fff;font-size:10.5px;padding:1px 5px;border-radius:3px">${esc(badge)}</span></div>
    <div style="min-width:0;flex:1;margin-left:12px">
      <div style="font-size:${wide ? 18 : 15.5}px;font-weight:700;line-height:1.35">${esc(title)}</div>
      <div style="font-size:12.5px;color:#8A8A8A;margin-top:4px">${esc(meta)}</div>
      ${row.rating != null ? `<div style="margin-top:4px;font-size:12.5px;color:#555;display:flex;align-items:center;gap:4px"><svg width="12" height="12" viewBox="0 0 24 24" style="flex:none"><path d="M12 3.2l2.6 5.3 5.8.8-4.2 4.1 1 5.8L12 16.7 6.8 19.2l1-5.8L3.6 9.3l5.8-.8z" fill="#F5A623"/></svg><span style="font-weight:700;color:#333">${esc(String(row.rating))}</span></div>` : ""}
      <div style="margin-top:6px;color:#C1271E;font-weight:800;font-size:${wide ? 18 : 17}px">${esc(price)}</div>
      ${row.verified ? `<div style="margin-top:4px;font-size:11.5px;color:#1E9E5A;font-weight:600">${lang === "zh" ? "身份已认证" : "IC verified"}</div>` : `<div style="margin-top:4px;font-size:11.5px;color:#999">${lang === "zh" ? "未认证" : "Not verified"}</div>`}
    </div>
  </div>`;
}

const SOFA_SVG = '<svg width="100%" height="100%" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" style="display:block"><rect width="400" height="300" fill="#F3EEE7"/><rect y="225" width="400" height="75" fill="#D9C9B4"/><rect x="60" y="110" width="280" height="110" rx="16" fill="#7C9A8E"/><rect x="40" y="140" width="40" height="90" rx="12" fill="#6B887C"/><rect x="320" y="140" width="40" height="90" rx="12" fill="#6B887C"/><rect x="80" y="150" width="115" height="50" rx="8" fill="#93AEA2"/><rect x="205" y="150" width="115" height="50" rx="8" fill="#93AEA2"/><rect x="70" y="220" width="10" height="20" fill="#5A4636"/><rect x="320" y="220" width="10" height="20" fill="#5A4636"/></svg>';

function homeSofaRow() {
  return {
    id: "home-sofa",
    cat: "secondhand",
    titleEn: "3-seater fabric sofa, good condition",
    titleZh: "三人布艺沙发，成色好",
    priceEn: "RM 380",
    priceZh: "RM 380",
    priceNum: 380,
    metaEn: "Ara Damansara · 4.0 km · Self pick-up",
    metaZh: "Ara Damansara · 4.0 km · 自提",
    area: "Ara Damansara",
    hay: "3-seater fabric sofa, good condition 三人布艺沙发，成色好 ara damansara second-hand 二手 sofa 沙发",
    keys: ["sofa", "沙发"],
  };
}

function emptyHtml(q, lang, wide, area) {
  const title = lang === "zh" ? `没有找到“${q}”` : `No listings for “${q}”`;
  const body = lang === "zh"
    ? `${area || "Petaling Jaya"} 的示例里没有相符的信息。试试空调、租房、Myvi 或清洁。`
    : `Nothing in the ${area || "Petaling Jaya"} samples matches. Try aircond, rent, Myvi or cleaning.`;
  return `<div data-m58-dyn="1" style="margin:${wide ? "0 0 16px" : "12px"};padding:22px 16px;background:#fff;border-radius:12px;border:1px solid #F3D4D2;text-align:center">
    <div style="font-size:18px;font-weight:800">${esc(title)}</div>
    <div style="font-size:13.5px;color:#666;margin-top:8px;line-height:1.45">${esc(body)}</div>
  </div>`;
}

function resultsColumn(doc) {
  const input = doc.querySelector("[data-m58='q']");
  const nodes = [...doc.querySelectorAll("div")].filter((el) => {
    if (el.classList.contains("wrap")) return false;
    if (input && el.contains(input)) return false;
    const t = el.textContent || "";
    if (t.length < 40 || t.length > 2500) return false;
    if (/Has mini app|有小程序|Filter ▾|筛选 ▾/.test(t)) return false;
    return /CoolServe/.test(t) && (/Aircond|空调/.test(t) || el.querySelector("[data-m58-sample]"));
  });
  nodes.sort((a, b) => a.textContent.length - b.textContent.length);
  return nodes[0] || null;
}

function params() {
  const q = new URLSearchParams(location.search);
  const filters = (q.get("f") || "").split(",").filter(Boolean);
  const bound = (key) => {
    const raw = (q.get(key) || "").replace(/[^\d.]/g, "");
    return raw === "" || isNaN(Number(raw)) ? null : Number(raw);
  };
  return { q: q.get("q") || "", tab: q.get("tab") || "", sort: q.get("sort") || "", filters, area: q.get("area") || "", priceMin: bound("pmin"), priceMax: bound("pmax") };
}

const TRAIL = {
  rent: { en: "Rent", zh: "租房", path: "rent" },
  property: { en: "Property", zh: "二手房", path: "property" },
  cars: { en: "Cars", zh: "二手车", path: "cars" },
  jobs: { en: "Jobs", zh: "找工作", path: "jobs" },
  services: { en: "Local Services", zh: "本地服务", path: "services" },
  secondhand: { en: "Second-hand", zh: "二手", path: "second-hand" },
};

function ownText(el) {
  return [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join("").replace(/\s+/g, " ").trim();
}

function paintTrail(doc, { q, rows, lang, designQuery, area }) {
  if (designQuery) return;
  const zh = lang === "zh";
  const cats = [...new Set(rows.map((row) => row.cat))];
  const one = cats.length === 1 ? TRAIL[cats[0]] : null;
  const mid = one ? (zh ? one.zh : one.en) : (zh ? "搜索" : "Search");
  const leaf = q || "Petaling Jaya";
  const slug = one ? one.path : "search";
  const path = q
    ? `malaysia58.example/${slug}/${encodeURIComponent(q).replace(/%20/g, "+")}`
    : `malaysia58.example/${slug}/petaling-jaya`;
  const walker = doc.createTreeWalker(doc.body, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    if ((walker.currentNode.nodeValue || "").includes("malaysia58.example/")) {
      walker.currentNode.nodeValue = walker.currentNode.nodeValue.replace(/malaysia58\.example\/\S+/, path);
      break;
    }
  }
  let crumb = doc.querySelector("[data-m58-crumb]");
  if (!crumb) {
    // Round 24: skip parents that wrap the h1. On ZH phone rent/jobs a short intro made the parent match, and textContent wiped the heading.
    crumb = [...doc.querySelectorAll("div")].find((el) => {
      if (el.querySelector("h1")) return false;
      const t = (el.textContent || "").replace(/\s+/g, " ").trim();
      return t.length < 100 && ((/Home/.test(t) && /Aircond service|Local Services/.test(t)) || (/首页/.test(t) && /空调维修|本地服务/.test(t)) || /Home ›/.test(t) || /首页 ›/.test(t));
    });
    if (crumb) crumb.dataset.m58Crumb = "1";
  }
  if (!crumb) return;
  const spans = [...crumb.children].filter((el) => el.tagName === "SPAN");
  if (spans.length >= 3) {
    spans[1].textContent = mid;
    spans[2].textContent = leaf;
    if (spans[3]) {
      const dup = !q && leaf === "Petaling Jaya";
      spans[3].style.display = dup ? "none" : "";
      const sep = spans[3].previousElementSibling;
      if (sep && sep.tagName === "SVG") sep.style.display = dup ? "none" : "";
      // Round 17: when the link keeps an area, the last crumb names that area instead of Petaling Jaya.
      if (!dup) spans[3].textContent = area || "Petaling Jaya";
    }
  } else if (!crumb.querySelector("h1")) {
    crumb.textContent = zh ? `首页 › ${mid} › ${leaf}` : `Home › ${mid} › ${leaf}`;
  }
}

const CHECK = `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" style="flex:none;display:block"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>`;

function setBox(row, on) {
  const box = row?.querySelector("span");
  if (!box) return;
  box.style.background = on ? "#E02E24" : "#fff";
  box.style.border = on ? "1.5px solid #fff" : "1.5px solid #CCC";
  box.innerHTML = on ? CHECK : "";
}

// Round 33: after a sort is chosen, the sort control still read "Sort: Recommended" / "Sort".
// Show the label of the chosen option from the existing sort sheet. No new sort option is added.
function paintSortLabel(doc, lang) {
  const sort = new URLSearchParams(location.search).get("sort") || "";
  const zh = lang === "zh";
  const chosen = sort === "price" ? (zh ? "价格从低到高" : "Price: low to high") : sort === "near" ? (zh ? "距离最近" : "Nearest first") : "";
  for (const el of doc.querySelectorAll("span")) {
    const own = ownText(el);
    const style = el.getAttribute("style") || "";
    // Desktop "Sort: Recommended" value span.
    if ((own === "Recommended" || own === "推荐") && /font-weight:\s*600/.test(style) && /inline-flex/.test(style)
      && /^(Sort:|排序：)$/.test(((el.parentElement && ownText(el.parentElement)) || "").trim())) {
      const node = [...el.childNodes].find((n) => n.nodeType === 3 && /^(Recommended|推荐)$/.test(n.textContent.trim()));
      if (node) node.textContent = chosen || (own === "推荐" ? "推荐" : "Recommended");
    }
    // Phone chip "Sort" / "排序".
    if (/border-radius:\s*16px/.test(style) && el.querySelector("svg")) {
      const node = [...el.childNodes].find((n) => n.nodeType === 3 && /^(Sort|排序|Nearest first|距离最近|Price: low to high|价格从低到高)$/.test(n.textContent.trim()));
      if (!node) continue;
      const base = /[\u4e00-\u9fff]/.test(node.textContent) && !/Nearest|Price/.test(node.textContent) ? "排序" : "Sort";
      const isZh = /^(排序|距离最近|价格从低到高)$/.test(node.textContent.trim());
      node.textContent = chosen || (isZh ? "排序" : "Sort");
      el.dataset.m58SortChip = "1";
    }
  }
}

function paintFilters(doc, filters, area, showSamples) {
  if (showSamples) {
    // The design sample shows every aircond card, including ones that are not verified,
    // so the Verified control is drawn as off until the visitor turns it on.
    for (const el of doc.querySelectorAll("div")) {
      const label = ownText(el);
      if (label === "Verified only" || label === "仅看已认证") setBox(el, false);
    }
    for (const el of doc.querySelectorAll("span")) {
      const key = el.textContent.trim().toLowerCase();
      const style = el.getAttribute("style") || "";
      if ((key === "verified" || key === "已认证") && /border-radius:\s*(16px|17px)/.test(style)) {
        el.style.background = "#fff";
        el.style.color = "#333";
        el.style.fontWeight = "500";
        el.style.border = "1px solid #E4E4E4";
      }
    }
    return;
  }
  const boxes = {
    "Verified only": filters.includes("verified"),
    "仅看已认证": filters.includes("verified"),
    "SSM registered": filters.includes("ssm"),
    "SSM 注册": filters.includes("ssm"),
    "Top rated": filters.includes("top"),
    "好评优先": filters.includes("top"),
    "Same-day": filters.includes("same"),
    "当天上门": filters.includes("same"),
    "Has mini app": filters.includes("mini"),
    "有小程序": filters.includes("mini"),
    "Speaks 中文": filters.includes("zh"),
    "可中文沟通": filters.includes("zh"),
  };
  for (const el of doc.querySelectorAll("div")) {
    const label = ownText(el);
    if (Object.prototype.hasOwnProperty.call(boxes, label)) setBox(el, boxes[label]);
  }
  const pills = {
    verified: filters.includes("verified"),
    "已认证": filters.includes("verified"),
    "top rated": filters.includes("top"),
    "好评优先": filters.includes("top"),
    "same-day": filters.includes("same"),
    "当天上门": filters.includes("same"),
    "has mini app": filters.includes("mini"),
    "有小程序": filters.includes("mini"),
    "ssm registered": filters.includes("ssm"),
    "ssm 注册": filters.includes("ssm"),
  };
  for (const el of doc.querySelectorAll("span")) {
    const key = el.textContent.trim().toLowerCase();
    const style = el.getAttribute("style") || "";
    if (/E8F7EE|1E9E5A|2F6FD6/.test(style)) continue;
    if (Object.prototype.hasOwnProperty.call(pills, key) && /border-radius:\s*(16px|17px|4px)/.test(style)) {
      const on = pills[key];
      const chip = style.includes("4px") && !style.includes("16px");
      el.style.background = on ? "#FDECEB" : (chip ? "#F5F5F5" : "#fff");
      el.style.color = on ? "#C1271E" : (chip ? "#555" : "#333");
      el.style.fontWeight = on ? "700" : "500";
      if (!chip) el.style.border = on ? "1px solid #F6C9C5" : "1px solid #E4E4E4";
    }
    const compact = /border-radius:\s*4px/.test(style);
    if ((key === "all" || key === "全部") && compact && !/padding-bottom/.test(style)) {
      const on = filters.length === 0;
      el.style.background = on ? "#FDECEB" : "#F5F5F5";
      el.style.color = on ? "#C1271E" : "#555";
      el.style.fontWeight = on ? "600" : "400";
    }
    const areas = ["all pj", "全 pj", "ss2", "kelana jaya", "ara damansara", "damansara utama", "bandar sunway", "section 14", "kota damansara"];
    if (areas.includes(key) && style.includes("border-radius:15px")) {
      const on = area ? key === area.toLowerCase() : key === "all pj" || key === "全 pj";
      el.style.background = on ? "#FDECEB" : "#fff";
      el.style.color = on ? "#C1271E" : "#333";
      el.style.border = on ? "1px solid #F6C9C5" : "1px solid #E4E4E4";
      el.style.fontWeight = on ? "700" : "500";
    }
  }
}

function paintTabs(doc, tab, showSamples) {
  if (showSamples) {
    // The aircond design page is a Services search; its static markup already marks Services.
    return;
  }
  const active = {
    "": ["all", "全部"],
    services: ["services", "服务"],
    mini: ["mini apps", "小程序"],
    rent: ["rent", "租房"],
    jobs: ["jobs", "招聘", "找工作"],
    "second-hand": ["second-hand", "二手"],
  }[tab] || ["all", "全部"];
  for (const el of doc.querySelectorAll("span")) {
    const style = el.getAttribute("style") || "";
    const compact = style.replace(/\s+/g, "");
    const phoneTab = compact.includes("padding-bottom:6px");
    const desktopTab = /padding:0(px)?00?(px)?9px/.test(compact);
    if (!phoneTab && !desktopTab) continue;
    const name = el.childNodes[0]?.nodeType === 3 ? el.childNodes[0].textContent.trim() : el.textContent.trim();
    if (!name || name.length > 16) continue;
    const on = active.includes(name.toLowerCase()) || active.includes(name);
    el.style.color = on ? "#E02E24" : (phoneTab ? "#888" : "#333");
    el.style.fontWeight = on ? "800" : "500";
    let bar = [...el.children].find((child) => /bottom:\s*0/.test(child.getAttribute("style") || ""));
    if (on && !bar) {
      bar = doc.createElement("i");
      bar.style.cssText = "position:absolute;left:50%;bottom:0;transform:translateX(-50%);width:18px;height:3px;border-radius:2px;background:#E02E24";
      el.appendChild(bar);
    } else if (!on && bar) bar.remove();
  }
}

function hideAircondExtras(doc, designQuery) {
  for (const el of doc.querySelectorAll("h2,div")) {
    const t = el.textContent.trim();
    if (/^About aircond service/.test(t) || /^关于 PJ 冷气/.test(t) || t === "Provide aircond services?" || t === "您提供空调服务吗？") {
      const card = el.closest(".card") || el.parentElement;
      if (card && !card.querySelector("h1")) card.style.display = designQuery ? "" : "none";
    }
  }
  const pager = [...doc.querySelectorAll("div")].find((el) => /^\s*1\s*2\s*3\s*4/.test(el.textContent || "") && (el.textContent || "").length < 24);
  if (pager && !designQuery) pager.style.display = "none";
}

function markEnd(doc, lang, host, showSamples) {
  let found = false;
  for (const el of doc.querySelectorAll("div")) {
    const t = el.textContent.trim();
    if ((t === "Loading more results…" || t === "正在加载更多…" || t === "End of results" || t === "没有更多了") && el.children.length === 0) {
      el.textContent = lang === "zh" ? "没有更多了" : "End of results";
      found = true;
    }
  }
  if (!found && !showSamples && host.querySelector("[data-m58-id]")) {
    const line = doc.createElement("div");
    line.dataset.m58Dyn = "1";
    line.style.cssText = "text-align:center;padding:8px 0 16px;font-size:13px;color:#999";
    line.textContent = lang === "zh" ? "没有更多了" : "End of results";
    host.appendChild(line);
  }
}


// Desktop sidebar "RM Min" / "RM Max" were plain spans. Turn them into numeric inputs; Apply reads them.
function installPriceRange(doc, api, priceMin, priceMax) {
  if (!api || api.variant !== "desktop") return;
  const boxes = [
    ["min", /^(RM Min|RM 最低)$/],
    ["max", /^(RM Max|RM 最高)$/],
  ];
  for (const [kind, re] of boxes) {
    const span = [...doc.querySelectorAll("span")].find((s) => re.test((s.textContent || "").trim()) && s.children.length === 0);
    if (!span) continue;
    const input = doc.createElement("input");
    input.type = "text";
    input.setAttribute("inputmode", "decimal");
    input.setAttribute("data-m58-price", kind);
    input.placeholder = (span.textContent || "").trim();
    input.setAttribute("aria-label", input.placeholder);
    const st = (span.getAttribute("style") || "").replace(/color:\s*#AAA;?/i, "");
    input.setAttribute("style", st + ";box-sizing:border-box;min-width:0;background:#fff;color:#222;font:inherit;font-size:13px;outline:none");
    span.replaceWith(input);
    input.addEventListener("click", (e) => e.stopPropagation());
    input.addEventListener("input", () => {
      input.value = input.value.replace(/[^\d.]/g, "");
    });
    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        applyPriceRange(doc);
      }
    });
  }
  const minInput = doc.querySelector("input[data-m58-price='min']");
  const maxInput = doc.querySelector("input[data-m58-price='max']");
  if (minInput && doc.activeElement !== minInput) minInput.value = priceMin == null ? "" : String(priceMin);
  if (maxInput && doc.activeElement !== maxInput) maxInput.value = priceMax == null ? "" : String(priceMax);
}

export function applyPriceRange(doc) {
  const minInput = doc.querySelector("input[data-m58-price='min']");
  const maxInput = doc.querySelector("input[data-m58-price='max']");
  if (!minInput && !maxInput) return false;
  const clean = (el) => {
    const raw = ((el && el.value) || "").replace(/[^\d.]/g, "");
    return raw === "" || isNaN(Number(raw)) ? "" : String(Number(raw));
  };
  let min = clean(minInput);
  let max = clean(maxInput);
  if (min !== "" && max !== "" && Number(min) > Number(max)) {
    const swap = min; min = max; max = swap;
  }
  window.__M58.refine({ pmin: min, pmax: max });
  return true;
}

// The aircond design page says 128 results, but only the sample cards on the page exist.
// Count the visible sample listing cards (not the CoolServe banner, promos or the About block).
function paintSampleCount(doc, lang) {
  const cards = [...doc.querySelectorAll('[data-m58-sample="aircond"]')].filter((n) => {
    if (n.getBoundingClientRect().height <= 0 || n.style.display === "none") return false;
    const t = (n.innerText || "").replace(/\s+/g, " ").trim();
    if (!/RM\s*\d/.test(t)) return false;
    if (/^(About aircond|关于)/.test(t)) return false;
    if (/^(Home|首页)\s*[›>]/.test(t) || /Compare 128|比较 Petaling/.test(t)) return false;
    if (/CoolServe/.test(t) && /Open mini app|打开小程序|^CoolServe Aircond Mini app|^CoolServe 空调服务 小程序/.test(t) && !/From RM|RM \d+ 起|起/.test(t)) return false;
    return true;
  });
  const n = cards.length;
  if (!n) return;
  for (const el of doc.querySelectorAll("span,div,p")) {
    if (el.children.length) continue;
    const t = el.textContent.trim();
    const m = t.match(/^\d+\s*(results|条结果)(\s*·.*)?$/);
    if (m) {
      el.textContent = (lang === "zh" ? `${n} 条结果` : `${n} results`) + (m[2] || "");
      continue;
    }
    if (/\b128\b/.test(t) && /aircond service listings|条空调/.test(t)) {
      el.textContent = t.replace(/\b128\b/, String(n));
    }
  }
  const pager = [...doc.querySelectorAll("div")].find((el) => /^\s*1\s*2\s*3\s*4/.test(el.textContent || "") && (el.textContent || "").length < 24);
  if (pager) pager.style.display = "none";
}


// Round 46: the existing desktop sample card "Aircond filter cleaning, quarterly home package" (SparkleHome,
// Cleaning · Ara Damansara) is not on the phone results page, so phone Ara Damansara Services showed 0.
// Copy that same card from the desktop results screen into the phone page, laid out like the phone sample cards.
// Nothing new is written: every text and the picture come from the desktop card. Marked dynamic so each mount rebuilds it.
const araDesktopCards = {};
function phoneAraCard(doc, api) {
  if (api.variant === "desktop" || api.variant === "app") return;
  const { area } = params();
  if ((area || "").toLowerCase() !== "ara damansara") return;
  if (doc.querySelector("[data-m58-ara-phone]")) return;
  const zh = api.lang === "zh";
  const key = zh ? "zh" : "en";
  if ([...doc.querySelectorAll('[data-m58-sample="aircond"]')].some((n) => /Ara Damansara/.test(n.textContent || "") && /RM\s*\d/.test(n.textContent || ""))) return;
  const cached = araDesktopCards[key];
  if (!cached) {
    if (cached === null) return;
    araDesktopCards[key] = null;
    fetch("/screens/web/results-d-" + key + ".html").then((r) => r.text()).then((html) => {
      const parsed = new DOMParser().parseFromString(html, "text/html");
      const title = [...parsed.querySelectorAll("div.clamp2")].find((d) => /filter cleaning|滤网清洗/.test(d.textContent || ""));
      if (!title) return;
      araDesktopCards[key] = cardOf(title, parsed).outerHTML;
      mountResults(doc, api);
    }).catch(() => {});
    return;
  }
  const tpl = doc.createElement("div");
  tpl.innerHTML = cached;
  const src = tpl.firstElementChild;
  if (!src) return;
  const model = [...doc.querySelectorAll('[data-m58-sample="aircond"]')].find((n) => /troubleshooting|故障排查/.test(n.textContent || ""));
  if (!model || !model.parentElement) return;
  const card = model.cloneNode(true);
  card.style.display = "";
  card.dataset.m58Sample = "aircond";
  card.dataset.m58AraPhone = "1";
  card.dataset.m58Dyn = "1";
  const srcTitle = src.querySelector("div.clamp2");
  const srcMeta = srcTitle && srcTitle.nextElementSibling;
  const dstTitle = card.querySelector("div.clamp2");
  const dstMeta = dstTitle && dstTitle.nextElementSibling;
  if (!srcTitle || !srcMeta || !dstTitle || !dstMeta) return;
  dstTitle.textContent = srcTitle.textContent.trim();
  const metaParts = srcMeta.textContent.trim().split(" · ");
  const km = metaParts.length > 2 ? metaParts.pop() : "";
  dstMeta.textContent = metaParts.join(" · ");
  const srcBadge = [...src.querySelectorAll("span")].find((b) => /verified|已认证/.test(b.textContent || "") && b.textContent.trim().length < 30);
  const badgeRow = dstMeta.nextElementSibling;
  if (badgeRow && srcBadge) {
    const b = badgeRow.querySelector("span");
    if (b) {
      b.style.background = "#E8F7EE";
      b.style.color = "#1E9E5A";
      b.textContent = srcBadge.textContent.trim();
      const icon = srcBadge.querySelector("svg");
      if (icon) { const ic = icon.cloneNode(true); ic.setAttribute("width", "10"); ic.setAttribute("height", "10"); b.insertBefore(ic, b.firstChild); }
    }
    [...badgeRow.querySelectorAll("span")].slice(1).forEach((x) => x.remove());
  }
  const srcPrice = src.querySelector(".price");
  const dstPrice = card.querySelector(".price");
  if (srcPrice && dstPrice) {
    dstPrice.textContent = srcPrice.textContent.trim();
    const unit = srcPrice.nextElementSibling;
    if (dstPrice.nextElementSibling && unit) dstPrice.nextElementSibling.textContent = unit.textContent.trim();
  }
  const priceRow = dstPrice && dstPrice.parentElement && dstPrice.parentElement.parentElement;
  const dist = priceRow && [...priceRow.children].find((c) => /km/.test(c.textContent || ""));
  if (dist && km) dist.textContent = km;
  const srcSvg = src.querySelector("svg[viewBox='0 0 400 300']");
  const dstSvg = card.querySelector("svg[viewBox='0 0 400 300']");
  if (srcSvg && dstSvg) dstSvg.replaceWith(srcSvg.cloneNode(true));
  model.parentElement.appendChild(card);
}

export function mountResults(doc, api) {
  if (!doc?.body) return;
  tagSamples(doc);
  doc.querySelectorAll("[data-m58-dyn]").forEach((n) => n.remove());
  phoneAraCard(doc, api);
  const { q, tab, sort, filters, area, priceMin, priceMax } = params();
  installPriceRange(doc, api, priceMin, priceMax);
  const rawSlug = api.spec?.filter || "";
  // The Part-time icon opens Jobs (wire.js CATS), so the part-time category lists the jobs.
  const slug = /^(part-time|兼职)$/.test(rawSlug) ? "jobs" : rawSlug;
  const forced = slug && slug !== "services" ? slug : "";
  const designQuery = !q || /aircond|air con|空调|冷气|chemical|化学/i.test(q);
  const showSamples = designQuery && !forced && (!tab || tab === "all" || tab === "全部" || tab === "services" || tab === "服务") && !filters.length && !sort && !area && priceMin == null && priceMax == null;
  // Round 32: /category/services does not force a category (its unfiltered page shows the design samples),
  // so once an area, filter, sort or price narrowed it, rent, jobs and property listings appeared under the Services tab.
  const svcCat = slug === "services" && !tab ? "services" : "";
  // Round 44: the aircond sample cards include "Repairs · Kelana Jaya" and "Cleaning · Ara Damansara".
  // Choosing only that area hid every sample and showed 0 results. Keep the existing sample cards that name the area.
  // Round 48: an area plus a filter dropped every sample, even when the existing area card has that badge.
  // Kelana Jaya + Same-day hid "Aircond troubleshooting & water leak repair", whose badge is Same-day.
  // With filters on, keep an area sample only when its own badges match every chosen filter.
  // Verified matches IC verified / 身份已认证 only. Phone verified / 手机已认证 is a different badge.
  const areaBadge = {
    same: /Same-day|当天上门/,
    verified: /IC verified|身份已认证/,
    ssm: /SSM registered|SSM 注册/,
    top: /Top rated|好评优先/,
    mini: /Mini app|小程序/,
    zh: /Speaks 中文|可中文沟通/,
  };
  const areaFiltersKnown = filters.every((f) => areaBadge[f]);
  const areaOnly = designQuery && !forced && (!tab || tab === "all" || tab === "全部" || tab === "services" || tab === "服务") && (!filters.length || areaFiltersKnown) && !sort && !!area && priceMin == null && priceMax == null;
  const areaCards = areaOnly ? [...doc.querySelectorAll('[data-m58-sample="aircond"]')].filter((n) => {
    if (n.classList.contains("wrap") || n.classList.contains("phone") || n.querySelector("h1")) return false;
    const t = (n.textContent || "").replace(/\s+/g, " ");
    if (!(/RM\s*\d/.test(t) && !/^(About aircond|关于)/.test(t.trim()) && t.toLowerCase().includes(area.toLowerCase()))) return false;
    return filters.every((f) => areaBadge[f].test(t));
  }) : [];
  const areaSamples = areaCards.length > 0;
  const rows = filterListings(searchPool(state), { q: showSamples ? "" : q, tab: tab || forced || svcCat, filters, sort, area, priceMin, priceMax });
  // Round 29: the desktop home page has a second-hand sofa card with no listing page, and search never showed it.
  // Show that same card in search results. It is not added to the catalog, so it gets no listing page.
  if (!showSamples) {
    const sofa = homeSofaRow();
    const sq = (q || "").trim().toLowerCase();
    const sofaQuery = sq && (sofa.hay.includes(sq) || (sq.length >= 3 && "sofa".includes(sq)) || sq.includes("沙发"));
    const catNow = tab || forced;
    const sofaCat = !catNow || /^(all|全部)$/.test(catNow) || /second/.test(catNow) || catNow === "二手";
    const sofaArea = !area || sofa.area.toLowerCase().includes(area.toLowerCase());
    const sofaPrice = (priceMin == null || sofa.priceNum >= priceMin) && (priceMax == null || sofa.priceNum <= priceMax);
    const sofaFilters = !filters.includes("verified") && !filters.includes("ssm") && !filters.includes("top") && !filters.includes("mini");
    if ((sofaQuery || (!sq && /second/.test(forced || ""))) && sofaCat && sofaArea && sofaPrice && sofaFilters && !rows.some((r) => r.id === "home-sofa")) rows.push(sofa);
  }
  const column = !showSamples ? resultsColumn(doc) : null;
  for (const node of doc.querySelectorAll("[data-m58-sample]")) {
    if (node.classList.contains("wrap") || node.classList.contains("phone") || node.querySelector("h1")) continue;
    node.style.display = showSamples ? "" : "none";
  }
  if (areaSamples) {
    for (const card of areaCards) {
      let node = card;
      while (node && node !== doc.body) {
        if (node.style && node.style.display === "none") node.style.display = "";
        node = node.parentElement;
      }
    }
  }
  const wide = api.variant === "desktop";
  const host = doc.createElement("div");
  host.dataset.m58Dyn = "1";
  const extras = showSamples ? rows.filter((r) => r.owner) : rows.filter((r) => !r.aircond || !showSamples);
  if (!showSamples && !rows.length && !areaSamples) host.innerHTML = emptyHtml(q || forced || (svcCat ? (api.lang === "zh" ? "服务" : "services") : ""), api.lang, wide, area);
  else if (extras.length) host.innerHTML = extras.map((r) => cardHtml(r, api.lang, wide)).join("");
  const h1 = doc.querySelector("h1");
  // Round 16: the intro sentence uses the same area as the heading.
  const place = area || "Petaling Jaya";
  const trailKey = forced === "second-hand" ? "secondhand" : forced;
  const categoryName = forced && TRAIL[trailKey]
    ? (api.lang === "zh" ? TRAIL[trailKey].zh : TRAIL[trailKey].en)
    : "";
  if (h1 && (q || forced)) {
    // After switching to another tab on a category page, the heading follows the tab.
    const tabNames = { services: ["Services", "服务"], mini: ["Mini apps", "小程序"], "mini apps": ["Mini apps", "小程序"], rent: ["Rent", "租房"], jobs: ["Jobs", "找工作"], "second-hand": ["Second-hand", "二手"], secondhand: ["Second-hand", "二手"] };
    const tabName = tab && tabNames[tab] ? tabNames[tab][api.lang === "zh" ? 1 : 0] : "";
    const label = tabName || q || categoryName || forced;
    // Round 14: when the search keeps an area from the link, name that area instead of always Petaling Jaya.
    h1.textContent = api.lang === "zh" ? `${label} · ${place}` : `${label} in ${place}`;
    const intro = h1.nextElementSibling;
    if (intro && (/aircond|空调/.test(intro.textContent || "") || /^Sample listings in Petaling Jaya that match|^Petaling Jaya 里和/.test((intro.textContent || "").trim())) && (!designQuery || forced)) {
      intro.textContent = api.lang === "zh"
        ? `${place} 里和“${label}”相符的示例。`
         : `Sample listings in ${place} that match “${label}”.`;
    }
  }
  if (forced && !q && categoryName) {
    const box = doc.querySelector("input[data-m58='q']");
    if (box && /^(aircond service|空调维修)$/i.test(box.value.trim())) box.value = categoryName;
    // After switching tabs on a category page, the search box follows the chosen tab too.
    const boxTabNames = { services: ["Services", "服务"], mini: ["Mini apps", "小程序"], "mini apps": ["Mini apps", "小程序"], rent: ["Rent", "租房"], jobs: ["Jobs", "招聘", "找工作"], "second-hand": ["Second-hand", "二手"] };
    if (box && tab && boxTabNames[tab]) {
      const known = [categoryName, "Jobs", "找工作", "招聘", "Rent", "租房", "Second-hand", "二手", "Services", "服务", "Mini apps", "小程序"];
      if (known.includes(box.value.trim())) box.value = boxTabNames[tab][api.lang === "zh" ? 1 : 0];
    }
  }
  if (host.innerHTML) {
    const countLabel = [...doc.querySelectorAll("span,div")].find((el) => /^\d+\s*(results|条结果)/.test(el.textContent.trim()) && el.textContent.trim().length < 48 && el.children.length === 0);
    const placed = !showSamples && api.variant !== "app" && countLabel?.parentElement?.parentElement;
    if (placed) {
      countLabel.parentElement.parentElement.insertBefore(host, countLabel.parentElement.nextSibling);
    } else if (!showSamples && column) {
      while (column.firstChild) column.removeChild(column.firstChild);
      column.appendChild(host);
      let node = column;
      while (node && node !== doc.body) {
        if (node.style && node.style.display === "none") node.style.display = "";
        node = node.parentElement;
      }
    } else {
      const anchor = doc.querySelector("[data-m58-sample]") || h1 || doc.querySelector(".phone") || doc.body;
      if (anchor?.dataset?.m58Sample && anchor.parentElement) anchor.parentElement.insertBefore(host, anchor);
      else if (h1) h1.insertAdjacentElement("afterend", host);
      else (doc.querySelector(".phone") || doc.body).prepend(host);
    }
  }
  if (!showSamples) {
    const book = [...doc.querySelectorAll("div,span")].find((el) => /Book online|在线预约/.test(el.textContent || "") && (el.textContent || "").length < 90 && !el.querySelector("[data-m58-id]"));
    if (book) {
      const input = doc.querySelector("[data-m58='q']");
      const card = cardOf(book, doc);
      const head = (card.textContent || "").replace(/\s+/g, " ").trim().slice(0, 24);
      if (input && card.contains(input)) {
        const row = book.parentElement;
        if (row && row !== doc.body && !row.contains(input)) row.style.display = "none";
      } else if (card !== doc.body && !card.querySelector("h1") && !/^(Filters|筛选)/.test(head)) {
        if (card.contains(host) && card.parentElement) card.parentElement.insertBefore(host, card);
        card.style.display = "none";
      }
    }
    for (const el of doc.querySelectorAll("span,div,a")) {
      const own = [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join("").trim();
      if (!/^(Open|打开|Open mini app)$/.test(own) || host.contains(el)) continue;
      let row = el;
      while (row.parentElement && row.parentElement !== doc.body && !row.contains(host) && !row.classList.contains("phone") && !row.classList.contains("wrap")) {
        row = row.parentElement;
      }
      if (row.classList.contains("phone") || row.classList.contains("wrap") || row === doc.body || !row.contains(host)) {
        const card = cardOf(el, doc);
        if (card !== doc.body && !card.querySelector("h1")) card.style.display = "none";
      } else if (row.parentElement && !row.querySelector("h1")) {
        row.parentElement.insertBefore(host, row.nextSibling);
        row.style.display = "none";
      }
    }
  }
  if (!showSamples && api.variant !== "app") {
    const countLabel = [...doc.querySelectorAll("span,div")].find((el) => /^\d+\s*(results|条结果)/.test(el.textContent.trim()) && el.children.length === 0 && el.textContent.trim().length < 48);
    const toolbar = countLabel?.tagName === "SPAN" ? countLabel.parentElement : countLabel;
    if (toolbar?.parentElement && host.innerHTML) {
      toolbar.parentElement.insertBefore(host, toolbar.nextSibling);
      let node = toolbar;
      while (node && node !== doc.body) {
        if (node.style.display === "none" && node.dataset.m58Sample !== "aircond") node.style.display = "";
        node = node.parentElement;
      }
    }
  }
  paintTrail(doc, { q, rows, lang: api.lang, designQuery: showSamples, area });
  paintFilters(doc, filters, area, showSamples);
  paintSortLabel(doc, api.lang);
  // A category results page with no tab chosen lists that category, so underline its tab.
  let categoryTab = !tab && forced ? (forced === "secondhand" ? "second-hand" : forced) : tab;
  // Filtering or sorting the aircond Services search leaves samples, but it is still Services.
  if (!categoryTab && designQuery && !forced) categoryTab = "services";
  paintTabs(doc, categoryTab, showSamples);
  if (!showSamples && designQuery && !forced && h1) {
    const intro = h1.nextElementSibling;
    const n = areaSamples ? areaCards.length : rows.length;
    if (intro && /aircond|空调|Sample listings|示例/.test(intro.textContent || "")) {
      intro.textContent = api.lang === "zh"
        ? `比较 ${place} 附近 ${n} 条空调维修清洗信息。查看 RM 价格、认证标志、评分和距离，直接与商家聊天或电话联系。`
        : `Compare ${n} aircond service listing${n === 1 ? "" : "s"} near ${place}. See prices in RM, verified badges, ratings and distance, and chat or call the provider.`;
    }
  }
  hideAircondExtras(doc, showSamples);
  markEnd(doc, api.lang, host, showSamples);
  if (!showSamples) {
    for (const el of doc.querySelectorAll("span,div")) {
      if (el.children.length) continue;
      const t = el.textContent.trim();
      // Phone website layout writes "128 results · Petaling Jaya"; keep the place suffix.
      const m = t.match(/^\d+\s*(results|条结果)(\s*·.*)?$/);
      if (m && areaSamples) {
        el.textContent = (api.lang === "zh" ? areaCards.length + " 条结果" : areaCards.length + (areaCards.length === 1 ? " result" : " results")) + (m[2] ? " · " + area : "");
      } else if (m) {
        // Round 15: when the heading already names the area from the link, the count line names the same area.
        const suffix = m[2] ? (area ? ` · ${area}` : m[2]) : "";
        el.textContent = (api.lang === "zh" ? `${rows.length} 条结果` : `${rows.length} result${rows.length === 1 ? "" : "s"}`) + suffix;
      }
    }
  }
  if (showSamples) paintSampleCount(doc, api.lang);
  const count = [...doc.querySelectorAll("[data-m58-sample]")].filter((n) => n.style.display !== "none").length
    + host.querySelectorAll("[data-m58-id]").length;
  doc.body.dataset.m58Count = String(count);
  const paintSofa = () => host.querySelectorAll("[data-m58-photo='home-sofa']").forEach((el) => { if (!el.querySelector("svg")) el.insertAdjacentHTML("afterbegin", SOFA_SVG); });
  host.querySelectorAll("[data-m58-photo]").forEach((el) => mountSvg(el, el.dataset.m58Photo));
  paintSofa();
  loadPhotos().then(() => {
    host.querySelectorAll("[data-m58-photo]").forEach((el) => mountSvg(el, el.dataset.m58Photo));
    paintSofa();
  });
}

const CONTROLS = new Set([
  "all", "services", "mini apps", "rent", "jobs", "second-hand", "verified", "verified only", "has mini app", "top rated", "same-day", "ssm registered", "speaks 中文", "price", "sort", "area", "type", "filter", "reset", "apply",
  "全部", "服务", "小程序", "租房", "招聘", "找工作", "二手", "已认证", "仅看已认证", "有小程序", "好评优先", "当天上门", "ssm 注册", "可中文沟通", "价格", "排序", "区域", "类型", "筛选", "重置", "确定",
  "all pj", "全 pj", "ss2", "kelana jaya", "ara damansara", "damansara utama", "bandar sunway", "section 14", "kota damansara",
]);

export function isSearchControl(label) {
  // Round 15: the desktop sort control reads "Sort: Recommended".
  if (/^(sort\s*[:：]|排序\s*[:：])/.test(label || "")) return true;
  // Round 33: the sort control shows the chosen sort, so those labels still open the sort sheet.
  if (/^(nearest first|距离最近|price: low to high|价格从低到高)$/.test((label || "").trim())) return true;
  return CONTROLS.has(label);
}
