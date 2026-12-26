const base = process.env.PUBLIC_URL;

export const filePath = (lang, level, sub) =>
  `${lang}/level${level}/${lang === "kr" ? `${level}-` : ""}${sub}.csv`;

export const loadSubs = async (lang, level) => {
  try {
    const names = await (await fetch(`${base}/data/${lang}/level${level}`, {
      headers: { Accept: "application/json" }, // asks the dev server for a file list
    })).json();
    return names
      .map((n) => n.replace(/\.csv$/, ""))
      .map((n) => (lang === "kr" ? n.split("-")[1] : n))
      .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
  } catch {
    return [];
  }
};

// word,english  (either field may be "quoted, with commas")
export const parseLine = (line) => {
  const m = line.match(/^\s*("(?:[^"]|"")*"|[^,"]*),(.*)$/);
  if (!m) return null;
  const [term, english] = [m[1], m[2]].map((s) =>
    s.trim().replace(/^"(.*)"$/, "$1").replace(/""/g, '"').trim()
  );
  return term && english ? { term, english } : null;
};

// picked: ["level:sub", ...]
export const loadWords = async (lang, picked) => {
  const words = [];
  const problems = [];
  for (const key of picked) {
    const [level, sub] = key.split(":");
    const file = filePath(lang, level, sub);
    const res = await fetch(`${base}/data/${file}`, { cache: "no-store" });
    const text = (await res.text()).replace(/^\uFEFF/, "");
    if (!res.ok || text.trimStart().startsWith("<")) {
      problems.push(`${file}: file not found`);
      continue;
    }
    text.split(/\r?\n/).forEach((raw, i) => {
      if (!raw.trim()) return;
      const word = parseLine(raw);
      if (word) words.push({ ...word, lang, file, line: i + 1 });
      else problems.push(`${file}, line ${i + 1}: expected "word,English" but found "${raw}"`);
    });
  }
  if (problems.length) throw new Error(problems.join("\n"));
  return words;
};
