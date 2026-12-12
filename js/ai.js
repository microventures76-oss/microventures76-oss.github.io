/** Local keyword rules. This is not a language-model service. */

export const DEFAULT_WORDS = {
  en: "aircond service and chemical wash, PJ and Subang, same day",
  zh: "空调维修和化学清洗，PJ 和 Subang，可当天上门",
};

const TEMPLATES = [
  {
    id: "aircond",
    keys: ["aircond", "air con", "aircon", "air-con", "空调", "冷气", "chemical", "化学"],
    catEn: "Local Services › Aircond service",
    catZh: "本地服务 › 空调维修",
    titleEn: "Aircond service & chemical wash – same-day, PJ",
    titleZh: "空调清洗、化学清洗 – 当天上门，PJ",
    price: 80,
    unitEn: "/ unit",
    unitZh: "/ 台",
    from: true,
    area: "Petaling Jaya, Subang Jaya",
    descEn: "Certified technicians for wall-mounted and cassette units. Same-day slots in PJ and Subang. 30-day warranty on chemical wash.",
    descZh: "持证技师，服务挂壁式和天花嵌入式空调。PJ 和 Subang 可当天上门。化学清洗保修 30 天。",
    tagsEn: ["Same-day", "Chemical wash", "30-day warranty"],
    tagsZh: ["当天上门", "化学清洗", "30天保修"],
    badgeEn: "Local Services",
    badgeZh: "本地服务",
  },
  {
    id: "cleaning",
    keys: ["clean", "maid", "打扫", "清洁", "家政"],
    catEn: "Local Services › Home cleaning",
    catZh: "本地服务 › 家庭清洁",
    titleEn: "Home cleaning, weekly or one-time – Petaling Jaya",
    titleZh: "家庭清洁，每周或单次 – Petaling Jaya",
    price: 90,
    unitEn: "/ visit",
    unitZh: "/ 次",
    from: true,
    area: "Petaling Jaya",
    descEn: "Home cleaning for houses and condos in Petaling Jaya. Supplies included. Weekday and weekend slots.",
    descZh: "Petaling Jaya 的住家和公寓清洁。自带清洁用品。平日和周末都可约。",
    tagsEn: ["Supplies included", "Weekend slots"],
    tagsZh: ["含清洁用品", "周末可约"],
    badgeEn: "Cleaning",
    badgeZh: "清洁",
  },
  {
    id: "moving",
    keys: ["mov", "lorry", "搬家", "搬运"],
    catEn: "Local Services › Moving",
    catZh: "本地服务 › 搬家",
    titleEn: "House moving with lorry – PJ & Klang Valley",
    titleZh: "住家搬家，有货车 – PJ 及巴生谷",
    price: 250,
    unitEn: "",
    unitZh: "",
    from: true,
    area: "Petaling Jaya, Shah Alam",
    descEn: "House and office moving with a lorry and two movers. Petaling Jaya, Subang and Shah Alam.",
    descZh: "住家和办公室搬家，货车加两名搬家工人。服务 Petaling Jaya、Subang 和 Shah Alam。",
    tagsEn: ["Lorry", "2 movers"],
    tagsZh: ["货车", "两名工人"],
    badgeEn: "Moving",
    badgeZh: "搬家",
  },
  {
    id: "rent",
    keys: ["room", "rent", "condo", "apartment", "租", "房间", "公寓", "雅房"],
    catEn: "Rent › Room",
    catZh: "租房 › 房间",
    titleEn: "Room for rent, no agent fee – Petaling Jaya",
    titleZh: "房间出租，无中介费 – Petaling Jaya",
    price: 950,
    unitEn: "/mo",
    unitZh: "/月",
    from: false,
    area: "Petaling Jaya",
    descEn: "Furnished room near LRT in Petaling Jaya. No agent fee. Ready to move in.",
    descZh: "Petaling Jaya 近 LRT 的带家具房间。无中介费，可随时入住。",
    tagsEn: ["Furnished", "No agent fee"],
    tagsZh: ["有家具", "无中介费"],
    badgeEn: "Rent",
    badgeZh: "租房",
  },
  {
    id: "jobs",
    keys: ["job", "hiring", "part-time", "part time", "工作", "招聘", "兼职"],
    catEn: "Jobs › Part-time",
    catZh: "找工作 › 兼职",
    titleEn: "Part-time retail assistant – SS2, Petaling Jaya",
    titleZh: "兼职店员 – SS2, Petaling Jaya",
    price: 12,
    unitEn: "/hour",
    unitZh: "/小时",
    from: false,
    area: "SS2, Petaling Jaya",
    descEn: "Part-time retail assistant in SS2. Weekday evenings and weekends. EPF and SOCSO for full-time roles.",
    descZh: "SS2 兼职店员。平日晚上和周末。全职岗位含 EPF 和 SOCSO。",
    tagsEn: ["Part-time", "SS2"],
    tagsZh: ["兼职", "SS2"],
    badgeEn: "Jobs",
    badgeZh: "找工作",
  },
  {
    id: "tuition",
    keys: ["tuition", "tutor", "家教", "补习"],
    catEn: "Local Services › Tuition",
    catZh: "本地服务 › 家教",
    titleEn: "Home tuition – Petaling Jaya",
    titleZh: "上门家教 – Petaling Jaya",
    price: 60,
    unitEn: "/hour",
    unitZh: "/小时",
    from: true,
    area: "Petaling Jaya",
    descEn: "Home tuition in Petaling Jaya. Primary and secondary subjects. English and 中文.",
    descZh: "Petaling Jaya 上门家教。小学和中学科目。可英语和中文授课。",
    tagsEn: ["Home visit", "EN · 中文"],
    tagsZh: ["上门", "英语 · 中文"],
    badgeEn: "Local Services",
    badgeZh: "本地服务",
  },
  {
    id: "repair",
    keys: ["plumb", "repair", "electrician", "水管", "维修", "电"],
    catEn: "Local Services › Repairs",
    catZh: "本地服务 › 维修",
    titleEn: "Home repairs, same-day – Petaling Jaya",
    titleZh: "上门维修，可当天 – Petaling Jaya",
    price: 70,
    unitEn: "",
    unitZh: "",
    from: true,
    area: "Petaling Jaya",
    descEn: "Plumbing and small home repairs in Petaling Jaya. Same-day slots when available.",
    descZh: "Petaling Jaya 水管和小修。有空位时可当天上门。",
    tagsEn: ["Same-day", "Home visit"],
    tagsZh: ["当天上门", "上门"],
    badgeEn: "Repairs",
    badgeZh: "维修",
  },
  {
    id: "car",
    keys: ["car", "myvi", "proton", "车", "汽车"],
    catEn: "Cars",
    catZh: "二手车",
    titleEn: "Used car – direct owner, Petaling Jaya",
    titleZh: "二手车 – 车主直售, Petaling Jaya",
    price: 28000,
    unitEn: "",
    unitZh: "",
    from: false,
    area: "Petaling Jaya",
    descEn: "Direct owner. Viewing in Petaling Jaya. Message for the service record.",
    descZh: "车主直售。可在 Petaling Jaya 看车。保养记录可询问。",
    tagsEn: ["Direct owner"],
    tagsZh: ["车主直售"],
    badgeEn: "Cars",
    badgeZh: "二手车",
  },
];

const PLACES = ["Shah Alam", "Subang Jaya", "Subang", "Kuala Lumpur", "KL", "Puchong", "SS2", "Kelana Jaya", "Ara Damansara", "Petaling Jaya"];

function norm(s) {
  return (s || "").replace(/\s+/g, " ").trim();
}

export function priceLabel(amount, tpl, lang) {
  const num = Number(amount).toLocaleString("en-MY");
  const prefix = tpl.from ? (lang === "zh" ? `RM ${num} 起` : `From RM ${num}`) : `RM ${num}`;
  return prefix;
}

export function draftFrom(words, lang) {
  const text = norm(words);
  const folded = text.toLowerCase();
  const sample = norm(DEFAULT_WORDS[lang] || DEFAULT_WORDS.en).toLowerCase();
  const matchesDesign = !text || folded === sample;
  const tpl = TEMPLATES.find((t) => t.keys.some((k) => folded.includes(k))) || TEMPLATES[0];
  const rm = text.match(/RM\s*([0-9][0-9,]*)/i);
  const price = rm ? Number(rm[1].replace(/,/g, "")) : tpl.price;
  let area = tpl.area;
  const found = PLACES.filter((p) => folded.includes(p.toLowerCase()));
  if (found.length) {
    const unique = [];
    for (const p of found) {
      if (!unique.some((u) => u.toLowerCase().startsWith(p.toLowerCase()) || p.toLowerCase().startsWith(u.toLowerCase()))) unique.push(p);
    }
    if (!/petaling jaya/i.test(unique.join(" "))) unique.unshift("Petaling Jaya");
    area = unique.join(", ");
  }
  const titleEn = matchesDesign ? tpl.titleEn : titleFrom(text, tpl, "en");
  const titleZh = matchesDesign ? tpl.titleZh : titleFrom(text, tpl, "zh");
  return {
    ...tpl,
    words: text || DEFAULT_WORDS[lang] || DEFAULT_WORDS.en,
    price,
    priceEn: priceLabel(price, tpl, "en"),
    priceZh: priceLabel(price, tpl, "zh"),
    area,
    titleEn,
    titleZh,
    matchesDesign: matchesDesign && tpl.id === "aircond",
    descEn: tpl.descEn,
    descZh: tpl.descZh,
  };
}

function titleFrom(text, tpl, lang) {
  if (lang === "zh" && /[\u4e00-\u9fff]/.test(text)) {
    const short = text.length > 42 ? text.slice(0, 40) + "…" : text;
    return short;
  }
  if (lang === "en" && text && !/[\u4e00-\u9fff]/.test(text)) {
    const base = text.charAt(0).toUpperCase() + text.slice(1);
    return base.length > 64 ? base.slice(0, 62) + "…" : base;
  }
  return lang === "zh" ? tpl.titleZh : tpl.titleEn;
}

export function parseEdit(instruction, current) {
  const text = norm(instruction);
  const folded = text.toLowerCase();
  const rm = text.match(/RM\s*([0-9][0-9,]*)/i);
  const places = PLACES.filter((p) => folded.includes(p.toLowerCase()));
  const next = { ...current };
  const changes = [];
  if (rm) {
    const price = Number(rm[1].replace(/,/g, ""));
    next.price = price;
    next.priceEn = `From RM ${price.toLocaleString("en-MY")}`;
    next.priceZh = `RM ${price.toLocaleString("en-MY")} 起`;
    changes.push({ field: "Price", before: current.priceEn || "From RM 90", after: next.priceEn });
  }
  if (places.length) {
    const area = places.join(", ");
    const before = current.area || "Petaling Jaya, Subang Jaya";
    if (!before.toLowerCase().includes(places[0].toLowerCase())) {
      next.area = before + ", " + area;
      changes.push({ field: "Service area", before, after: next.area });
    }
  }
  if (!changes.length && text) {
    next.descEn = (current.descEn || "") + (current.descEn ? " " : "") + text;
    changes.push({ field: "Description", before: "Previous description", after: text });
  }
  return { next, changes };
}

export function tweakTitle(title, idea, lang) {
  const t = title || "";
  if (idea === "shorter" || idea === "更短") {
    const cut = t.split(/[–—,-]/)[0].trim();
    return cut || t;
  }
  if (idea === "add price" || idea === "加上价格") {
    return /RM/.test(t) ? t : `${t} · RM 80`;
  }
  if (idea === "friendlier" || idea === "更亲切") {
    return lang === "zh" ? `您好，${t}` : `Hi neighbours — ${t}`;
  }
  return t;
}
