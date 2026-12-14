/** Listing photos copied from the home cards, so search and detail reuse the same drawings. */

const NEEDLES = [
  ["surian-798", "Surian 798"],
  ["setia-798", "Setia 798"],
  ["pj-condo", "PJ condo"],
  ["myvi-2019", "Perodua Myvi"],
  ["coolserve", "Aircond service & chemical wash"],
  ["retail-ss2", "Retail assistant"],
  ["deep-clean", "Home deep cleaning"],
  ["movers", "House & office moving"],
  ["studio-lrt", "Studio room"],
  ["laptop", "Laptop, 14-inch"],
];

const ALIAS = {
  "aircond-repair": "coolserve",
  "part-time": "retail-ss2",
};

const BUNDLED = {"surian-798": "<svg height=\"100%\" preserveaspectratio=\"xMidYMid slice\" style=\"display:block\" viewbox=\"0 0 400 300\" width=\"100%\"><rect fill=\"#EFEAE3\" height=\"300\" width=\"400\"></rect><rect fill=\"#D8C4A8\" height=\"78\" width=\"400\" y=\"222\"></rect>\n<rect fill=\"#CFE3EE\" height=\"130\" rx=\"4\" width=\"170\" x=\"120\" y=\"30\"></rect><path d=\"M205 30v130M120 95h170\" stroke=\"#fff\" stroke-width=\"6\"></path>\n<rect fill=\"#C9BBA8\" height=\"150\" width=\"10\" x=\"112\" y=\"24\"></rect><rect fill=\"#C9BBA8\" height=\"150\" width=\"10\" x=\"288\" y=\"24\"></rect>\n<rect fill=\"#FFFFFF\" height=\"80\" rx=\"8\" width=\"270\" x=\"70\" y=\"170\"></rect><rect fill=\"#F7F3EE\" height=\"40\" rx=\"10\" width=\"270\" x=\"70\" y=\"150\"></rect>\n<rect fill=\"#FFFFFF\" height=\"32\" rx=\"8\" width=\"80\" x=\"90\" y=\"160\"></rect><rect fill=\"#FFFFFF\" height=\"32\" rx=\"8\" width=\"80\" x=\"180\" y=\"160\"></rect>\n<rect fill=\"#E6D8C8\" height=\"50\" rx=\"6\" width=\"270\" x=\"70\" y=\"205\"></rect><path d=\"M70 222h270\" stroke=\"#D2C1AE\" stroke-width=\"3\"></path>\n<rect fill=\"#B08968\" height=\"120\" rx=\"3\" width=\"34\" x=\"30\" y=\"120\"></rect><circle cx=\"47\" cy=\"110\" fill=\"#7FA37A\" r=\"18\"></circle>\n<rect fill=\"#555\" height=\"8\" width=\"110\" x=\"150\" y=\"0\"></rect><path d=\"M205 8v14\" stroke=\"#555\" stroke-width=\"3\"></path><circle cx=\"205\" cy=\"28\" fill=\"#FFE7A8\" r=\"8\"></circle></svg>", "setia-798": "<svg height=\"100%\" preserveaspectratio=\"xMidYMid slice\" style=\"display:block\" viewbox=\"0 0 400 300\" width=\"100%\"><rect fill=\"#F1ECE6\" height=\"300\" width=\"400\"></rect><rect fill=\"#CDB79C\" height=\"70\" width=\"400\" y=\"230\"></rect>\n<rect fill=\"#D7E8F1\" height=\"180\" width=\"150\" x=\"230\" y=\"20\"></rect><path d=\"M305 20v180M230 110h150\" stroke=\"#fff\" stroke-width=\"6\"></path>\n<rect fill=\"#E4D9CC\" height=\"90\" rx=\"3\" width=\"150\" x=\"20\" y=\"40\"></rect><rect fill=\"#B8C9D6\" height=\"70\" width=\"130\" x=\"30\" y=\"50\"></rect>\n<rect fill=\"#FFFFFF\" height=\"85\" rx=\"8\" width=\"280\" x=\"40\" y=\"175\"></rect><rect fill=\"#FBF8F4\" height=\"45\" rx=\"10\" width=\"280\" x=\"40\" y=\"150\"></rect>\n<rect fill=\"#EFE6DC\" height=\"32\" rx=\"8\" width=\"110\" x=\"55\" y=\"160\"></rect><rect fill=\"#EFE6DC\" height=\"32\" rx=\"8\" width=\"110\" x=\"180\" y=\"160\"></rect>\n<rect fill=\"#E9DDD0\" height=\"50\" width=\"280\" x=\"40\" y=\"210\"></rect>\n<rect fill=\"#A9856A\" height=\"60\" rx=\"4\" width=\"50\" x=\"330\" y=\"190\"></rect><rect fill=\"#F4E3B8\" height=\"22\" rx=\"6\" width=\"30\" x=\"340\" y=\"170\"></rect></svg>", "pj-condo": "<svg height=\"100%\" preserveaspectratio=\"xMidYMid slice\" style=\"display:block\" viewbox=\"0 0 400 300\" width=\"100%\"><rect fill=\"#BBD9F0\" height=\"300\" width=\"400\"></rect><circle cx=\"340\" cy=\"50\" fill=\"#FFF1B8\" r=\"24\"></circle>\n<rect fill=\"#EEF2F5\" height=\"240\" width=\"160\" x=\"50\" y=\"40\"></rect><rect fill=\"#DCE3E9\" height=\"180\" width=\"130\" x=\"215\" y=\"100\"></rect>\n<rect fill=\"#7FA9C8\" height=\"30\" rx=\"2\" width=\"28\" x=\"68\" y=\"60\"></rect><rect fill=\"#7FA9C8\" height=\"30\" rx=\"2\" width=\"28\" x=\"68\" y=\"105\"></rect><rect fill=\"#7FA9C8\" height=\"30\" rx=\"2\" width=\"28\" x=\"68\" y=\"150\"></rect><rect fill=\"#7FA9C8\" height=\"30\" rx=\"2\" width=\"28\" x=\"68\" y=\"195\"></rect><rect fill=\"#7FA9C8\" height=\"30\" rx=\"2\" width=\"28\" x=\"68\" y=\"240\"></rect><rect fill=\"#7FA9C8\" height=\"30\" rx=\"2\" width=\"28\" x=\"116\" y=\"60\"></rect><rect fill=\"#7FA9C8\" height=\"30\" rx=\"2\" width=\"28\" x=\"116\" y=\"105\"></rect><rect fill=\"#7FA9C8\" height=\"30\" rx=\"2\" width=\"28\" x=\"116\" y=\"150\"></rect><rect fill=\"#7FA9C8\" height=\"30\" rx=\"2\" width=\"28\" x=\"116\" y=\"195\"></rect><rect fill=\"#7FA9C8\" height=\"30\" rx=\"2\" width=\"28\" x=\"116\" y=\"240\"></rect><rect fill=\"#7FA9C8\" height=\"30\" rx=\"2\" width=\"28\" x=\"164\" y=\"60\"></rect><rect fill=\"#7FA9C8\" height=\"30\" rx=\"2\" width=\"28\" x=\"164\" y=\"105\"></rect><rect fill=\"#7FA9C8\" height=\"30\" rx=\"2\" width=\"28\" x=\"164\" y=\"150\"></rect><rect fill=\"#7FA9C8\" height=\"30\" rx=\"2\" width=\"28\" x=\"164\" y=\"195\"></rect><rect fill=\"#7FA9C8\" height=\"30\" rx=\"2\" width=\"28\" x=\"164\" y=\"240\"></rect><rect fill=\"#9CBED3\" height=\"28\" rx=\"2\" width=\"26\" x=\"232\" y=\"120\"></rect><rect fill=\"#9CBED3\" height=\"28\" rx=\"2\" width=\"26\" x=\"232\" y=\"160\"></rect><rect fill=\"#9CBED3\" height=\"28\" rx=\"2\" width=\"26\" x=\"232\" y=\"200\"></rect><rect fill=\"#9CBED3\" height=\"28\" rx=\"2\" width=\"26\" x=\"232\" y=\"240\"></rect><rect fill=\"#9CBED3\" height=\"28\" rx=\"2\" width=\"26\" x=\"290\" y=\"120\"></rect><rect fill=\"#9CBED3\" height=\"28\" rx=\"2\" width=\"26\" x=\"290\" y=\"160\"></rect><rect fill=\"#9CBED3\" height=\"28\" rx=\"2\" width=\"26\" x=\"290\" y=\"200\"></rect><rect fill=\"#9CBED3\" height=\"28\" rx=\"2\" width=\"26\" x=\"290\" y=\"240\"></rect>\n<rect fill=\"#A9C4A2\" height=\"30\" width=\"400\" y=\"270\"></rect></svg>", "myvi-2019": "<svg height=\"100%\" preserveaspectratio=\"xMidYMid slice\" style=\"display:block\" viewbox=\"0 0 400 300\" width=\"100%\"><rect fill=\"#EEF2F4\" height=\"300\" width=\"400\"></rect><rect fill=\"#D9E0E4\" height=\"80\" width=\"400\" y=\"220\"></rect>\n<path d=\"M50 190l20-55a25 25 0 0 1 24-17h170a30 30 0 0 1 24 12l40 45 30 8v30H50z\" fill=\"#3B6FB5\"></path>\n<path d=\"M95 140l14-38h70v38zM190 102h66a22 22 0 0 1 16 9l22 29H190z\" fill=\"#D7EEF7\"></path>\n<circle cx=\"115\" cy=\"212\" fill=\"#2B3A3A\" r=\"26\"></circle><circle cx=\"115\" cy=\"212\" fill=\"#AEBABA\" r=\"11\"></circle><circle cx=\"300\" cy=\"212\" fill=\"#2B3A3A\" r=\"26\"></circle><circle cx=\"300\" cy=\"212\" fill=\"#AEBABA\" r=\"11\"></circle></svg>", "coolserve": "<svg height=\"100%\" preserveaspectratio=\"xMidYMid slice\" style=\"display:block\" viewbox=\"0 0 400 300\" width=\"100%\"><rect fill=\"#EDE7DF\" height=\"300\" width=\"400\"></rect><rect fill=\"#DCD2C4\" height=\"64\" width=\"400\" y=\"236\"></rect>\n<rect fill=\"#FFFFFF\" height=\"74\" rx=\"10\" stroke=\"#C9D3D9\" stroke-width=\"3\" width=\"170\" x=\"210\" y=\"36\"></rect>\n<rect fill=\"#E1E9ED\" height=\"5\" rx=\"2.5\" width=\"96\" x=\"224\" y=\"50\"></rect>\n<rect fill=\"#CFDCE3\" height=\"4\" rx=\"2\" width=\"146\" x=\"222\" y=\"76\"></rect><rect fill=\"#CFDCE3\" height=\"4\" rx=\"2\" width=\"146\" x=\"222\" y=\"84\"></rect><rect fill=\"#CFDCE3\" height=\"4\" rx=\"2\" width=\"146\" x=\"222\" y=\"92\"></rect>\n<circle cx=\"366\" cy=\"52\" fill=\"#3FB37F\" r=\"4\"></circle>\n<path d=\"M232 112c0 6 4 6 4 12M300 112c0 6 4 6 4 12M350 112c0 6 4 6 4 12\" fill=\"none\" stroke=\"#A9CBDD\" stroke-linecap=\"round\" stroke-width=\"3\"></path>\n<rect fill=\"#CFE3EE\" height=\"110\" width=\"120\" x=\"40\" y=\"40\"></rect><path d=\"M100 40v110M40 95h120\" stroke=\"#fff\" stroke-width=\"5\"></path>\n<rect fill=\"#B08968\" height=\"10\" rx=\"3\" width=\"120\" x=\"120\" y=\"196\"></rect><rect fill=\"#8C6A4F\" height=\"60\" width=\"8\" x=\"128\" y=\"206\"></rect><rect fill=\"#8C6A4F\" height=\"60\" width=\"8\" x=\"224\" y=\"206\"></rect>\n<rect fill=\"#E04B3A\" height=\"20\" rx=\"3\" width=\"36\" x=\"136\" y=\"176\"></rect><rect fill=\"#3E78C8\" height=\"14\" rx=\"3\" width=\"40\" x=\"180\" y=\"182\"></rect>\n<rect fill=\"#3B6E80\" height=\"110\" rx=\"9\" width=\"52\" x=\"262\" y=\"170\"></rect><circle cx=\"288\" cy=\"150\" fill=\"#E8B892\" r=\"21\"></circle><path d=\"M267 146a21 21 0 0 1 42 0z\" fill=\"#2B2320\"></path>\n<path d=\"M270 186l-30-34\" stroke=\"#8A98A0\" stroke-linecap=\"round\" stroke-width=\"6\"></path><rect fill=\"#F2B24C\" height=\"14\" rx=\"3\" width=\"16\" x=\"232\" y=\"140\"></rect></svg>", "retail-ss2": "<svg height=\"100%\" preserveaspectratio=\"xMidYMid slice\" style=\"display:block\" viewbox=\"0 0 400 300\" width=\"100%\"><rect fill=\"#E9EEF9\" height=\"300\" width=\"400\"></rect><rect fill=\"#D6DDF0\" height=\"75\" width=\"400\" y=\"225\"></rect>\n<rect fill=\"#FFFFFF\" height=\"150\" rx=\"10\" width=\"260\" x=\"70\" y=\"70\"></rect>\n<circle cx=\"130\" cy=\"125\" fill=\"#E8B892\" r=\"28\"></circle><path d=\"M104 118a28 28 0 0 1 52 0z\" fill=\"#2A2320\"></path>\n<rect fill=\"#C9D2EA\" height=\"12\" rx=\"6\" width=\"110\" x=\"185\" y=\"105\"></rect><rect fill=\"#DCE2F2\" height=\"10\" rx=\"5\" width=\"80\" x=\"185\" y=\"130\"></rect></svg>", "deep-clean": "<svg height=\"100%\" preserveaspectratio=\"xMidYMid slice\" style=\"display:block\" viewbox=\"0 0 400 300\" width=\"100%\"><rect fill=\"#FCEFE3\" height=\"300\" width=\"400\"></rect><rect fill=\"#F3DDC8\" height=\"75\" width=\"400\" y=\"225\"></rect>\n<rect fill=\"#BFE3F2\" height=\"100\" rx=\"6\" width=\"120\" x=\"40\" y=\"40\"></rect><path d=\"M100 40v100M40 90h120\" stroke=\"#fff\" stroke-width=\"5\"></path>\n<rect fill=\"#7FB7A6\" height=\"75\" rx=\"10\" width=\"130\" x=\"230\" y=\"150\"></rect><rect fill=\"#6AA392\" height=\"22\" rx=\"8\" width=\"146\" x=\"222\" y=\"138\"></rect>\n<path d=\"M150 250h70l-8 30h-54z\" fill=\"#F2B24C\"></path>\n<circle cx=\"300\" cy=\"95\" fill=\"#E8B892\" r=\"24\"></circle><path d=\"M276 92a24 24 0 0 1 48 0z\" fill=\"#3B2A24\"></path><path d=\"M275 125h50l10 100h-70z\" fill=\"#E86F8C\"></path></svg>", "movers": "<svg height=\"100%\" preserveaspectratio=\"xMidYMid slice\" style=\"display:block\" viewbox=\"0 0 400 300\" width=\"100%\"><rect fill=\"#E8F1EA\" height=\"300\" width=\"400\"></rect><rect fill=\"#D3E3D7\" height=\"75\" width=\"400\" y=\"225\"></rect>\n<rect fill=\"#F28C28\" height=\"120\" rx=\"8\" width=\"190\" x=\"40\" y=\"90\"></rect><path d=\"M230 120h60l40 45v45h-100z\" fill=\"#F4B860\"></path>\n<rect fill=\"#D7EEF7\" height=\"32\" rx=\"4\" width=\"40\" x=\"246\" y=\"132\"></rect>\n<circle cx=\"90\" cy=\"215\" fill=\"#2B3A3A\" r=\"22\"></circle><circle cx=\"90\" cy=\"215\" fill=\"#9FB0B0\" r=\"9\"></circle><circle cx=\"280\" cy=\"215\" fill=\"#2B3A3A\" r=\"22\"></circle><circle cx=\"280\" cy=\"215\" fill=\"#9FB0B0\" r=\"9\"></circle>\n<rect fill=\"#D9A86C\" height=\"50\" rx=\"4\" width=\"60\" x=\"70\" y=\"120\"></rect><rect fill=\"#E7C08A\" height=\"40\" rx=\"4\" width=\"55\" x=\"140\" y=\"130\"></rect></svg>", "studio-lrt": "<svg height=\"100%\" preserveaspectratio=\"xMidYMid slice\" style=\"display:block\" viewbox=\"0 0 400 300\" width=\"100%\"><rect fill=\"#E9EEF0\" height=\"300\" width=\"400\"></rect><rect fill=\"#D3C3AE\" height=\"75\" width=\"400\" y=\"225\"></rect>\n<rect fill=\"#CFE0EA\" height=\"150\" width=\"120\" x=\"40\" y=\"30\"></rect><path d=\"M100 30v150M40 105h120\" stroke=\"#fff\" stroke-width=\"5\"></path>\n<rect fill=\"#C9A27A\" height=\"170\" rx=\"4\" width=\"160\" x=\"200\" y=\"60\"></rect><rect fill=\"#E2C6A4\" height=\"146\" rx=\"2\" width=\"66\" x=\"210\" y=\"72\"></rect><rect fill=\"#E2C6A4\" height=\"146\" rx=\"2\" width=\"66\" x=\"284\" y=\"72\"></rect>\n<rect fill=\"#8FB0C4\" height=\"50\" rx=\"6\" width=\"120\" x=\"60\" y=\"190\"></rect><rect fill=\"#A9C5D4\" height=\"18\" rx=\"6\" width=\"100\" x=\"70\" y=\"180\"></rect>\n<rect fill=\"#B9A48C\" height=\"8\" rx=\"4\" width=\"150\" x=\"190\" y=\"245\"></rect></svg>", "laptop": "<svg height=\"100%\" preserveaspectratio=\"xMidYMid slice\" style=\"display:block\" viewbox=\"0 0 400 300\" width=\"100%\"><rect fill=\"#F1EEE8\" height=\"300\" width=\"400\"></rect><rect fill=\"#D8CBB8\" height=\"80\" width=\"400\" y=\"220\"></rect>\n<rect fill=\"#2B3A4A\" height=\"120\" rx=\"6\" width=\"180\" x=\"110\" y=\"60\"></rect><rect fill=\"#7FB7D9\" height=\"100\" rx=\"3\" width=\"160\" x=\"120\" y=\"70\"></rect>\n<path d=\"M80 180h240l20 30H60z\" fill=\"#B9C2C9\"></path></svg>"};
let photos = BUNDLED;
let pending = null;

export function photoSvg(id) {
  if (!photos) return "";
  return photos[id] || photos[ALIAS[id]] || "";
}

export function loadPhotos() {
  if (photos) return Promise.resolve(photos);
  if (pending) return pending;
  pending = fetch("/screens/app/home-en.html")
    .then((res) => res.text())
    .then((html) => {
      const doc = new DOMParser().parseFromString(html, "text/html");
      const found = {};
      for (const [id, needle] of NEEDLES) {
        const title = [...doc.querySelectorAll("div")].find((el) => {
          const own = [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join("");
          return own.includes(needle) && own.length < 120;
        });
        const svg = title?.parentElement?.parentElement?.querySelector("svg");
        if (svg) found[id] = svg.outerHTML;
      }
      photos = found;
      return photos;
    })
    .catch(() => {
      pending = null;
      return {};
    });
  return pending;
}

export function mountSvg(el, id) {
  const html = photoSvg(id);
  if (!html || !el || el.querySelector("svg")) return;
  el.insertAdjacentHTML("afterbegin", html);
  const svg = el.querySelector("svg");
  svg.setAttribute("width", "100%");
  svg.setAttribute("height", "100%");
  svg.setAttribute("preserveAspectRatio", "xMidYMid slice");
  svg.style.display = "block";
}

function swapped(html, id) {
  const holder = document.createElement("div");
  holder.innerHTML = html;
  const svg = holder.querySelector("svg");
  svg.setAttribute("width", "100%");
  svg.setAttribute("height", "100%");
  svg.setAttribute("preserveAspectRatio", "xMidYMid slice");
  svg.style.display = "block";
  svg.dataset.m58Photo = id;
  return svg;
}

export function applyHero(doc, id) {
  const html = photoSvg(id);
  if (!html || !doc) return;
  const hero = doc.querySelector("svg[viewBox='0 0 400 300']");
  if (!hero || hero.dataset.m58Photo === id) return;
  hero.replaceWith(swapped(html, id));
  const outlined = [...doc.querySelectorAll("div")].find((el) => (el.getAttribute("style") || "").includes("outline:2px solid #E02E24") && el.querySelector("svg"));
  const thumb = outlined?.querySelector("svg");
  if (thumb && !thumb.dataset.m58Photo) thumb.replaceWith(swapped(html, id));
  // Each other listing has one drawing of its own. The other thumbnails, the "+3" tile and
  // the "1/6" counter come from the CoolServe template, so keep only this listing's photo.
  const heroBox = doc.querySelector("svg[data-m58-photo]")?.parentElement;
  const strip = heroBox?.nextElementSibling;
  if (strip && strip.children.length > 1 && [...strip.children].some((c) => c.querySelector("svg"))) {
    [...strip.children].forEach((child) => {
      const own = child.querySelector("svg")?.dataset.m58Photo;
      if (!own) child.style.display = "none";
    });
    // One thumbnail stretched across the row crops the drawing, and it repeats the main photo.
    strip.style.display = "none";
  }
  for (const el of doc.querySelectorAll("span,div")) {
    if (el.children.length === 0 && /^\d+\/6$/.test(el.textContent.trim())) el.textContent = "1/1";
  }
}
