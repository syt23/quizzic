const KEY = "quizzic.progress";
const GAPS = [0, 1, 3, 7, 14]; // days until a missed word returns

export const day = (offset = 0) => {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return d.toLocaleDateString("en-CA"); // local YYYY-MM-DD
};
export const load = () => {
  const empty = { goal: 10, days: {}, met: {}, review: {} };
  try {
    return { ...empty, ...JSON.parse(localStorage.getItem(KEY)) };
  } catch {
    return empty;
  }
};
let fileOk = false; // only write once the file has been read successfully
const writeFile = (p) =>
  fetch("/api/progress", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(p),
  }).catch((e) => console.warn("Could not write progress.json", e));

// run once at startup: merge progress.json with what this browser has
export const syncProgress = async () => {
  try {
    const res = await fetch("/api/progress", { headers: { Accept: "application/json" } });
    if (!res.ok) throw new Error(await res.text());
    const file = await res.json();
    const local = load();
    const newer = (file.updated || 0) >= (local.updated || 0) ? { ...local, ...file } : local;
    const days = { ...local.days };
    Object.entries(file.days || {}).forEach(([d, n]) => (days[d] = Math.max(n, days[d] || 0)));
    const merged = { ...newer, days, met: { ...local.met, ...file.met } };
    localStorage.setItem(KEY, JSON.stringify(merged));
    fileOk = true;
    await writeFile(merged);
  } catch (e) {
    console.warn("progress.json unavailable, using browser storage only", e);
  }
};

export const save = (p) => {
  p.updated = Date.now();
  if (fileOk) writeFile(p);
  try {
    localStorage.setItem(KEY, JSON.stringify(p));
  } catch (e) {
    console.warn("Could not save progress", e);
  }
};
export const record = (q, correct) => {
  const p = load();
  const today = day();
  if (correct) p.days[today] = (p.days[today] || 0) + 1;
  if ((p.days[today] || 0) >= p.goal) p.met[today] = true;
  const id = [q.lang, q.toEnglish, q.word.term, q.word.english].join("|");
  const old = p.review[id];
  if (!correct) p.review[id] = { ...q, box: 0, due: today };
  else if (old && old.due <= today) {
    const box = old.box + 1;
    if (box >= GAPS.length) delete p.review[id];
    else p.review[id] = { ...old, box, due: day(GAPS[box]) };
  }
  save(p);
};
export const dueWords = (p) => Object.values(p.review).filter((r) => r.due <= day());
export const streak = (p) => {
  let i = p.met[day()] ? 0 : -1; // today still open: count up to yesterday
  let n = 0;
  while (p.met[day(i - n)]) n++;
  return n;
};
export const speak = (text, lang) => {
  if (!window.speechSynthesis) return;
  const u = new SpeechSynthesisUtterance(text);
  u.lang = lang === "cn" ? "zh-CN" : "ko-KR";
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(u);
};
