import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faAngleLeft, faAngleRight, faAnglesLeft, faAnglesRight, faPen, faTrash, faVolumeHigh } from "@fortawesome/free-solid-svg-icons";
import { useEffect, useState } from "react";
import AddToList from "../components/AddToList";
import LevelPicker from "../components/LevelPicker";
import ScrollToTop from "../components/ScrollToTop";
import { LANGUAGE_OPTIONS } from "../constants";
import { loadWords } from "../data";
import { playWord } from "../audio";
import { forgetFolder, writeRow } from "../folder";
import { ConfirmModal } from "../components/Modal";

// saving a CSV makes the dev server reload the page, so remember the view
const saved = () => JSON.parse(sessionStorage.getItem("data") || "{}");

function DataPage() {
  const [language, setLanguage] = useState(saved().language || "");
  const [picked, setPicked] = useState(saved().picked || []);
  const [rows, setRows] = useState([]);
  const [editing, setEditing] = useState(null);
  const [search, setSearch] = useState(saved().search || "");
  const [page, setPage] = useState(saved().page || 0);
  const [size, setSize] = useState(saved().size || 25);
  const [error, setError] = useState("");
  const [doomed, setDoomed] = useState(null);

  const show = async () => {
    setError("");
    setEditing(null);
    try {
      setRows(await loadWords(language, picked));
    } catch (e) {
      setRows([]);
      setError(e.message);
    }
  };
  useEffect(() => {
    sessionStorage.setItem("data", JSON.stringify({ language, picked, search, page, size }));
  }, [language, picked, search, page, size]);

  // search covers every loaded word; pagination applies to the matches
  const matches = rows.filter((r) =>
    `${r.term} ${r.english}`.toLowerCase().includes(search.trim().toLowerCase()));
  const pages = Math.max(1, Math.ceil(matches.length / size));
  const current = Math.min(page, pages - 1);
  const nav = (icon, label, to) => (
    <button type="button" className="icon-btn" title={label} aria-label={label}
      disabled={to === current || to < 0 || to >= pages} onClick={() => setPage(to)}>
      <FontAwesomeIcon icon={icon} />
    </button>
  );

  useEffect(() => {
    if (picked.length) show();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const change = async (row, next) => {
    try {
      await writeRow(row, next);
      setRows((all) =>
        next
          ? all.map((r) => (r === row ? { ...r, ...next } : r))
          : all.filter((r) => r !== row).map((r) =>
              r.file === row.file && r.line > row.line ? { ...r, line: r.line - 1 } : r)
      );
      setEditing(null);
      setError("");
    } catch (e) {
      if (e.name === "NotFoundError") {
        await forgetFolder();
        setError("File not found. Try again and choose your project's public/data folder.");
      } else setError(e.message);
    }
  };

  const field = (key) => (
    <input className="form-control" aria-label={key} value={editing[key]}
      onChange={(e) => setEditing({ ...editing, [key]: e.target.value })} />
  );

  return (
    <main className="wide">
      <section className="g-card">
        <h2>Words</h2>
        <select className="form-select" aria-label="Language" value={language}
          onChange={(e) => { setLanguage(e.target.value); setPicked([]); setRows([]); }}>
          <option value="">Select a language</option>
          {LANGUAGE_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
        <LevelPicker language={language} picked={picked} onChange={setPicked} />
        <button className="btn btn-primary start-btn w-100" onClick={() => { setPage(0); show(); }} disabled={!picked.length}>Show words</button>
      </section>
      {error && <p className="error" role="alert">{error}</p>}
      {rows.length > 0 && (
        <section className="g-card">
          <input className="form-control" placeholder="Search words" value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(0); }} />
          <table className="table">
            <tbody>
              {matches.slice(current * size, (current + 1) * size).map((r) =>
                editing?.row === r ? (
                  <tr key={`${r.file}:${r.line}`}>
                    <td>{field("term")}</td>
                    <td>{field("english")}</td>
                    <td>
                      <button className="btn btn-primary" disabled={!editing.term.trim() || !editing.english.trim()}
                        onClick={() => change(r, { term: editing.term.trim(), english: editing.english.trim() })}>Save</button>
                      <button className="btn" onClick={() => setEditing(null)}>Cancel</button>
                    </td>
                  </tr>
                ) : (
                  <tr key={`${r.file}:${r.line}`}>
                    <td>{r.term}</td>
                    <td>{r.english}</td>
                    <td>
                      <button type="button" className="icon-btn" title="Read aloud" aria-label={`Read ${r.term}`}
                        onClick={() => playWord(r.term, r.lang)}><FontAwesomeIcon icon={faVolumeHigh} /></button>
                      <AddToList word={r} />
                      <button className="icon-btn" title="Edit" aria-label="Edit" onClick={() => setEditing({ row: r, term: r.term, english: r.english })}><FontAwesomeIcon icon={faPen} /></button>
                      <button className="icon-btn" title="Delete" aria-label="Delete" onClick={() => setDoomed(r)}><FontAwesomeIcon icon={faTrash} /></button>
                    </td>
                  </tr>
                )
              )}
            </tbody>
          </table>
          <div className="pager">
            <label>
              Rows per page{" "}
              <select value={size} onChange={(e) => { setSize(Number(e.target.value)); setPage(0); }}>
                {[10, 25, 50, 100].map((n) => <option key={n}>{n}</option>)}
              </select>
            </label>
            <span>{matches.length} words · page {current + 1} of {pages}</span>
            <span>
              {nav(faAnglesLeft, "First page", 0)}
              {nav(faAngleLeft, "Previous page", current - 1)}
              {nav(faAngleRight, "Next page", current + 1)}
              {nav(faAnglesRight, "Last page", pages - 1)}
            </span>
          </div>
        </section>
      )}
      {doomed && (
        <ConfirmModal title="Delete word?" message={`“${doomed.term}” will be removed from ${doomed.file}.`}
          action="Delete" onConfirm={() => change(doomed, null)} onClose={() => setDoomed(null)} />
      )}
      <ScrollToTop />
    </main>
  );
}
export default DataPage;
