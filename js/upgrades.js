// Round 70: design upgrades #1-#4 (detail trust, scam-safe chat, rental trust, denser search).
import { CATALOG, listingById } from "./catalog.js";
import { state } from "./state.js";

const RED = "#C1271E";
const shield = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#B8860B" stroke-width="1.9" stroke-linejoin="round" style="flex:none;margin-top:1px"><path d="M12 3l7 3v5c0 4.5-3 8.3-7 10-4-1.7-7-5.5-7-10V6z"/></svg>';

function el(doc, tag, style, html) {
  const n = doc.createElement(tag);
  if (style) n.setAttribute("style", style);
  if (html != null) n.innerHTML = html;
  return n;
}
const txt = (n) => ((n && n.textContent) || "").replace(/\s+/g, " ").trim();
const visible = (n) => n && getComputedStyle(n).display !== "none";

function currentRow(api) {
  const id = decodeURIComponent((api.path.match(/^\/l\/([^/?#]+)/) || [])[1] || "");
  const mine = (state.listings || []).find((l) => l.id === id);
  return mine ? { ...mine, id, mine: true } : listingById(id);
}

const BADGES = {
  "IC verified": ["IC verified", "Identity checked against MyKad.", "身份证已认证", "身份已对照 MyKad 核实。"],
  "身份证已认证": ["IC verified", "Identity checked against MyKad.", "身份证已认证", "身份已对照 MyKad 核实。"],
  // Round 70b: the screens say 身份已认证 / 好评优先.
  "身份已认证": ["IC verified", "Identity checked against MyKad.", "身份已认证", "身份已对照 MyKad 核实。"],
  "SSM registered": ["SSM registered", "Business registered with SSM.", "SSM 注册", "商家已在 SSM 注册。"],
  "SSM 注册": ["SSM registered", "Business registered with SSM.", "SSM 注册", "商家已在 SSM 注册。"],
  "Top rated": ["Top rated", "Rated 4.7 or higher by customers.", "好评商家", "顾客评分 4.7 或以上。"],
  "好评商家": ["Top rated", "Rated 4.7 or higher by customers.", "好评商家", "顾客评分 4.7 或以上。"],
  "好评优先": ["Top rated", "Rated 4.7 or higher by customers.", "好评优先", "顾客评分 4.7 或以上。"],
  "Same-day": ["Same-day", "Can come on the same day.", "当天上门", "可当天上门服务。"],
  "当天上门": ["Same-day", "Can come on the same day.", "当天上门", "可当天上门服务。"],
  "Phone verified": ["Phone verified", "Phone number confirmed by SMS code.", "手机已验证", "手机号已通过短信验证码确认。"],
  "手机已验证": ["Phone verified", "Phone number confirmed by SMS code.", "手机已验证", "手机号已通过短信验证码确认。"],
  "Direct owner": ["Direct owner", "Listed by the owner, no agent fee.", "业主直租", "业主本人发布，无中介费。"],
  "业主直租": ["Direct owner", "Listed by the owner, no agent fee.", "业主直租", "业主本人发布，无中介费。"],
};

function badgeRow(doc) {
  return [...doc.querySelectorAll("div")].find((d) => {
    const kids = [...d.children];
    return kids.length >= 1 && kids.every((k) => k.tagName === "SPAN") && kids.some((k) => BADGES[txt(k)]) && /flex-wrap/.test(d.getAttribute("style") || "");
  });
}

function badgeMeaning(api, label) {
  const zh = api.lang === "zh";
  const b = BADGES[label];
  api.sheet({
    title: b ? (zh ? b[2] : b[0]) : label,
    body: b ? (zh ? b[3] : b[1]) : (zh ? "这个标签说明发布者的认证情况。" : "This badge describes how the poster is verified."),
    actions: [{ label: zh ? "关闭" : "Close", primary: true }],
  });
}

function reportSheet(api, what) {
  const zh = api.lang === "zh";
  api.sheet({
    title: zh ? "举报" : "Report",
    body: zh ? "谢谢。举报" + what + "已记录在这台设备上，我们会进行审核。" : "Thanks. Your report on this " + what + " is saved on this device and will be reviewed.",
    actions: [{ label: zh ? "关闭" : "Close", primary: true }],
  });
}

// ---------- #1 Detail trust ----------
function detailTrust(doc, api, row) {
  const zh = api.lang === "zh";
  const badges = badgeRow(doc);
  if (badges && !badges.dataset.r70) {
    badges.dataset.r70 = "1";
    [...badges.children].forEach((b) => {
      if (!visible(b) || !BADGES[txt(b)]) return;
      b.style.cursor = "pointer";
      b.setAttribute("data-r70-badge", "1");
      b.setAttribute("role", "button");
      if (!/›/.test(b.textContent)) b.textContent = txt(b) + " ›";
      b.style.fontSize = "12px";
    });
    const hint = el(doc, "div", "margin-top:8px;padding:8px 10px;background:#F7F7F7;border-radius:6px;font-size:12px;color:#555;line-height:1.5",
      zh ? "标签说明：身份证已认证 = 身份已对照 MyKad 核实；SSM 注册 = 商家已在 SSM 注册。点任意标签查看说明。"
         : "What these mean: IC verified = identity checked against MyKad; SSM registered = business registered with SSM. Tap any badge for details.");
    hint.setAttribute("data-r70", "badge-hint");
    badges.after(hint);
  }
}

function safetyStrip(doc, api, row) {
  if (doc.querySelector("[data-r70='safety']")) return;
  const zh = api.lang === "zh";
  const rent = row && row.cat === "rent";
  const strip = el(doc, "div", "background:#FFF9EC;border:1px solid #F3E2B8;border-radius:8px;margin:8px 12px;padding:10px 12px;display:flex;gap:8px;align-items:flex-start");
  strip.setAttribute("data-r70", "safety");
  const body = rent
    ? (zh ? "<b>租房安全</b><ul style=\"margin:4px 0 0 16px;padding:0\"><li>看房前不要支付订金或中介费。</li><li>确认对方是业主或持牌中介，看房时核对身份证件。</li><li>请在本地圈内聊天，保留记录。</li></ul>"
          : "<b>Renting safely</b><ul style=\"margin:4px 0 0 16px;padding:0\"><li>Don't pay a deposit or booking fee before viewing.</li><li>Check the person is the owner or a licensed agent, and verify ID at the viewing.</li><li>Keep chats inside Localoop so there's a record.</li></ul>")
    : (zh ? "<b>安全提示：</b>开工前在聊天中确认价格，服务开始前不要向个人账户支付订金。" : "<b>Stay safe:</b> agree the price in chat before work starts, and never pay a deposit to a personal account.");
  const links = '<div style="margin-top:6px;display:flex;gap:14px;flex-wrap:wrap"><span data-r70-report="listing" role="button" style="color:' + RED + ';font-weight:700;cursor:pointer;text-decoration:underline">' + (zh ? "举报此信息" : "Report this listing") + "</span>"
    + (rent ? '<span data-r70-report="rented" role="button" style="color:' + RED + ';font-weight:700;cursor:pointer;text-decoration:underline">' + (zh ? "已租出？告诉其他人" : "Already rented? Let others know") + "</span>" : "") + "</div>";
  strip.innerHTML = shield + '<div style="flex:1;font-size:12px;color:#5A4A1A;line-height:1.5">' + body + links + "</div>";
  const desc = [...doc.querySelectorAll("div,h2,h3")].find((d) => /^(Description|描述|详情描述|详细描述)$/.test(txt(d)) && d.children.length === 0 && visible(d));
  let anchor = desc ? desc.parentElement : null;
  if (anchor && anchor.classList.contains("card") === false && desc && desc.tagName !== "DIV") anchor = desc.parentElement;
  const existingTip = [...doc.querySelectorAll("div")].find((d) => /^Safety tip|^安全提示/.test(txt(d)) && d.children.length <= 3 && !d.closest("[data-r70]"));
  if (existingTip && rent) {
    const card = existingTip.parentElement && existingTip.parentElement.children.length <= 2 ? existingTip.parentElement : existingTip;
    card.after(strip);
    existingTip.style.display = "none";
    existingTip.setAttribute("data-r70-replaced", "1");
    return;
  }
  if (existingTip && !rent) {
    // desktop already has a safety tip with Report; add only the report hook
    return;
  }
  const similar = [...doc.querySelectorAll("div")].find((d) => /^(Similar services nearby|附近相似服务|Similar listings|相似信息)/.test(txt(d)) && d.children.length === 0);
  if (anchor && anchor.parentElement) anchor.after(strip);
  else if (similar && similar.parentElement) similar.parentElement.before(strip);
  else doc.body.appendChild(strip);
}

// ---------- #3 Rental trust ----------
const RENT_RANGE = { "surian-798": [1600, 2000, "Kelana Jaya"], "setia-798": [1500, 1900, "Ara Damansara"], "studio-lrt": [850, 1100, "Petaling Jaya"] };
function rentalTrust(doc, api, row) {
  if (!row || row.cat !== "rent" || doc.querySelector("[data-r70='rent']")) return;
  const zh = api.lang === "zh";
  const badges = badgeRow(doc);
  const price = [...doc.querySelectorAll("span")].find((s) => /RM/.test(txt(s)) && /font-size:24px/.test(s.getAttribute("style") || ""));
  if (price && price.parentElement) {
    price.style.whiteSpace = "nowrap";
    const chip = el(doc, "span", "font-size:12px;color:#1E9E5A;background:#E8F7EE;border-radius:10px;padding:2px 8px;font-weight:600;white-space:nowrap;align-self:center", zh ? "✓ 3 小时前确认可租" : "✓ Confirmed available 3 h ago");
    chip.setAttribute("data-r70", "fresh");
    price.parentElement.style.flexWrap = "wrap";
    price.parentElement.appendChild(chip);
    chip.style.marginLeft = "0";
  }
  if (badges) {
    const owner = el(doc, "span", "font-size:12px;color:#1FA36B;background:#EAF8F1;border-radius:3px;padding:2px 6px;white-space:nowrap;cursor:pointer", (zh ? "业主直租" : "Direct owner") + " ›");
    owner.setAttribute("data-r70-badge", "1");
    owner.setAttribute("role", "button");
    badges.insertBefore(owner, badges.firstChild);
    [...badges.children].forEach((b) => { if (visible(b)) b.style.fontSize = "12px"; });
  }
  const range = RENT_RANGE[row.id] || [Math.round((row.priceNum || 1500) * 0.9), Math.round((row.priceNum || 1500) * 1.15), ""];
  const p = row.priceNum || 0;
  const lo = range[0], hi = range[1];
  const pos = Math.max(4, Math.min(96, ((p - lo * 0.85) / (hi * 1.15 - lo * 0.85)) * 100));
  const within = p >= lo && p <= hi;
  const card = el(doc, "div", "background:#fff;margin-top:8px;padding:12px 16px");
  card.setAttribute("data-r70", "rent");
  const fmt = (n) => "RM " + n.toLocaleString("en-MY");
  card.innerHTML = '<div style="display:flex;justify-content:space-between;align-items:center"><span style="font-size:17px;font-weight:800">' + (zh ? "附近租金" : "Rent nearby") + '</span><span style="font-size:12px;color:' + (within ? "#1E9E5A" : "#B8860B") + ';background:' + (within ? "#E8F7EE" : "#FFF9EC") + ';border-radius:10px;padding:2px 8px;font-weight:600">' + (within ? (zh ? "在合理范围内" : "Within typical range") : p < lo ? (zh ? "低于常见租金" : "Below typical") : (zh ? "高于常见租金" : "Above typical")) + "</span></div>"
    + '<div style="position:relative;height:8px;border-radius:4px;background:#EEE;margin:18px 4px 6px"><div style="position:absolute;left:25%;right:25%;top:0;bottom:0;background:#BFE8CF;border-radius:4px"></div><div style="position:absolute;left:' + pos.toFixed(1) + '%;top:-4px;width:16px;height:16px;margin-left:-8px;border-radius:8px;background:#E02E24;border:2px solid #fff;box-shadow:0 1px 3px rgba(0,0,0,.25)"></div></div>'
    + '<div style="display:flex;justify-content:space-between;font-size:11.5px;color:#999"><span>' + fmt(Math.round(lo * 0.85 / 50) * 50) + "</span><span>" + fmt(Math.round(hi * 1.15 / 50) * 50) + "</span></div>"
    + '<div style="font-size:12px;color:#555;margin-top:6px">' + (zh ? "附近同类单位常见租金：" : "Typical nearby: ") + fmt(lo) + "–" + fmt(hi).replace("RM ", "RM ") + (zh ? "/月（示例数据）" : "/mo (sample data)") + "</div>";
  const ownerRow = [...doc.querySelectorAll("div")].find((d) => /display:flex/.test(d.getAttribute("style") || "") && [...d.children].some((c) => /^(Owner|业主|Agent|中介)/.test(txt(c)) || /^(Owner|业主)/.test(txt(c.firstElementChild))));
  // Round 70b: the studio listing shows Type / Sq ft / Near / Distance instead of Rooms.
  const stats = [...doc.querySelectorAll("div")].find((d) => [...d.children].some((c) => /^(Rooms|房间|卧室|Type|类型)$/.test(txt(c.lastElementChild))));
  const host = stats ? stats.parentElement : null;
  if (host) host.after(card);
  // Round 70b: on the phone website layout the stats strip is hidden, and whatever follows it gets hidden too,
  // so on that layout put the card just before the owner / "The room" block, which is shown there.
  const hostHidden = () => host && (getComputedStyle(host).display === "none" || host.getClientRects().length === 0);
  const placeCard = () => {
    if (!hostHidden()) return;
    if (card.previousElementSibling !== host && card.getClientRects().length > 0) return;
    const anchor = [...doc.querySelectorAll("div")].find((d) => d.children.length === 0 && /^(The room|The apartment|The suite|房间信息|公寓信息|套房信息|单位信息|房屋信息|房源信息|Description|详情描述|描述)$/.test(txt(d)) && visible(d));
    const block = anchor ? (anchor.closest(".card") || anchor.parentElement) : null;
    if (block && block !== doc.body && !block.contains(card)) {
      block.before(card);
      card.style.display = "";
      card.style.margin = "8px 0";
    }
  };
  placeCard();
  setTimeout(placeCard, 0);
  setTimeout(placeCard, 400);
  const who = [...doc.querySelectorAll("div")].find((d) => d.children.length === 0 && /^(Owner|业主)\s*·/.test(txt(d)));
  if (who) {
    const sub = who.nextElementSibling;
    const line = el(doc, "div", "font-size:12px;color:#666;margin-top:3px", (zh ? "业主直租 · 无中介费 · " : "Direct owner · no agent fee · ") + '<span style="color:#1E9E5A;font-weight:600">' + (zh ? "回复率 95%" : "Replies to 95%") + "</span>");
    line.setAttribute("data-r70", "owner");
    (sub || who).after(line);
  }
}

// ---------- #2 Scam-safe chat ----------
const RISKY = /(deposit|订金|定金|whats\s?app|telegram|wechat|微信|transfer|转账|bank in|prepaid|预付)/i;
function riskyWarning(doc, api, bubbleWrap) {
  const zh = api.lang === "zh";
  const w = el(doc, "div", "margin:-4px 0 12px;padding:9px 11px;border-radius:8px;background:#FFF1F0;border:1px solid #F6C9C5;font-size:12px;color:#8A2A22;line-height:1.5");
  w.setAttribute("data-r70", "risk");
  w.innerHTML = "<b>⚠ " + (zh ? "小心：</b>这条消息提到订金或转到其他应用。离开本地圈的消息，出问题时无法核查。" : "Careful:</b> this message asks for a deposit or moves to another app. Messages outside Localoop can't be checked if something goes wrong.")
    + '<div style="display:flex;gap:8px;margin-top:7px;align-items:center"><span data-r70-report="message" role="button" style="background:#E02E24;color:#fff;border-radius:12px;padding:3px 12px;font-weight:700;cursor:pointer">' + (zh ? "举报" : "Report") + '</span><span data-r70-block="1" role="button" style="border:1px solid #E0A9A4;color:' + RED + ';border-radius:12px;padding:3px 12px;font-weight:700;cursor:pointer;background:#fff">' + (zh ? "拉黑" : "Block") + '</span><span data-r70-tips="1" role="button" style="margin-left:auto;color:#8A2A22;cursor:pointer;text-decoration:underline">' + (zh ? "安全提示 ›" : "Safety tips ›") + "</span></div>";
  bubbleWrap.after(w);
}
export function upgradeChat(doc, api) {
  if (api.route !== "messages") return;
  let panel = doc.querySelector("[data-m58-thread-panel]");
  if (!panel) {
    // Round 70: the desktop website inbox has no "Open conversation" header, so its thread panel is never tagged.
    const n0 = doc.querySelector("[data-m58='thread-name']");
    const log0 = doc.querySelector("[data-m58='thread-log']");
    let c = n0;
    while (c && log0 && !c.contains(log0)) c = c.parentElement;
    if (c && c !== doc.body) { c.setAttribute("data-m58-thread-panel", "desktop"); panel = c; }
  }
  if (!panel) return;
  const zh = api.lang === "zh";
  const name = panel.querySelector("[data-m58='thread-name']");
  if (name && !panel.querySelector("[data-r70='chat-badges']")) {
    const line = el(doc, "div", "display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin-top:3px;font-size:11.5px;color:#8A8A8A",
      '<span style="color:#1E9E5A;background:#E8F7EE;border-radius:4px;padding:0 5px;font-weight:600">✓ ' + (zh ? "手机已验证" : "Phone verified") + "</span><span>" + (zh ? "2025 年加入" : "Joined 2025") + "</span>");
    line.setAttribute("data-r70", "chat-badges");
    (name.parentElement || name).after(line);
  }
  const log = panel.querySelector("[data-m58='thread-log']");
  if (log && !panel.querySelector("[data-r70='chat-banner']") && !sessionStorage.getItem("m58r70BannerOff")) {
    const ban = el(doc, "div", "margin:0 0 10px;padding:8px 10px;border-radius:8px;background:#FFF9EC;border:1px solid #F3E2B8;display:flex;gap:8px;align-items:flex-start;font-size:12px;color:#5A4A1A;line-height:1.5");
    ban.setAttribute("data-r70", "chat-banner");
    ban.innerHTML = shield + '<div style="flex:1">' + (zh ? "<b>请在本地圈内交流。</b>看货前不要支付订金，尽量在公共场所见面。" : "<b>Keep it in Localoop chat.</b> Never pay a deposit before you see the item. Meet in a public place.") + '</div><span data-r70-dismiss="1" role="button" aria-label="' + (zh ? "关闭" : "Dismiss") + '" style="cursor:pointer;color:#9A8A5A;font-size:15px;line-height:1;padding:0 2px">×</span>';
    log.insertBefore(ban, log.firstChild);
  }
  if (log) {
    [...log.children].forEach((m) => {
      if (m.getAttribute("data-r70") || m.nextElementSibling && m.nextElementSibling.getAttribute && m.nextElementSibling.getAttribute("data-r70") === "risk") return;
      const bubble = m.firstElementChild && m.firstElementChild.firstElementChild;
      if (!bubble || m.children.length !== 1) return;
      if (RISKY.test(txt(bubble))) riskyWarning(doc, api, m);
    });
  }
  const chips = [...panel.querySelectorAll("span")].find((s) => /^(Send location|发送位置)$/.test(txt(s)));
  if (chips && !panel.querySelector("[data-r70='meet']")) {
    const c = el(doc, "span", chips.getAttribute("style"), "📍 " + (zh ? "分享见面地点" : "Share meeting point"));
    c.setAttribute("data-r70", "meet");
    c.setAttribute("role", "button");
    chips.parentElement.insertBefore(c, chips);
  }
}

// ---------- #4 Denser search ----------
function priceNum(s) {
  const m = String(s || "").replace(/,/g, "").match(/RM\s*(\d+(?:\.\d+)?)/);
  return m ? Number(m[1]) : null;
}
function typicalRange(rows) {
  const ps = rows.map((r) => r.priceNum).filter((n) => n > 0).sort((a, b) => a - b);
  if (!ps.length) return null;
  return [ps[0], ps[ps.length - 1]];
}
function resultRows(doc) {
  const set = new Set();
  doc.querySelectorAll("[data-m58-sample],[data-m58-id],[data-m58-dyn]").forEach((n) => set.add(n));
  let all = [...set];
  all = all.flatMap((n) => {
    if (!n.hasAttribute("data-m58-id") && !n.hasAttribute("data-m58-sample")) {
      const inner = [...n.querySelectorAll("[data-m58-id]")];
      if (inner.length) return inner;
    }
    return [n];
  });
  all = [...new Set(all)];
  return all.filter((n) => visible(n) && n.getBoundingClientRect().height > 20 && !all.some((o) => o !== n && o.contains(n)) && !isBanner(n));
}
function isBanner(n) {
  const t = txt(n);
  return /^(CoolServe)/.test(t) && /(Open|打开)/.test(t) && !/From RM|RM \d+ 起|起/.test(t) || /^(About|关于|End of results|没有更多)/.test(t) || /^(Home|首页)\s*[›>]/.test(t);
}
function kmOf(n, row) {
  if (row && row.km != null) return row.km;
  // Round 70: the text right before the distance can be a price ("RM 120" + "9.6 km"), so start at a separator.
  // Read each text node on its own, because neighbouring nodes can run together ("RM 120" + "9.6 km").
  const w = n.ownerDocument.createTreeWalker(n, 4);
  let t;
  while ((t = w.nextNode())) {
    const v = t.nodeValue || "";
    const m = v.match(/(?:^|[^\d.,])(\d+(?:\.\d+)?)\s*km\b/);
    if (m) return Number(m[1]);
  }
  return null;
}
function rowTitle(n) {
  const t = [...n.querySelectorAll("div")].find((d) => /font-weight:700|font-weight:800/.test(d.getAttribute("style") || "") && txt(d).length > 8);
  return txt(t);
}
function searchUpgrade(doc, api) {
  const zh = api.lang === "zh";
  const rows = resultRows(doc).filter((n) => !(n.parentElement && /grid/.test(getComputedStyle(n.parentElement).display)));
  if (!rows.length) return;
  const chipsRow = [...doc.querySelectorAll("div")].find((d) => [...d.children].some((c) => /^(SSM registered|SSM 注册)$/.test(txt(c))) && [...d.children].some((c) => /^(All|全部)$/.test(txt(c))));
  if (chipsRow && !chipsRow.querySelector("[data-r70='near']")) {
    const ref = [...chipsRow.children].find((c) => /^(SSM registered|SSM 注册)$/.test(txt(c)));
    const c = el(doc, "span", ref.getAttribute("style"), zh ? "3 公里内" : "Within 3 km");
    c.setAttribute("data-r70", "near");
    c.setAttribute("role", "button");
    chipsRow.appendChild(c);
  }
  const filterBar = [...doc.querySelectorAll("div")].find((d) => [...d.children].length === 5 && [...d.children].some((c) => /^(Sort ▾|排序 ▾)$/.test(txt(c))));
  if (filterBar && !filterBar.querySelector("[data-r70='dist']")) {
    const sort = [...filterBar.children].find((c) => /^(Sort ▾|排序 ▾)$/.test(txt(c)));
    const d = el(doc, "span", sort.getAttribute("style") || "", zh ? "距离 ▾" : "Distance ▾");
    d.setAttribute("data-r70", "dist");
    d.setAttribute("role", "button");
    sort.before(d);
  }
  // Round 70: desktop website search has no chip row or Distance filter, so add "Within 3 km" and
  // "Distance" after the Same-day chip in its filter strip.
  if (!doc.body.querySelector(".phone") && !doc.querySelector("[data-r70='near']")) {
    // Desktop strip holds the "N results" text; the mobile website strip holds the Sort chip instead.
    const strip = [...doc.querySelectorAll("div")].find((d) => [...d.children].some((c) => /^(Same-day|当天上门)$/.test(txt(c))) && [...d.children].some((c) => /^\d+\s*(results|条结果)$/.test(txt(c)) || /^(Sort|排序)$/.test(txt(c))));
    if (strip) {
      const sd = [...strip.children].find((c) => /^(Same-day|当天上门)$/.test(txt(c)));
      const near = el(doc, "span", sd.getAttribute("style") || "", zh ? "3 公里内" : "Within 3 km");
      near.setAttribute("data-r70", "near");
      near.setAttribute("role", "button");
      near.style.cursor = "pointer";
      const dist = el(doc, "span", sd.getAttribute("style") || "", zh ? "距离 ▾" : "Distance ▾");
      dist.setAttribute("data-r70", "dist");
      dist.setAttribute("role", "button");
      dist.style.cursor = "pointer";
      sd.after(near);
      near.after(dist);
    }
  }
  // match rows to catalog
  const matched = [];
  rows.forEach((n) => {
    const id = n.getAttribute("data-m58-id");
    let row = id ? listingById(id) || (state.listings || []).find((l) => l.id === id) : null;
    if (!row) {
      const t = rowTitle(n);
      row = CATALOG.find((r) => t && ((zh ? r.titleZh : r.titleEn) === t || t.startsWith(((zh ? r.titleZh : r.titleEn) || "").slice(0, 24))));
    }
    matched.push([n, row]);
  });
  const first = rows[0];
  if (!doc.querySelector("[data-r70='count']")) {
    const bar = el(doc, "div", "display:flex;justify-content:space-between;align-items:center;padding:8px 14px 2px;font-size:12.5px;color:#666");
    bar.setAttribute("data-r70", "count");
    const n = rows.length;
    bar.innerHTML = '<span data-r70-counttext="1">' + (zh ? "共 " + n + " 条结果" : n + (n === 1 ? " result" : " results")) + '</span><span data-r70-map="1" role="button" style="color:' + RED + ';font-weight:700;cursor:pointer">🗺 ' + (zh ? "地图" : "Map") + "</span>";
    const holder = first.parentElement && first.parentElement.hasAttribute("data-m58-dyn") && !first.parentElement.hasAttribute("data-m58-id") ? first.parentElement : first;
    holder.before(bar);
    const existingCount = [...doc.querySelectorAll("span,div")].some((x) => x.children.length <= 1 && !x.closest("[data-r70]") && /^\d+\s*(results?|条结果)(\s*·.*)?$/.test(txt(x)) && visible(x));
    if (existingCount) bar.querySelector("[data-r70-counttext]").style.display = "none";
    const pool = matched.map((m) => m[1]).filter(Boolean);
    const cats = {};
    pool.forEach((r) => { cats[r.cat] = (cats[r.cat] || 0) + 1; });
    const top = Object.entries(cats).sort((a, b) => b[1] - a[1])[0];
    if (top && top[0] === "services") {
      const rg = typicalRange(pool.filter((r) => r.aircond));
      if (rg) {
        const hint = el(doc, "div", "padding:2px 14px 6px;font-size:12px;color:#777", "💡 " + (zh ? "附近空调服务常见价格：RM " : "Typical aircond service nearby: RM ") + rg[0] + "–" + rg[1]);
        hint.setAttribute("data-r70", "typical");
        bar.after(hint);
      }
    }
  }
  const airRg = typicalRange(CATALOG.filter((r) => r.aircond));
  matched.forEach(([n, row]) => {
    if (n.dataset.r70) return;
    n.dataset.r70 = "1";
    const km = kmOf(n, row);
    if (km != null) n.setAttribute("data-r70-km", String(km));
    // denser rows: thumbnail left, details right
    const kids = [...n.children];
    const thumb = kids[0];
    const phone = doc.documentElement.clientWidth < 820 && (doc.body.querySelector(".phone") || window.innerWidth < 820);
    if (phone && !n.hasAttribute("data-m58-dyn") && kids.length >= 2 && thumb.querySelector("svg,img") && !/CoolServe|Open/.test(txt(n).slice(0, 20)) && getComputedStyle(n).display !== "flex") {
      n.style.display = "flex";
      n.style.gap = "10px";
      n.style.alignItems = "flex-start";
      thumb.style.flex = "none";
      thumb.style.width = "112px";
      thumb.style.height = "86px";
      thumb.style.borderRadius = "6px";
      thumb.style.overflow = "hidden";
      const svg = thumb.querySelector("svg");
      if (svg) { svg.setAttribute("width", "100%"); svg.setAttribute("height", "100%"); svg.setAttribute("preserveAspectRatio", svg.getAttribute("preserveAspectRatio") || "xMidYMid slice"); }
      n.setAttribute("data-r70-row", "1");
    }
    // rating
    const hasRating = /★/.test(n.innerHTML) || [...n.querySelectorAll("span,div")].some((x) => x.children.length === 0 && /^[0-5]\.\d$/.test(txt(x)));
    if (!hasRating && row && row.rating) {
      const meta = [...n.querySelectorAll("div")].find((d) => /·/.test(txt(d)) && /font-size:12px/.test(d.getAttribute("style") || ""));
      const r = el(doc, "div", "font-size:12px;color:#666;margin-top:3px", '<span style="color:#E08A00;font-weight:700">★ ' + Number(row.rating).toFixed(1) + "</span>");
      r.setAttribute("data-r70", "rating");
      if (meta) meta.before(r); else n.appendChild(r);
    }
    // price hint for aircond services
    if (row && row.aircond && airRg) {
      const price = [...n.querySelectorAll("span")].find((s) => /RM/.test(txt(s)) && /font-weight:800/.test(s.getAttribute("style") || ""));
      if (price && price.parentElement) {
        const v = row.priceNum;
        const label = v > airRg[1] ? (zh ? "高于常见价" : "Above typical") : (zh ? "价格合理" : "Fair price");
        const h = el(doc, "span", "font-size:11.5px;color:" + (v > airRg[1] ? "#B8860B" : "#1E9E5A") + ";font-weight:600;white-space:nowrap", label);
        h.setAttribute("data-r70", "price");
        price.parentElement.appendChild(h);
      }
    }
  });
  applyNear(doc, api);
}

function applyNear(doc, api) {
  const zh = api.lang === "zh";
  const chip = doc.querySelector("[data-r70='near']");
  const on = chip && chip.dataset.on === "1";
  let shown = 0;
  // Only rows that got a distance are listings; banners (e.g. the ZH business sign-up card) are skipped.
  resultRows(doc).concat([...doc.querySelectorAll("[data-r70-hidden='1']")]).filter((n) => n.hasAttribute("data-r70-km")).forEach((n) => {
    const km = Number(n.getAttribute("data-r70-km"));
    const hide = on && km > 3;
    if (hide) { n.style.display = "none"; n.setAttribute("data-r70-hidden", "1"); }
    else { if (n.getAttribute("data-r70-hidden") === "1") { n.style.display = ""; n.removeAttribute("data-r70-hidden"); } shown++; }
  });
  if (chip) {
    chip.style.background = on ? "#FDECEB" : "#F5F5F5";
    chip.style.color = on ? RED : "#555";
    chip.style.fontWeight = on ? "600" : "400";
  }
  const label = zh ? "共 " + shown + " 条结果" : shown + (shown === 1 ? " result" : " results");
  const ct = doc.querySelector("[data-r70-counttext]");
  if (ct) ct.textContent = label;
  // Round 70: keep the page's own "N results" text in step with the filter. The page can recount later
  // (results.js), so the unfiltered text is read again whenever the filter is off.
  [...doc.querySelectorAll("span,div")].forEach((x) => {
    if (x.children.length > 1 || x.closest("[data-r70]")) return;
    if (!on) {
      if (x.dataset.r70Filtered === "1" && x.dataset.r70Base !== undefined) { x.textContent = x.dataset.r70Base; delete x.dataset.r70Filtered; }
      if (/^\d+\s*(results?|条结果)$/.test(txt(x))) x.dataset.r70Base = txt(x);
      return;
    }
    const base = x.dataset.r70Base;
    if (base === undefined) return;
    x.textContent = /条结果/.test(base) ? shown + " 条结果" : shown + (shown === 1 ? " result" : " results");
    x.dataset.r70Filtered = "1";
  });
}

function mapSheet(doc, api) {
  const zh = api.lang === "zh";
  // The sheet body is shown as plain text (escaped), so list the rows as text lines.
  const items = resultRows(doc).map((n) => {
    const km = n.getAttribute("data-r70-km");
    return "📍 " + rowTitle(n).slice(0, 60) + (km ? " · " + km + " km" : "");
  }).join("\n");
  api.sheet({
    title: zh ? "地图" : "Map",
    body: (zh ? "地图视图即将推出。按距离排列：" : "Map view is coming soon. Listed by distance:") + "\n" + items,
    actions: [{ label: zh ? "关闭" : "Close", primary: true }],
  });
  const pEl = doc.defaultView && doc.defaultView.parent && doc.defaultView.parent.document.querySelector("#sheet p");
  if (pEl) pEl.style.whiteSpace = "pre-line";
}

// ---------- click handling ----------
function onClick(doc, api, e) {
  const t = e.target && e.target.nodeType === 1 ? e.target : e.target && e.target.parentElement;
  if (!t || !t.closest) return false;
  const badge = t.closest("[data-r70-badge]");
  if (badge) { badgeMeaning(api, txt(badge).replace(/\s*›$/, "")); return true; }
  const rep = t.closest("[data-r70-report]");
  if (rep) { const k = rep.getAttribute("data-r70-report"); reportSheet(api, k === "message" ? (api.lang === "zh" ? "消息" : "message") : (api.lang === "zh" ? "信息" : "listing")); return true; }
  if (t.closest("[data-r70-block]")) { api.toast(api.lang === "zh" ? "已拉黑（仅保存在这台设备上）" : "Blocked (saved on this device only)"); return true; }
  if (t.closest("[data-r70-tips]")) { api.sheet({ title: api.lang === "zh" ? "安全提示" : "Safety tips", body: api.lang === "zh" ? "不要提前支付订金。不要转到其他应用聊天。在公共场所见面验货。" : "Never pay a deposit in advance. Don't move the chat to another app. Meet in a public place and check the item.", actions: [{ label: api.lang === "zh" ? "关闭" : "Close", primary: true }] }); return true; }
  if (t.closest("[data-r70-dismiss]")) { const b = doc.querySelector("[data-r70='chat-banner']"); if (b) b.remove(); try { sessionStorage.setItem("m58r70BannerOff", "1"); } catch {} return true; }
  const meet = t.closest("[data-r70='meet']");
  if (meet) { const inp = doc.querySelector("[data-m58='compose']"); if (inp) { inp.value = api.lang === "zh" ? "我们在附近的公共场所见面吧，比如 LRT 站出口。" : "Let's meet at a public place nearby, e.g. the LRT station exit."; inp.focus(); } return true; }
  const near = t.closest("[data-r70='near'],[data-r70='dist']");
  if (near) {
    const chip = doc.querySelector("[data-r70='near']");
    if (chip) { chip.dataset.on = chip.dataset.on === "1" ? "0" : "1"; applyNear(doc, api); }
    return true;
  }
  if (t.closest("[data-r70-map]")) { mapSheet(doc, api); return true; }
  return false;
}

export function applyUpgrades(doc, api) {
  try {
    if (!doc.body.dataset.r70clicks) {
      doc.body.dataset.r70clicks = "1";
      doc.addEventListener("click", (e) => { if (onClick(doc, api, e)) { e.stopPropagation(); e.preventDefault(); } }, true);
    }
    if (api.route === "detail") {
      const row = currentRow(api);
      if (row && row.id !== "expired") {
        detailTrust(doc, api, row);
        if (row.cat === "rent") rentalTrust(doc, api, row);
        safetyStrip(doc, api, row);
      }
    }
    if (api.route === "search" || api.route === "category") searchUpgrade(doc, api);
    if (api.route === "messages") upgradeChat(doc, api);
  } catch (err) {
    console.warn("upgrades", err);
  }
}
