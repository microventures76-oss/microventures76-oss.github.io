const screen = (folder, name, width) => (lang) => ({
  url: `/screens/${folder}/${name}-${lang}.html`,
  width,
});
const app = (name) => screen("app", name, 390);
const ai = (name) => screen("ai", name, 390);
const mini = (name) => screen("mini", name, 390);
const web = (name, side) => screen("web", `${name}-${side}`, side === "d" ? 1440 : 390);

function site(name) {
  return { app: web(name, "m"), mobile: web(name, "m"), desktop: web(name, "d") };
}

const extra = (kind) => () => ({ kind, width: 390 });

export const ROUTES = {
  home: { app: app("home"), mobile: web("home", "m"), desktop: web("home", "d") },
  search: { app: app("search"), mobile: web("results", "m"), desktop: web("results", "d") },
  category: { app: app("category"), mobile: web("results", "m"), desktop: web("results", "d") },
  detail: { app: app("detail"), mobile: web("listing", "m"), desktop: web("listing", "d") },
  expired: site("expired"),
  post: { app: ai("start"), mobile: web("aipost", "m"), desktop: web("aipost", "d") },
  draft: { app: ai("draft"), mobile: web("aipost", "m"), desktop: web("aipost", "d") },
  tweak: { app: ai("tweak"), mobile: ai("tweak"), desktop: ai("tweak") },
  bank: { app: ai("bank"), mobile: ai("bank"), desktop: ai("bank") },
  form: { app: app("form"), mobile: web("post", "m"), desktop: web("post", "d") },
  edit: { app: ai("edit"), mobile: web("aiedit", "m"), desktop: web("aiedit", "d") },
  editform: site("edit"),
  messages: site("inbox"),
  me: { app: extra("me"), mobile: extra("me"), desktop: extra("me") },
  community: { app: extra("community"), mobile: extra("community"), desktop: extra("community") },
  login: site("login"),
  business: site("business"),
  steps: site("steps"),
  dashboard: site("dashboard"),
  boosts: site("boosts"),
  checkout: site("checkout"),
  help: site("help"),
  hub: { app: mini("hub"), mobile: mini("hub"), desktop: mini("hub") },
  provider: { app: mini("provider"), mobile: web("miniapp", "m"), desktop: web("miniapp", "d") },
  booking: { app: mini("booking"), mobile: mini("booking"), desktop: mini("booking") },
  mine: { app: mini("mine"), mobile: mini("mine"), desktop: mini("mine") },
};

const APP_HOME_SLUGS = new Set(["jobs", "rent", "property", "cars", "secondhand", "second-hand", "part-time", "兼职"]);

export function routeFromPath(path) {
  const p = path.replace(/\/+$/, "") || "/";
  const table = [
    ["/search", "search"],
    ["/category", "category"],
    ["/l/expired", "expired"],
    ["/l/", "detail"],
    ["/post/edit/form", "editform"],
    ["/post/edit", "edit"],
    ["/post/draft", "draft"],
    ["/post/tweak", "tweak"],
    ["/post/bank", "bank"],
    ["/post/form", "form"],
    ["/post", "post"],
    ["/messages", "messages"],
    ["/community", "community"],
    ["/me", "me"],
    ["/login", "login"],
    ["/business/steps", "steps"],
    ["/business/dashboard", "dashboard"],
    ["/business/boosts", "boosts"],
    ["/business/checkout", "checkout"],
    ["/business", "business"],
    ["/help", "help"],
    ["/mini/coolserve", "provider"],
    ["/mini/book", "booking"],
    ["/mini/mine", "mine"],
    ["/mini", "hub"],
  ];
  if (p === "/") return "home";
  for (const [prefix, id] of table) {
    if (p === prefix || (prefix.endsWith("/") && p.startsWith(prefix)) || (p.startsWith(prefix) && prefix !== "/l/" && p.startsWith(prefix + "/"))) {
      if (prefix === "/l/") return "detail";
      if (p === prefix || p.startsWith(prefix + "/") || (prefix.endsWith("/") && p.startsWith(prefix))) return id;
    }
  }
  return "home";
}

export function screenFor(route, variant, lang, path) {
  const specRoute = ROUTES[route] || ROUTES.home;
  const slug = route === "category" ? decodeURIComponent((path.split("/")[2] || "services")).toLowerCase() : "";
  if (route === "category" && variant === "app") {
    if (APP_HOME_SLUGS.has(slug)) return { ...app("home")(lang), route, filter: slug };
    return { ...app("category")(lang), route, filter: slug };
  }
  const pick = variant === "desktop" ? specRoute.desktop || specRoute.app : variant === "mobile" ? specRoute.mobile || specRoute.app : specRoute.app || specRoute.mobile || specRoute.desktop;
  return { ...pick(lang), route, filter: slug };
}

export function preloadUrls(lang, variant) {
  const paths = ["/", "/search", "/category/services", "/category/jobs", "/l/coolserve", "/post", "/post/draft", "/post/form", "/messages", "/login", "/business", "/business/dashboard", "/help", "/mini", "/mini/coolserve", "/mini/book"];
  const urls = new Set();
  for (const path of paths) {
    const spec = screenFor(routeFromPath(path), variant, lang, path);
    if (spec.url) urls.add(spec.url);
  }
  return [...urls];
}
