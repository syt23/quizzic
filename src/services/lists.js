const KEY = "quizzic.lists";
const TIME = "quizzic.lists.updated";
let fileOk = false;

export const loadLists = () => {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || {};
  } catch {
    return {};
  }
};
const writeFile = (lists, updated) =>
  fetch("/api/lists", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ updated, lists }),
  }).catch((e) => console.warn("Could not write lists.json", e));

export const saveLists = (lists) => {
  const now = Date.now();
  localStorage.setItem(KEY, JSON.stringify(lists));
  localStorage.setItem(TIME, now);
  if (fileOk) writeFile(lists, now);
};

// run once at startup: whichever of lists.json and the browser is newer wins
export const syncLists = async () => {
  try {
    const res = await fetch("/api/lists", { headers: { Accept: "application/json" } });
    if (!res.ok) throw new Error(await res.text());
    const file = await res.json();
    const updated = Number(localStorage.getItem(TIME)) || 0;
    fileOk = true;
    if (file.lists && file.updated >= updated) {
      localStorage.setItem(KEY, JSON.stringify(file.lists));
      localStorage.setItem(TIME, file.updated);
    } else saveLists(loadLists());
  } catch (e) {
    console.warn("lists.json unavailable, using browser storage only", e);
  }
};

export const addToList = (name, { lang, term, english }) => {
  const lists = loadLists();
  const words = lists[name] || [];
  if (!words.some((w) => w.lang === lang && w.term === term && w.english === english))
    lists[name] = [...words, { lang, term, english }];
  saveLists(lists);
};
