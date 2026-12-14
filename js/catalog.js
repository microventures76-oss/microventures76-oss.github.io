/** Sample listings used by search and by category-specific detail pages. */

const EXTRA = {
  coolserve: { ssm: true, rating: 4.8 },
  "aircond-repair": { ssm: true, rating: 4.7 },
  "deep-clean": { ssm: true, rating: 4.6 },
  movers: { ssm: true, rating: 4.8 },
  "surian-798": { rating: 4.8 },
  "setia-798": { rating: 4.4 },
  "studio-lrt": { rating: 4.9 },
  "pj-condo": { rating: 4.3 },
  "myvi-2019": { rating: 4.2, zhSpeak: false },
  "retail-ss2": { rating: 4.1 },
  "part-time": { rating: 4, zhSpeak: false },
  laptop: { rating: 4, zhSpeak: false },
};

function item(partial) {
  const extra = EXTRA[partial.id] || {};
  const hay = [partial.titleEn, partial.titleZh, partial.metaEn, partial.metaZh, partial.area, ...(partial.keys || [])]
    .join(" ")
    .toLowerCase();
  return { aircond: false, verified: true, mini: false, km: 3, ssm: false, rating: 4.5, zhSpeak: true, ...partial, ...extra, hay };
}

export const CATALOG = [
  item({
    id: "coolserve",
    cat: "services",
    aircond: true,
    mini: true,
    km: 1.2,
    titleEn: "Aircond service & chemical wash – same-day slots, PJ & Subang",
    titleZh: "空调清洗、化学清洗 – 可当天上门，PJ & Subang",
    priceEn: "From RM 80",
    priceZh: "RM 80 起",
    priceNum: 80,
    metaEn: "Aircond service · Petaling Jaya · 1.2 km",
    metaZh: "空调服务 · Petaling Jaya · 1.2 km",
    area: "Petaling Jaya, Subang Jaya",
    keys: ["aircond", "air con", "chemical", "空调", "冷气", "化学"],
  }),
  item({
    id: "aircond-repair",
    cat: "services",
    aircond: true,
    km: 3.4,
    titleEn: "Aircond repair, gas refill & installation",
    titleZh: "空调维修、加氟和安装",
    priceEn: "From RM 60",
    priceZh: "RM 60 起",
    priceNum: 60,
    metaEn: "Aircond service · Subang Jaya · 3.4 km",
    metaZh: "空调服务 · Subang Jaya · 3.4 km",
    area: "Subang Jaya",
    keys: ["aircond", "gas", "repair", "空调", "加氟", "维修"],
    whoEn: "Aiman Aircond",
    whoZh: "Aiman 空调",
  }),
  item({
    id: "deep-clean",
    cat: "services",
    km: 2.6,
    titleEn: "Home deep cleaning, 3 hours, supplies included",
    titleZh: "家居深度清洁，3 小时，含用品",
    priceEn: "From RM 120",
    priceZh: "RM 120 起",
    priceNum: 120,
    metaEn: "Cleaning · Petaling Jaya",
    metaZh: "清洁 · Petaling Jaya",
    area: "Petaling Jaya",
    // Round 24: description was empty because this row had no desc and the CoolServe paragraph was hidden. Facts from title/package lines.
    descEn: "3-hour deep clean. Supplies included.",
    descZh: "3 小时深度清洁。含清洁用品。",
    keys: ["clean", "cleaning", "maid", "清洁", "家政", "打扫"],
    whoEn: "SparkleHome",
    whoZh: "SparkleHome",
    sectionEn: "Cleaning options",
    sectionZh: "清洁选项",
    lines: [
      { en: "3-hour deep clean", zh: "3 小时深度清洁", noteEn: "Supplies included", noteZh: "含清洁用品", priceEn: "RM 120", priceZh: "RM 120" },
      { en: "Weekly home clean", zh: "每周家居清洁", noteEn: "Same team each visit", noteZh: "固定同一组", priceEn: "From RM 90", priceZh: "RM 90 起" },
    ],
    stats: [
      { en: "4.7", zh: "4.7", labelEn: "Rating", labelZh: "评分" },
      { en: "3 hrs", zh: "3 小时", labelEn: "Visit", labelZh: "时长" },
      { en: "PJ", zh: "PJ", labelEn: "Area", labelZh: "区域" },
      { en: "2.6 km", zh: "2.6 km", labelEn: "Distance", labelZh: "距离" },
    ],
  }),
  item({
    id: "movers",
    cat: "services",
    km: 4,
    titleEn: "House & office moving, lorry + 2 movers",
    titleZh: "住家和办公室搬家，货车 + 2 人",
    priceEn: "From RM 250",
    priceZh: "RM 250 起",
    priceNum: 250,
    metaEn: "Moving · Klang Valley",
    metaZh: "搬家 · 巴生谷",
    area: "Klang Valley",
    // Round 24: same as deep-clean — Description from facts already on this listing.
    descEn: "Lorry and two movers around the Klang Valley.",
    descZh: "巴生谷搬家，货车加两名工人。",
    keys: ["mov", "lorry", "搬家", "搬运"],
    whoEn: "PJ Movers",
    whoZh: "PJ 搬家",
    sectionEn: "Moving options",
    sectionZh: "搬家选项",
    lines: [
      { en: "Lorry + 2 movers", zh: "货车 + 2 人", noteEn: "Within Petaling Jaya", noteZh: "Petaling Jaya 区内", priceEn: "From RM 250", priceZh: "RM 250 起" },
      { en: "Extra floor, no lift", zh: "无电梯加楼层", noteEn: "Ask when you chat", noteZh: "聊天时询问", priceEn: "RM 40", priceZh: "RM 40" },
    ],
    stats: [
      { en: "4.6", zh: "4.6", labelEn: "Rating", labelZh: "评分" },
      { en: "Lorry", zh: "货车", labelEn: "Vehicle", labelZh: "车辆" },
      { en: "2", zh: "2", labelEn: "Movers", labelZh: "工人" },
      { en: "4 km", zh: "4 km", labelEn: "Distance", labelZh: "距离" },
    ],
  }),
  item({
    id: "surian-798",
    cat: "rent",
    km: 1.8,
    titleEn: "Surian 798 · Kelana Jaya serviced apartment",
    titleZh: "Surian 798 · Kelana Jaya 服务式公寓",
    priceEn: "RM 1,800/mo",
    priceZh: "RM 1,800/月",
    priceNum: 1800,
    metaEn: "1 bed 1 bath · 40㎡ · Kelana Jaya",
    metaZh: "1 房 1 卫 · 40㎡ · Kelana Jaya",
    area: "Kelana Jaya",
    descEn: "Furnished serviced apartment near LRT. No agent fee. Move-in ready.",
    descZh: "近 LRT 的带家具服务式公寓。无中介费，可随时入住。",
    keys: ["surian", "room", "rent", "apartment", "kelana", "租", "公寓", "房间"],
    whoEn: "Owner · sample",
    whoZh: "业主 · 示例",
    sectionEn: "The apartment",
    sectionZh: "房源信息",
    lines: [
      { en: "1 bed, 1 bath", zh: "1 房 1 卫", noteEn: "40㎡ · serviced", noteZh: "40㎡ · 服务式", priceEn: "RM 1,800/mo", priceZh: "RM 1,800/月" },
      { en: "Furnished", zh: "有家具", noteEn: "Near LRT · move-in ready", noteZh: "近 LRT · 可入住", priceEn: "", priceZh: "" },
    ],
    stats: [
      { en: "1 bed", zh: "1 房", labelEn: "Rooms", labelZh: "房间" },
      { en: "1 bath", zh: "1 卫", labelEn: "Bath", labelZh: "卫生间" },
      { en: "40㎡", zh: "40㎡", labelEn: "Size", labelZh: "面积" },
      { en: "LRT", zh: "LRT", labelEn: "Near", labelZh: "附近" },
    ],
  }),
  item({
    id: "setia-798",
    cat: "rent",
    km: 2.1,
    titleEn: "Setia 798 · Ara Damansara serviced suite",
    titleZh: "Setia 798 · Ara Damansara 服务式公寓",
    priceEn: "RM 1,650/mo",
    priceZh: "RM 1,650/月",
    priceNum: 1650,
    metaEn: "1 bed 1 bath · 40㎡ · Ara Damansara",
    metaZh: "1 房 1 卫 · 40㎡ · Ara Damansara",
    area: "Ara Damansara",
    descEn: "Furnished suite near LRT Ara Damansara. No agent fee.",
    descZh: "近 LRT Ara Damansara 的带家具公寓。无中介费。",
    keys: ["setia", "rent", "suite", "damansara", "租", "公寓"],
    whoEn: "Owner · sample",
    whoZh: "业主 · 示例",
    sectionEn: "The suite",
    sectionZh: "房源信息",
    lines: [
      { en: "1 bed, 1 bath", zh: "1 房 1 卫", noteEn: "40㎡ · furnished", noteZh: "40㎡ · 有家具", priceEn: "RM 1,650/mo", priceZh: "RM 1,650/月" },
    ],
    stats: [
      { en: "1 bed", zh: "1 房", labelEn: "Rooms", labelZh: "房间" },
      { en: "40㎡", zh: "40㎡", labelEn: "Size", labelZh: "面积" },
      { en: "LRT", zh: "LRT", labelEn: "Near", labelZh: "附近" },
      { en: "2.1 km", zh: "2.1 km", labelEn: "Distance", labelZh: "距离" },
    ],
  }),
  item({
    id: "studio-lrt",
    cat: "rent",
    km: 1.5,
    titleEn: "Studio room, fully furnished, near LRT Kelana Jaya",
    titleZh: "单间，全套家具，近 LRT Kelana Jaya",
    priceEn: "RM 950/mo",
    priceZh: "RM 950/月",
    priceNum: 950,
    metaEn: "1 room · 300 sq ft · Kelana Jaya",
    metaZh: "单间 · 300 平方尺 · Kelana Jaya",
    area: "Kelana Jaya",
    descEn: "Furnished studio near LRT. No agent fee.",
    descZh: "近 LRT 的带家具单间。无中介费。",
    keys: ["studio", "room", "rent", "单间", "租"],
    whoEn: "Owner · sample",
    whoZh: "业主 · 示例",
    sectionEn: "The room",
    sectionZh: "房间信息",
    lines: [
      { en: "Studio", zh: "单间", noteEn: "Furnished · near LRT", noteZh: "有家具 · 近 LRT", priceEn: "RM 950/mo", priceZh: "RM 950/月" },
    ],
    stats: [
      { en: "Studio", zh: "单间", labelEn: "Type", labelZh: "类型" },
      { en: "300", zh: "300", labelEn: "Sq ft", labelZh: "平方尺" },
      { en: "LRT", zh: "LRT", labelEn: "Near", labelZh: "附近" },
      { en: "1.5 km", zh: "1.5 km", labelEn: "Distance", labelZh: "距离" },
    ],
  }),
  item({
    id: "pj-condo",
    cat: "property",
    km: 2.4,
    titleEn: "PJ condo, freehold, 3 rooms, near MRT, renovated",
    titleZh: "PJ 公寓，永久地契，3 房，近 MRT，已装修",
    priceEn: "RM 620,000",
    priceZh: "RM 620,000",
    priceNum: 620000,
    metaEn: "3 bed 2 bath · 1,100 sq ft · SS2",
    metaZh: "3 房 2 卫 · 1,100 平方尺 · SS2",
    area: "SS2",
    descEn: "Freehold condo near MRT. Renovated. Sample listing.",
    descZh: "近 MRT 的永久地契公寓。已装修。示例信息。",
    keys: ["condo", "property", "freehold", "mrt", "买房", "二手房", "公寓"],
    whoEn: "Owner · sample",
    whoZh: "业主 · 示例",
    sectionEn: "The home",
    sectionZh: "房源信息",
    lines: [
      { en: "3 bed, 2 bath", zh: "3 房 2 卫", noteEn: "1,100 sq ft · freehold", noteZh: "1,100 平方尺 · 永久地契", priceEn: "RM 620,000", priceZh: "RM 620,000" },
      { en: "Near MRT", zh: "近 MRT", noteEn: "Renovated", noteZh: "已装修", priceEn: "", priceZh: "" },
    ],
    stats: [
      { en: "3 bed", zh: "3 房", labelEn: "Rooms", labelZh: "房间" },
      { en: "2 bath", zh: "2 卫", labelEn: "Bath", labelZh: "卫生间" },
      { en: "1,100", zh: "1,100", labelEn: "Sq ft", labelZh: "平方尺" },
      { en: "Freehold", zh: "永久", labelEn: "Title", labelZh: "地契" },
    ],
  }),
  item({
    id: "myvi-2019",
    cat: "cars",
    km: 3,
    titleEn: "Perodua Myvi 2019 1.5 AV, low mileage, direct owner",
    titleZh: "Perodua Myvi 2019 1.5 AV，低里程，车主直售",
    priceEn: "RM 42,800",
    priceZh: "RM 42,800",
    priceNum: 42800,
    metaEn: "2019 · 1.5L · 45,000 km · PJ",
    metaZh: "2019 · 1.5L · 45,000 km · PJ",
    area: "Petaling Jaya",
    descEn: "Direct owner. 2019 Myvi 1.5 AV. Viewing in Petaling Jaya.",
    descZh: "车主直售。2019 Myvi 1.5 AV。可在 Petaling Jaya 看车。",
    keys: ["myvi", "perodua", "car", "车", "汽车", "二手车"],
    whoEn: "Direct owner · sample",
    whoZh: "车主直售 · 示例",
    sectionEn: "The car",
    sectionZh: "车辆信息",
    lines: [
      { en: "2019 1.5 AV", zh: "2019 1.5 AV", noteEn: "45,000 km · direct owner", noteZh: "45,000 km · 车主直售", priceEn: "RM 42,800", priceZh: "RM 42,800" },
    ],
    stats: [
      { en: "2019", zh: "2019", labelEn: "Year", labelZh: "年份" },
      { en: "1.5L", zh: "1.5L", labelEn: "Engine", labelZh: "排量" },
      { en: "45k km", zh: "4.5万 km", labelEn: "Mileage", labelZh: "里程" },
      { en: "Owner", zh: "车主", labelEn: "Seller", labelZh: "卖家" },
    ],
  }),
  item({
    id: "retail-ss2",
    cat: "jobs",
    km: 1,
    verified: false,
    titleEn: "Retail assistant, full-time, SS2 mall",
    titleZh: "商场店员，全职，SS2",
    priceEn: "RM 2,200/mo",
    priceZh: "RM 2,200/月",
    priceNum: 2200,
    metaEn: "Full-time · RM 1,800–2,200 · SS2",
    metaZh: "全职 · RM 1,800–2,200 · SS2",
    area: "SS2",
    descEn: "Full-time retail assistant in an SS2 mall. EPF and SOCSO.",
    descZh: "SS2 商场全职店员。含 EPF 和 SOCSO。",
    keys: ["retail", "job", "jobs", "hiring", "full-time", "工作", "招聘", "店员"],
    whoEn: "SS2 mall · sample",
    whoZh: "SS2 商场 · 示例",
    sectionEn: "The job",
    sectionZh: "职位信息",
    lines: [
      { en: "Full-time", zh: "全职", noteEn: "EPF + SOCSO", noteZh: "含 EPF 和 SOCSO", priceEn: "RM 2,200/mo", priceZh: "RM 2,200/月" },
    ],
    stats: [
      { en: "Full-time", zh: "全职", labelEn: "Type", labelZh: "类型" },
      { en: "SS2", zh: "SS2", labelEn: "Mall", labelZh: "商场" },
      { en: "EPF", zh: "EPF", labelEn: "Benefits", labelZh: "福利" },
      { en: "1 km", zh: "1 km", labelEn: "Distance", labelZh: "距离" },
    ],
  }),
  item({
    id: "part-time",
    cat: "jobs",
    km: 2,
    verified: false,
    titleEn: "Part-time retail assistant – SS2, Petaling Jaya",
    titleZh: "兼职店员 – SS2, Petaling Jaya",
    priceEn: "RM 12/hour",
    priceZh: "RM 12/小时",
    priceNum: 12,
    metaEn: "Part-time · evenings and weekends",
    metaZh: "兼职 · 晚上和周末",
    area: "SS2, Petaling Jaya",
    descEn: "Part-time retail shifts on evenings and weekends.",
    descZh: "晚上和周末的兼职店员班次。",
    keys: ["part-time", "part time", "job", "jobs", "hiring", "retail", "兼职", "工作", "招聘", "店员"],
    whoEn: "SS2 shop · sample",
    whoZh: "SS2 商铺 · 示例",
    sectionEn: "The job",
    sectionZh: "职位信息",
    lines: [
      { en: "Part-time", zh: "兼职", noteEn: "Evenings and weekends", noteZh: "晚上和周末", priceEn: "RM 12/hour", priceZh: "RM 12/小时" },
    ],
    stats: [
      { en: "Part-time", zh: "兼职", labelEn: "Type", labelZh: "类型" },
      { en: "RM 12", zh: "RM 12", labelEn: "Per hour", labelZh: "每小时" },
      { en: "SS2", zh: "SS2", labelEn: "Area", labelZh: "区域" },
      { en: "2 km", zh: "2 km", labelEn: "Distance", labelZh: "距离" },
    ],
  }),
  item({
    id: "laptop",
    cat: "secondhand",
    km: 5,
    verified: false,
    titleEn: "Laptop, 14-inch, 16GB RAM, with box",
    titleZh: "笔记本，14 寸，16GB，含包装",
    priceEn: "RM 1,450",
    priceZh: "RM 1,450",
    priceNum: 1450,
    metaEn: "Second-hand · Subang Jaya",
    metaZh: "二手 · Subang Jaya",
    area: "Subang Jaya",
    descEn: "14-inch laptop, 16GB RAM, with the box. Like new. Sample listing.",
    descZh: "14 寸笔记本，16GB 内存，含包装。几乎全新。示例信息。",
    keys: ["laptop", "second", "二手", "笔记本"],
    whoEn: "Private seller · sample",
    whoZh: "个人卖家 · 示例",
    sectionEn: "The item",
    sectionZh: "物品信息",
    lines: [
      { en: "14-inch, 16GB", zh: "14 寸，16GB", noteEn: "With box · like new", noteZh: "含包装 · 几乎全新", priceEn: "RM 1,450", priceZh: "RM 1,450" },
    ],
    stats: [
      { en: "14\"", zh: "14寸", labelEn: "Screen", labelZh: "屏幕" },
      { en: "16GB", zh: "16GB", labelEn: "RAM", labelZh: "内存" },
      { en: "Box", zh: "有盒", labelEn: "Included", labelZh: "配件" },
      { en: "5 km", zh: "5 km", labelEn: "Distance", labelZh: "距离" },
    ],
  }),
];

const BY_ID = new Map(CATALOG.map((row) => [row.id, row]));

export function listingById(id) {
  return BY_ID.get(id) || null;
}

export function titleOf(id, lang, state) {
  const mine = (state?.listings || []).find((l) => l.id === id);
  if (mine) return lang === "zh" ? mine.titleZh : mine.titleEn;
  const row = BY_ID.get(id);
  if (!row) return id;
  return lang === "zh" ? row.titleZh : row.titleEn;
}

function normQ(q) {
  return (q || "").replace(/\s+/g, " ").trim().toLowerCase();
}

export function matchesQuery(row, q) {
  const s = normQ(q);
  if (!s) return true;
  if (row.hay && row.hay.includes(s)) return true;
  return (row.keys || []).some((k) => {
    const key = k.toLowerCase();
    if (s.includes(key)) return true;
    return s.length >= 3 && key.includes(s);
  });
}

const TAB_CAT = {
  services: "services",
  "服务": "services",
  rent: "rent",
  "租房": "rent",
  "公寓": "rent",
  jobs: "jobs",
  "招聘": "jobs",
  "找工作": "jobs",
  "second-hand": "secondhand",
  secondhand: "secondhand",
  "二手": "secondhand",
  "mini apps": "mini",
  "小程序": "mini",
  property: "property",
  cars: "cars",
};

export function tabCategory(tab) {
  if (!tab || tab === "all" || tab === "全部") return "";
  return TAB_CAT[tab] || "";
}

export function searchPool(state) {
  const mine = (state?.listings || []).map((l) => item({
    id: l.id,
    cat: l.cat || "services",
    aircond: false,
    titleEn: l.titleEn,
    titleZh: l.titleZh,
    priceEn: l.priceEn,
    priceZh: l.priceZh,
    priceNum: Number(String(l.priceEn).replace(/[^\d]/g, "")) || 0,
    metaEn: l.area || "Petaling Jaya",
    metaZh: l.area || "Petaling Jaya",
    area: l.area || "Petaling Jaya",
    keys: [l.titleEn, l.titleZh, l.cat].filter(Boolean),
    descEn: l.descEn,
    descZh: l.descZh,
    whoEn: state.user?.name || "You",
    whoZh: state.user?.name || "你",
    owner: true,
    sectionEn: "Your listing",
    sectionZh: "你的信息",
    lines: [{ en: l.descEn || l.titleEn, zh: l.descZh || l.titleZh, noteEn: l.area || "", noteZh: l.area || "", priceEn: l.priceEn, priceZh: l.priceZh }],
    stats: [
      { en: "Yours", zh: "我的", labelEn: "Posted here", labelZh: "本机发布" },
      { en: "PJ", zh: "PJ", labelEn: "Area", labelZh: "区域" },
    ],
  }));
  return [...mine, ...CATALOG];
}

export function filterListings(rows, { q = "", tab = "", filters = [], sort = "", area = "", priceMin = null, priceMax = null } = {}) {
  const cat = tabCategory(tab);
  let out = rows.filter((row) => matchesQuery(row, q));
  // Round 14: "part-time jobs" contains the key "jobs", so the full-time retail job matched. Keep part-time listings only.
  if (/part[-\s]?time|兼职/i.test(q || "")) {
    out = out.filter((row) => row.id !== "retail-ss2" && !/full-time|全职/i.test((row.titleEn || "") + " " + (row.titleZh || "") + " " + (row.metaEn || "")));
  }
  if (cat === "mini") out = out.filter((row) => row.mini);
  else if (cat) out = out.filter((row) => row.cat === cat);
  if (area) {
    const needle = area.toLowerCase();
    out = out.filter((row) => (row.area || "").toLowerCase().includes(needle) || row.hay.includes(needle));
  }
  if (filters.includes("verified")) out = out.filter((row) => row.verified);
  if (filters.includes("ssm")) out = out.filter((row) => row.ssm);
  if (filters.includes("top")) out = out.filter((row) => row.rating >= 4.7);
  if (filters.includes("mini")) out = out.filter((row) => row.mini);
  if (filters.includes("same")) out = out.filter((row) => row.aircond || /same|当天/.test(row.hay));
  if (filters.includes("zh")) out = out.filter((row) => row.zhSpeak);
  // Price range from the desktop RM Min / RM Max boxes, compared with each listing's own sample price.
  if (priceMin != null) out = out.filter((row) => Number(row.priceNum) >= priceMin);
  if (priceMax != null) out = out.filter((row) => Number(row.priceNum) <= priceMax);
  if (sort === "price") out = [...out].sort((a, b) => a.priceNum - b.priceNum);
  else if (sort === "near") out = [...out].sort((a, b) => a.km - b.km);
  return out;
}

function esc(s) {
  return String(s || "").replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));
}

function trailFor(row, lang) {
  const zh = lang === "zh";
  const map = {
    rent: zh ? ["首页", "租房", "Petaling Jaya", "详情"] : ["Home", "Rent", "Petaling Jaya", "Listing"],
    property: zh ? ["首页", "二手房", "Petaling Jaya", "详情"] : ["Home", "Property", "Petaling Jaya", "Listing"],
    cars: zh ? ["首页", "二手车", "Petaling Jaya", "详情"] : ["Home", "Cars", "Petaling Jaya", "Listing"],
    jobs: zh ? ["首页", "找工作", "Petaling Jaya", "详情"] : ["Home", "Jobs", "Petaling Jaya", "Listing"],
    secondhand: zh ? ["首页", "二手", "Petaling Jaya", "详情"] : ["Home", "Second-hand", "Petaling Jaya", "Listing"],
    services: zh ? ["首页", "本地服务", "空调维修", "详情"] : ["Home", "Local Services", "Aircond service in Petaling Jaya", "Listing"],
  };
  return map[row.cat] || map.services;
}

function fixDetailFrame(doc, row, lang) {
  if (!row || row.id === "coolserve") return;
  const zh = lang === "zh";
  // Rewrite service breadcrumb on non-service sample details.
  if (row.cat && row.cat !== "services") {
    const trail = trailFor(row, lang);
    const crumb = [...doc.querySelectorAll("div")].find((el) => {
      const raw = (el.textContent || "").replace(/\s+/g, " ").trim();
      // SVG chevrons leave no spaces: "HomeLocal ServicesAircond…Listing"
      const t = raw.replace(/^(Home)(?=[A-Za-z\u4e00-\u9fff])/,"$1 ").replace(/^(首页)(?=\S)/,"$1 ");
      return (/^Home[\s\S]{0,100}Listing$/.test(raw) || /^首页[\s\S]{0,80}详情$/.test(raw)) && /Local Services|本地服务|Aircond|空调/.test(raw) && raw.length < 160 && el.children.length >= 3 && el.children.length <= 12;
    });
    if (crumb) {
      const parts = [...crumb.querySelectorAll("span,a")].filter((n) => {
        const t = (n.textContent || "").trim();
        return t.length > 0 && n.children.length === 0 && !n.closest("svg");
      });
      if (parts.length >= 4) {
        parts[0].textContent = trail[0];
        parts[1].textContent = trail[1];
        parts[2].textContent = trail[2];
        parts[3].textContent = trail[3];
      } else if (parts.length >= 3) {
        parts[0].textContent = trail[0];
        parts[1].textContent = trail[1];
        parts[2].textContent = trail[2];
        if (parts[3]) parts[3].textContent = trail[3];
      }
    }
    // Hide provider mini-app promo (service-frame leftover).
    for (const el of doc.querySelectorAll("div,span")) {
      const t = (el.textContent || "").replace(/\s+/g, " ").trim();
      if (/^(Provider mini app|商家小程序|See all services, book online|查看全部服务)/i.test(t) && t.length < 80) {
        let box = el;
        for (let i = 0; i < 6 && box; i++) {
          const st = box.getAttribute("style") || "";
          if (/border-radius:10px|border:1px solid #F6C9C5|background:#FFF5F4/.test(st) || /Open|打开/.test(box.textContent || "") && /mini app|小程序/i.test(box.textContent || "")) {
            box.style.display = "none";
            break;
          }
          box = box.parentElement;
        }
      }
    }
    // Hide plain Shop button on non-service cards (desktop listing uses "Shop", not "Shop ›").
    for (const el of doc.querySelectorAll("span,a,button")) {
      const t = (el.textContent || "").trim();
      if (/^(Shop|店铺|Shop ›|店铺 ›)$/.test(t)) el.style.display = "none";
    }
    // Hide "Open in app" QR block is fine to keep for share; leave it.
  }
}

export function shapeDetail(doc, row, lang) {
  if (!row || row.id === "coolserve") return;
  // Round 15: on phone width the cleaning and moving title block is display:none. Show the existing title only.
  if (row.id === "deep-clean" || row.id === "movers") {
    const h1 = doc.querySelector("h1");
    const block = h1 && h1.parentElement;
    if (h1 && block && block.style.display === "none") {
      block.style.display = "";
      h1.style.display = "";
    }
  }
  const zh = lang === "zh";
  const heading = [...doc.querySelectorAll("div,h2")].find((el) => /^(Service packages|服务套餐)$/.test(el.textContent.trim()));
  if (heading && row.lines) {
    heading.textContent = zh ? row.sectionZh || "详情" : row.sectionEn || "Details";
    const card = heading.parentElement;
    [...card.children].forEach((ch) => {
      if (ch !== heading) ch.remove();
    });
    for (const line of row.lines) {
      const node = doc.createElement("div");
      node.style.cssText = "display:flex;align-items:flex-start;justify-content:space-between;gap:12px;padding:11px 0;border-bottom:1px solid #F2F2F2";
      node.innerHTML = `<div style="flex:1;min-width:0;padding-right:10px"><div style="font-size:14.5px;font-weight:700;line-height:1.4">${esc(zh ? line.zh : line.en)}</div><div style="font-size:12px;color:#888;margin-top:3px">${esc(zh ? line.noteZh : line.noteEn)}</div></div>${line.priceEn ? `<div style="flex:none;color:#C1271E;font-weight:800;white-space:nowrap">${esc(zh ? line.priceZh : line.priceEn)}</div>` : ""}`;
      card.appendChild(node);
    }
  }
  const who = [...doc.querySelectorAll("div")].find((el) => /CoolServe/.test(el.textContent) && el.children.length === 0 && el.textContent.length < 48);
  if (who && (row.whoEn || row.whoZh)) who.textContent = zh ? row.whoZh || row.whoEn : row.whoEn;
  if (row.stats) {
    const label = [...doc.querySelectorAll("div")].find((el) => el.children.length === 0 && /^(126 reviews|126 条评价)$/.test(el.textContent.trim()));
    const wrap = label?.parentElement?.parentElement;
    if (wrap) {
      wrap.innerHTML = row.stats.map((s) => `<div style="flex:1;text-align:center"><div style="font-size:16px;font-weight:800;color:#111">${esc(zh ? s.zh : s.en)}</div><div style="font-size:11.5px;color:#999;margin-top:3px">${esc(zh ? s.labelZh : s.labelEn)}</div></div>`).join("");
    }
  }
  const unit = [...doc.querySelectorAll("span")].find((el) => /free inspection|免费检查/.test(el.textContent));
  if (unit) unit.textContent = (row.owner || String(row.id||"").indexOf("mine-")===0) ? (zh ? "你的信息" : "Your listing") : (zh ? "示例信息" : "Sample listing");
  tidyDetail(doc, row, lang);
  fixDetailFrame(doc, row, lang);
  // aircond-repair has no packages, stats or mini app of its own, so drop the CoolServe ones it inherits.
  if (row.id !== "coolserve" && !row.lines) {
    const heading = [...doc.querySelectorAll("div,h2")].find((el) => /^(Service packages|服务套餐)$/.test(el.textContent.trim()));
    const card = heading?.closest(".card") || heading?.parentElement;
    if (card && card !== doc.body && !card.querySelector("h1")) card.style.display = "none";
  }
  if (row.id !== "coolserve" && !row.stats) {
    const label = [...doc.querySelectorAll("div")].find((el) => el.children.length === 0 && /^(126 reviews|126 条评价)$/.test(el.textContent.trim()));
    const wrap = label?.parentElement?.parentElement;
    if (wrap && wrap !== doc.body && !wrap.querySelector("h1")) wrap.style.display = "none";
  }
  if (row.id !== "coolserve" && !row.mini) {
    for (const el of doc.querySelectorAll("div,span")) {
      const t = (el.textContent || "").replace(/\s+/g, " ").trim();
      if (/^(Provider mini app|商家小程序)$/i.test(t)) {
        let box = el;
        for (let i = 0; i < 6 && box; i++) {
          const st = box.getAttribute("style") || "";
          if (/border-radius:10px|border:1px solid #F6C9C5|background:#FFF5F4/.test(st)) { box.style.display = "none"; break; }
          box = box.parentElement;
        }
      }
    }
  }
  // Round 69: Aiman Aircond (aircond-repair) now shows its own description, rating strip, packages and reviews
  // (fillAimanDetail below), instead of hiding the borrowed CoolServe blocks and leaving an empty Description.
  if (row.id === "aircond-repair") {
    fillAimanDetail(doc, lang);
    // Its Shop button has no shop of its own (it only explains the CoolServe shop), so hide the borrowed button.
    for (const el of doc.querySelectorAll("span,div,button,a")) {
      if (el.children.length) continue;
      if (/^(Shop|店铺)$/.test((el.textContent || "").trim())) el.style.display = "none";
    }
    // "Similar services nearby" repeats Aiman's own listing. Hide only that self card; the other similar cards stay.
    const simHead = [...doc.querySelectorAll("h2,h3,div")].find((el) => /^(Similar services nearby|附近相似服务)$/.test((el.textContent || "").trim()));
    if (simHead) {
      let scope = simHead.parentElement;
      for (let i = 0; i < 3 && scope && !scope.querySelector(".card"); i++) scope = scope.parentElement;
      if (scope) {
        for (const card of scope.querySelectorAll(".card")) {
          const t = (card.textContent || "").replace(/\s+/g, " ").trim();
          if (/^Aircond repair, gas refill & installation – 30-day|^空调维修、加氟、安装 – 30 天保修/.test(t)) card.style.display = "none";
        }
      }
    }
  }
  if (row.cat && (row.cat !== "services" || !row.aircond)) hideSimilar(doc);
  // Cleaning and moving details inherit the aircond description and breadcrumb. Hide the borrowed description;
  // point the breadcrumb at Local Services instead of Aircond service.
  // Round 14: a posted listing (mine-...) carries the draft description. Do not hide that existing draft text.
  if (!row.aircond && String(row.id || "").indexOf("mine-") !== 0) {
    for (const el of doc.querySelectorAll("div,p")) {
      if (el.children.length) continue;
      const t = (el.textContent || "").trim();
      if (/^Certified technicians for wall-mounted|^持证技师，服务挂/.test(t)) el.style.display = "none";
    }
  }
  if (row.cat !== "services") {
    for (const el of doc.querySelectorAll("span")) {
      if (/^(Service area:|服务区域：)/.test((el.textContent || "").trim())) el.style.display = "none";
    }
  }
  if (row.cat === "services" && !row.aircond) {
    for (const a of doc.querySelectorAll("a")) {
      const t = (a.textContent || "").trim();
      const meta = ((lang === "zh" ? row.metaZh : row.metaEn) || "").split("·")[0].trim();
      if (!meta) continue;
      if (t === "Aircond service in Petaling Jaya") a.textContent = meta;
      if (t === "PJ 冷气维修") a.textContent = meta;
    }
  }
  // The share preview is drawn with the CoolServe aircond listing. Other listings have no preview of their own.
  if (row.id !== "coolserve") {
    const share = [...doc.querySelectorAll("h2,h3,div")].find((el) => /^(How this link looks when shared|分享链接的预览效果)$/.test(el.textContent.trim()));
    const card = share?.closest(".card") || share?.parentElement;
    if (card && card !== doc.body && !card.querySelector("h1")) card.style.display = "none";
  }
}

// Round 69: own sample content for Aiman Aircond (/l/aircond-repair). The detail screens are drawn from the
// CoolServe page, so the earlier rounds hid the borrowed blocks. They are shown again here with Aiman's own text.
const AIMAN = {
  rating: "★ 4.7",
  reviews: { en: "38 reviews", zh: "38 条评价" },
  km: "3.4 km",
  packagesHead: { en: "Service packages", zh: "服务套餐" },
  packages: [
    { name: { en: "Aircond repair", zh: "空调维修" }, note: { en: "Fault check and repair, 1 unit, 30-day warranty", zh: "故障检查及维修，1 台，30 天保修" }, price: { en: "From RM 60", zh: "RM 60 起" } },
    { name: { en: "Gas refill", zh: "加氟" }, note: { en: "R32 / R410A, leak check included", zh: "R32 / R410A，含检漏" }, price: { en: "From RM 80", zh: "RM 80 起" } },
    { name: { en: "Installation", zh: "空调安装" }, note: { en: "New units and relocation, 1 unit", zh: "新机安装及移机，1 台" }, price: { en: "From RM 100", zh: "RM 100 起" } },
  ],
  desc: {
    en: "Aircond repair, gas refill and installation for wall-mounted and cassette units. Same-day slots in Subang Jaya and Petaling Jaya. Price confirmed before work starts, 30-day warranty on repairs.",
    zh: "提供挂壁式和天花嵌入式空调的维修、加氟和安装服务。Subang Jaya 和 Petaling Jaya 可当天上门。开工前确认价格，维修提供 30 天保修。",
  },
  reviewsHead: { en: "Reviews (38)", zh: "用户评价 (38)" },
  tags: { a: { en: "On time 97%", zh: "准时 97%" } },
  r1: {
    svc: { en: "Aircond repair", zh: "空调修理" },
    text: { en: "Found the fault quickly and fixed it the same afternoon. Price was as quoted.", zh: "很快找到故障，当天下午就修好了。价格和报价一致。" },
  },
  r2: {
    svc: { en: "Installation", zh: "空调安装" },
    text: { en: "Moved our aircond to the new room neatly. Cleaned up before leaving.", zh: "把空调移到新房间，装得很整齐，走之前也清理干净了。" },
  },
};

function fillAimanDetail(doc, lang) {
  const L = lang === "zh" ? "zh" : "en";
  const leaf = (el) => el.children.length === 0;
  const setLeaf = (root, re, text) => {
    for (const el of root.querySelectorAll("div,span,p,h2")) {
      if (leaf(el) && re.test((el.textContent || "").trim())) { el.textContent = text; return el; }
    }
    return null;
  };
  // Packages card (hidden earlier because it had no packages of its own).
  const heading = [...doc.querySelectorAll("div,h2")].find((el) => /^(Service packages|服务套餐)$/.test(el.textContent.trim()));
  const pcard = heading?.closest(".card") || heading?.parentElement;
  if (heading && pcard && pcard !== doc.body && !pcard.querySelector("h1")) {
    pcard.style.display = "";
    const rows = [...pcard.children].filter((ch) => ch !== heading);
    rows.forEach((r, i) => {
      const pk = AIMAN.packages[i];
      if (!pk) return;
      const leaves = [...r.querySelectorAll("div,span")].filter(leaf);
      if (leaves[0]) leaves[0].textContent = pk.name[L];
      if (leaves[1]) leaves[1].textContent = pk.note[L];
      const price = leaves.find((el) => /^RM\s*\d/.test((el.textContent || "").trim()));
      if (price) price.textContent = pk.price[L];
      else if (leaves[2]) leaves[2].textContent = pk.price[L];
    });
  }
  // Rating strip.
  const label = [...doc.querySelectorAll("div")].find((el) => leaf(el) && /^(126 reviews|126 条评价)$/.test(el.textContent.trim()));
  const wrap = label?.parentElement?.parentElement;
  if (label && wrap && wrap !== doc.body && !wrap.querySelector("h1")) {
    wrap.style.display = "";
    label.textContent = AIMAN.reviews[L];
    const star = [...wrap.querySelectorAll("div")].find((el) => leaf(el) && /^★\s*4\.8$/.test(el.textContent.trim()));
    if (star) star.textContent = AIMAN.rating;
    setLeaf(wrap, /^1\.2 km$/, AIMAN.km);
  }
  // Website layouts also draw the rating as "4.8" next to a star icon.
  for (const el of doc.querySelectorAll("div")) {
    if ((el.textContent || "").trim() === "4.8" && ![...el.children].some((c) => c.tagName.toLowerCase() !== "svg")) {
      const tn = [...el.childNodes].find((n) => n.nodeType === 3 && n.textContent.trim() === "4.8");
      if (tn) tn.textContent = tn.textContent.replace("4.8", "4.7");
      else if (leaf(el)) el.textContent = "4.7";
    }
    if (leaf(el) && /^(126 reviews|126 条评价)$/.test((el.textContent || "").trim())) el.textContent = AIMAN.reviews[L];
  }
  // Description paragraph.
  for (const el of doc.querySelectorAll("div,p")) {
    if (!leaf(el)) continue;
    if (/^Certified technicians for wall-mounted|^持证技师，服务挂/.test((el.textContent || "").trim())) {
      el.style.display = "";
      el.textContent = AIMAN.desc[L];
    }
  }
  // Reviews block.
  const reviews = [...doc.querySelectorAll("h2,span,div")].find((el) => /^(Reviews \(126\)|用户评价 \(126\))$/.test(el.textContent.trim()));
  const block = reviews?.closest("div[style*='margin-top:8px']") || reviews?.parentElement?.parentElement;
  if (reviews && block && block !== doc.body && !block.querySelector("h1")) {
    block.style.display = "";
    reviews.textContent = AIMAN.reviewsHead[L];
    setLeaf(block, /^(On time 9[68]%|准时 9[68]%)$/, AIMAN.tags.a[L]);
    // App layout: service name is its own span. Website layouts: "Chemical wash · 3 days ago" in one leaf.
    setLeaf(block, /^(Chemical wash|化学清洗)$/, AIMAN.r1.svc[L]);
    setLeaf(block, /^(Gas refill|加氟)$/, AIMAN.r2.svc[L]);
    for (const el of block.querySelectorAll("div,span")) {
      if (!leaf(el)) continue;
      const t = (el.textContent || "").trim();
      if (/^(Chemical wash|化学清洗) · /.test(t)) el.textContent = t.replace(/^(Chemical wash|化学清洗)/, AIMAN.r1.svc[L]);
      if (/^(Gas refill|加氟) · /.test(t)) el.textContent = t.replace(/^(Gas refill|加氟)/, AIMAN.r2.svc[L]);
    }
    for (const el of block.querySelectorAll("div")) {
      if (!leaf(el)) continue;
      const t = (el.textContent || "").trim();
      if (/^Came on time and the aircond|^师傅准时到达/.test(t)) el.textContent = AIMAN.r1.text[L];
      if (/^Explained the gas leak|^加氟前把漏雪种|^报价前把漏雪种/.test(t)) el.textContent = AIMAN.r2.text[L];
    }
  }
}

function hideBadge(doc, re) {
  for (const el of doc.querySelectorAll("span")) {
    const t = el.textContent.trim();
    if (re.test(t) && t.length < 24) el.style.display = "none";
  }
}

function tidyDetail(doc, row, lang) {
  const zh = lang === "zh";
  if (!row.verified) hideBadge(doc, /^(IC verified|身份已认证)$/);
  if (!row.ssm) hideBadge(doc, /^(SSM registered|SSM 注册)$/);
  if (!(row.rating >= 4.7)) hideBadge(doc, /^(Top rated|好评优先)$/);
  if (!row.aircond && !/same|当天/.test(row.hay || "")) hideBadge(doc, /^(Same-day|当天上门)$/);
  const avatar = [...doc.querySelectorAll("div")].find((el) => el.children.length === 0 && el.textContent.trim() === "CS");
  if (avatar) {
    const source = zh ? row.whoZh || row.whoEn || "" : row.whoEn || "";
    avatar.textContent = source.replace(/[^\p{L}\p{N}]/gu, "").slice(0, 2).toUpperCase() || "PJ";
  }
  if (row.cat !== "services") {
    hideBadge(doc, /^(Shop ›?|店铺 ›?)$/);
    const sub = [...doc.querySelectorAll("div")].find((el) => el.children.length === 0 && /On platform since|年入驻/.test(el.textContent) && el.textContent.length < 90);
    if (sub) sub.textContent = row.area || "Petaling Jaya";
  }
  if (row.id !== "coolserve") {
    const reviews = [...doc.querySelectorAll("h2,span,div")].find((el) => /^(Reviews \(126\)|用户评价 \(126\))$/.test(el.textContent.trim()));
    const block = reviews?.closest("div[style*='margin-top:8px']") || reviews?.parentElement?.parentElement;
    if (block && block !== doc.body && !block.querySelector("h1")) block.style.display = "none";
  }
}

function hideSimilar(doc) {
  const headings = [...doc.querySelectorAll("h2,h3,div")].filter((el) => /^(Similar services nearby|附近相似服务|附近相似)$/.test(el.textContent.trim()));
  for (const el of headings) {
    const section = el.parentElement && el.parentElement.className !== "wrap" && !el.parentElement.querySelector("h1") && (el.parentElement.textContent || "").length < 80
      ? el.parentElement
      : el;
    section.style.display = "none";
    const next = section.nextElementSibling;
    if (next && next.className !== "wrap" && !next.querySelector("h1")) next.style.display = "none";
  }
}
