const KEY = "malaysia58.v1";

export const DEFAULT_PHONE = "012-345 6789";
export const DEFAULT_NAME = "Aiman";

function blank() {
  return {
    lang: "en",
    layout: "auto",
    user: null,
    words: "",
    draft: null,
    fieldEdits: {},
    listings: [],
    edits: {},
    credits: 3,
    boosts: [],
    bookings: [],
    saved: [],
    feedTab: "recommended",
    messages: [],
    communityPosts: [],
    photo: null,
  };
}

export const state = blank();

export function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return;
    const data = JSON.parse(raw);
    Object.assign(state, blank(), data);
  } catch {
    /* keep defaults */
  }
}

export function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    const photo = state.photo;
    state.photo = null;
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      state.photo = photo;
    }
  }
}

export function resetData() {
  const lang = state.lang;
  const layout = state.layout;
  Object.assign(state, blank(), { lang, layout });
  save();
}

export function ensureDemoUser() {
  if (!state.user) {
    state.user = { name: DEFAULT_NAME, phone: DEFAULT_PHONE, business: false, demo: true };
    save();
  }
  return state.user;
}
