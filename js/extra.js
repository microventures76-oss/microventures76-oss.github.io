import { CATALOG } from "./catalog.js";
const T = {
  en: {
    me: "Me",
    community: "Community",
    recommended: "Recommended",
    post: "Post",
    messages: "Messages",
    login: "Log in",
    logout: "Log out",
    demo: "Demo: log in as Aiman",
    guest: "You are browsing as a guest",
    phone: "Phone",
    listings: "My listings",
    none: "Nothing posted yet. Tap Post and try the AI draft.",
    saved: "Saved",
    savedNone: "Save a listing with the heart on its page.",
    dash: "Business dashboard",
    boosts: "Boosts",
    help: "Help centre",
    mini: "Mini apps",
    postAd: "Post a listing",
    clear: "Clear test data",
    web: "Open the website layout",
    app: "Open the app layout",
    auto: "Use automatic layout",
    layoutNow: "Layout",
    sample: "Sample",
    yours: "Yours",
    hello: "Hi",
    biz: "Business signup",
  },
  zh: {
    me: "我的",
    community: "社区",
    recommended: "推荐",
    post: "发布",
    messages: "消息",
    login: "登录",
    logout: "退出",
    demo: "测试：一键登录（Aiman）",
    guest: "当前以访客浏览",
    phone: "电话",
    listings: "我的信息",
    none: "还没有发布。点发布，试试 AI 草稿。",
    saved: "收藏",
    savedNone: "在信息页点爱心即可收藏。",
    dash: "商家后台",
    boosts: "推广",
    help: "帮助中心",
    mini: "小程序",
    postAd: "发布信息",
    clear: "清除测试数据",
    web: "打开网站版式",
    app: "打开 App 版式",
    auto: "按屏幕自动选择",
    layoutNow: "版式",
    sample: "示例",
    yours: "我的",
    hello: "你好",
    biz: "商家入驻",
  },
};

function bar(lang, active) {
  const t = T[lang] || T.en;
  const item = (label, on) =>
    `<div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:2px;padding-top:7px"><span style="font-size:10.5px;color:${on ? "#E02E24" : "#555"};font-weight:${on ? 700 : 500}">${label}</span></div>`;
  return `<div class="tabbar" style="position:absolute;left:0;right:0;bottom:0;height:84px;background:#fff;border-top:.5px solid #EEE;display:flex;padding-bottom:18px;z-index:5">
    ${item(t.recommended, active === 0)}
    ${item(t.community, active === 1)}
    <div style="flex:1;display:flex;flex-direction:column;align-items:center;position:relative"><div style="position:absolute;top:-30px;width:62px;height:62px;border-radius:31px;background:radial-gradient(circle at 40% 30%,#EE4A3E,#E02E24 55%,#C1271E);display:flex;align-items:center;justify-content:center;color:#fff;font-weight:800;box-shadow:0 4px 12px rgba(224,46,36,.38);border:3px solid #fff;font-size:16px">${t.post}</div><div style="height:50px"></div></div>
    ${item(t.messages, active === 3)}
    ${item(t.me, active === 4)}
  </div>
  <div class="homeind" style="position:absolute;bottom:8px;left:50%;transform:translateX(-50%);width:134px;height:5px;border-radius:3px;background:#111;z-index:6"></div>`;
}

const CSS = `*{box-sizing:border-box;margin:0;padding:0}
html,body{width:390px;background:#fff;font-family:"Noto Sans","Noto Sans CJK SC",sans-serif;color:#111}
.phone{position:relative;width:390px;min-height:844px;background:#F6F6F6}
.sb{height:47px;display:flex;align-items:flex-end;justify-content:space-between;padding:0 22px 8px;font-size:15px;font-weight:600;background:#fff}
.row{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:14px 16px;background:#fff;border-bottom:.5px solid #F0F0F0;font-size:15px;font-weight:650}
.card{background:#fff;border-radius:12px;margin:12px;overflow:hidden}
h1{font-size:22px;font-weight:800}
.sub{color:#777;font-size:13px;line-height:1.45}
.pill{display:inline-flex;align-items:center;height:22px;padding:0 8px;border-radius:11px;background:#EAF8F1;color:#1FA36B;font-size:11px;font-weight:700}
`;

function shell(lang, title, active, body) {
  const other = lang === "zh" ? "EN" : "中文";
  const cur = lang === "zh" ? "中文" : "EN";
  return `<!doctype html><html lang="${lang === "zh" ? "zh" : "en"}"><head><meta charset="utf-8"><style>${CSS}</style></head><body>
<div class="phone">
<div class="sb"><span>9:41</span><span style="font-size:12px;color:#888">LTE</span></div>
<div style="background:#fff;display:flex;align-items:center;justify-content:space-between;padding:8px 16px 12px">
  <h1>${title}</h1>
  <div style="display:flex;align-items:center;height:28px;padding:1px;border-radius:14px;background:#fff;border:1px solid rgba(0,0,0,.10)">
    <span style="padding:0 8px;height:24px;border-radius:12px;display:flex;align-items:center;font-size:12px;${lang === "en" ? "background:#E02E24;color:#fff;font-weight:700" : "color:#555;font-weight:600"}">EN</span>
    <span style="padding:0 8px;height:24px;border-radius:12px;display:flex;align-items:center;font-size:12px;font-family:'Noto Sans CJK SC',sans-serif;${lang === "zh" ? "background:#E02E24;color:#fff;font-weight:700" : "color:#555;font-weight:600"}">中文</span>
  </div>
</div>
${body}
${bar(lang, active)}
</div></body></html>`;
}

export function extraPage(kind, lang, state) {
  const t = T[lang] || T.en;
  if (kind === "community") return community(lang, t, state);
  return me(lang, t, state);
}

function me(lang, t, state) {
  const user = state?.user;
  const listings = state?.listings || [];
  const saved = state?.saved || [];
  const layout = state?.layout || "auto";
  const layoutLabel = layout === "web" ? "Website" : layout === "app" ? "App" : lang === "zh" ? "自动" : "Auto";
  const listHtml = listings.length
    ? listings.map((l) => `<div class="row" data-m58-id="${escapeHtml(l.id)}"><div data-m58-photo="coolserve" style="width:64px;height:56px;border-radius:8px;overflow:hidden;flex:none;background:#EFEAE3"></div><div style="min-width:0;flex:1"><div style="font-weight:800">${escapeHtml(lang === "zh" ? l.titleZh : l.titleEn)}</div><div style="color:#C1271E;font-weight:800;margin-top:3px">${escapeHtml(lang === "zh" ? l.priceZh : l.priceEn)}</div></div><span class="pill">${t.yours}</span></div>`).join("")
    : `<div style="padding:14px 16px" class="sub">${t.none}</div>`;
  const savedHtml = saved.length
    ? saved.map((id) => `<div class="row" data-m58-id="${escapeHtml(id)}"><div data-m58-photo="${escapeHtml(String(id).indexOf("mine-")===0 ? "coolserve" : id)}" style="width:64px;height:56px;border-radius:8px;overflow:hidden;flex:none;background:#EFEAE3"></div><div style="min-width:0;flex:1"><div style="font-weight:800">${escapeHtml(savedTitle(id, lang, state))}</div><div class="sub">${lang === "zh" ? "收藏" : "Saved"}</div></div><span style="color:#C4C4C4">›</span></div>`).join("")
    : `<div style="padding:14px 16px" class="sub">${t.savedNone}</div>`;
  const body = `
<div style="background:linear-gradient(180deg,#FDF3C4,#fff);padding:8px 16px 16px">
  <div style="display:flex;gap:12px;align-items:center">
    <div style="width:56px;height:56px;border-radius:28px;background:#E02E24;color:#fff;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:20px">${user ? user.name.slice(0, 1) : "?"}</div>
    <div>
      <div style="font-size:18px;font-weight:800">${user ? `${t.hello}, ${user.name}` : t.guest}</div>
      <div class="sub" style="margin-top:3px">${user ? (String(user.phone || "").replace(/\D/g, "") === "123456789" ? "012-345 6789" : user.phone) : ""}</div>
      ${user ? `<div style="margin-top:6px"><span class="pill">${lang === "zh" ? "手机已认证" : "Phone verified"}</span></div>` : ""}
    </div>
  </div>
  ${user ? "" : `<div data-m58="demo-login" style="margin-top:14px;height:46px;border-radius:23px;background:#E02E24;color:#fff;font-weight:800;display:flex;align-items:center;justify-content:center">${t.demo}</div>
  <div class="row" style="margin-top:8px;border-radius:12px;justify-content:center;color:#C1271E;font-weight:800">${t.login}</div>`}
</div>
<div class="card"><div style="padding:12px 16px 4px;font-weight:800">${t.listings}</div>${listHtml}</div>
<div class="card"><div style="padding:12px 16px 4px;font-weight:800">${t.saved}</div>${savedHtml}</div>
<div class="card">
  <div class="row">${t.postAd}</div>
  <div class="row">${t.messages}</div>
  <div class="row">${t.mini}</div>
  <div class="row">${t.biz}</div>
  <div class="row">${t.dash}</div>
  <div class="row">${t.boosts}</div>
  <div class="row">${t.help}</div>
  <div class="row"><span>${t.layoutNow}: ${layoutLabel}</span></div>
  <div class="row">${layout === "web" ? t.app : t.web}</div>
  <div class="row">${t.auto}</div>
  ${user ? `<div class="row">${t.logout}</div>` : ""}
  <div class="row">${t.clear}</div>
</div>
<div style="height:110px"></div>`;
  return shell(lang, t.me, 4, body);
}

function savedTitle(id, lang, state) {
  const mine = (state?.listings || []).find((l) => l.id === id);
  if (mine) return lang === "zh" ? mine.titleZh : mine.titleEn;
  const known = {
    "coolserve": lang === "zh" ? "空调清洗、化学清洗" : "Aircond service & chemical wash",
    "surian-798": "Surian 798 · Kelana Jaya",
    "myvi-2019": "Perodua Myvi 2019",
    "deep-clean": lang === "zh" ? "家居深度清洁" : "Home deep cleaning",
  };
  if (known[id]) return known[id];
  // Other saved sample listings use their catalog title instead of the internal id.
  const row = CATALOG.find((item) => item.id === id);
  if (row) return (lang === "zh" ? row.titleZh : row.titleEn) || id;
  return id;
}

function escapeHtml(s) {
  return String(s || "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function community(lang, t, state) {
  const samples = lang === "zh"
    ? [
        ["Nurul L.", "SS2 哪家空调清洗比较稳？想约周末。", "示例 · 本地生活"],
        ["Wei K.", "Kelana Jaya 近 LRT 有没有单间？预算 RM 1,000 左右。", "示例 · 租房"],
        ["Aiman", "Petaling Jaya 搬家，有没有周末能来的货车？", "示例 · 服务"],
      ]
    : [
        ["Nurul L.", "Any reliable aircond chemical wash around SS2 this weekend?", "Sample · local life"],
        ["Wei K.", "Looking for a room near Kelana Jaya LRT, about RM 1,000.", "Sample · rent"],
        ["Aiman", "Need a lorry and two movers in Petaling Jaya, weekend if possible.", "Sample · services"],
      ];
  const cards = samples.map(([name, text, tag]) => `<div class="card" data-m58="community-post" style="padding:14px 16px"><div style="display:flex;justify-content:space-between;gap:8px"><b>${escapeHtml(name)}</b><span class="sub">${escapeHtml(tag)}</span></div><div style="margin-top:8px;line-height:1.5">${escapeHtml(text)}</div></div>`).join("");
  const note = lang === "zh"
    ? "附近邻里的帖子。"
    : "Neighbourhood posts from people nearby.";
  return shell(lang, t.community, 1, `<div style="padding:4px 16px 0" class="sub">${note}</div>${cards}<div style="height:120px"></div>`);
}
