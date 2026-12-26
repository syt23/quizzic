import { parseLine } from "./data";

// remembers the chosen public/data folder, even across page reloads
const store = (mode, run) =>
  new Promise((resolve, reject) => {
    const open = indexedDB.open("quizzic", 1);
    open.onupgradeneeded = () => open.result.createObjectStore("kv");
    open.onerror = () => reject(open.error);
    open.onsuccess = () => {
      const req = run(open.result.transaction("kv", mode).objectStore("kv"));
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    };
  });

const getFolder = async () => {
  if (!window.showDirectoryPicker) throw new Error("Editing files needs Chrome or Edge on a computer.");
  const saved = await store("readonly", (s) => s.get("dir"));
  if (saved && (await saved.requestPermission({ mode: "readwrite" })) === "granted") return saved;
  const dir = await window.showDirectoryPicker({ mode: "readwrite" });
  await store("readwrite", (s) => s.put(dir, "dir"));
  return dir;
};
export const forgetFolder = () => store("readwrite", (s) => s.delete("dir"));

const quote = (s) => (/[",]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s);

// next = {term, english} to edit, or null to delete
export const writeRow = async (row, next) => {
  let dir = await getFolder();
  const parts = row.file.split("/");
  const name = parts.pop();
  for (const p of parts) dir = await dir.getDirectoryHandle(p);
  const handle = await dir.getFileHandle(name);
  const text = await (await handle.getFile()).text();
  const eol = text.includes("\r\n") ? "\r\n" : "\n";
  const lines = text.split(/\r?\n/);
  const current = parseLine(lines[row.line - 1]?.replace(/^\uFEFF/, "") ?? "");
  if (current?.term !== row.term || current?.english !== row.english)
    throw new Error(`${row.file} changed since it was loaded. Load the words again.`);
  if (next) lines[row.line - 1] = `${quote(next.term)},${quote(next.english)}`;
  else lines.splice(row.line - 1, 1);
  const out = await handle.createWritable();
  await out.write(lines.join(eol));
  await out.close();
};
