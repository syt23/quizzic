import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faPen, faTrash } from "@fortawesome/free-solid-svg-icons";
import { useEffect, useState } from "react";
import AddToList from "../components/AddToList";
import LevelPicker from "../components/LevelPicker";
import ScrollToTop from "../components/ScrollToTop";
import { LANGUAGE_OPTIONS } from "../constants";
import { loadWords } from "../data";
import { forgetFolder, writeRow } from "../folder";
import { ConfirmModal } from "../components/Modal";

// saving a CSV makes the dev server reload the page, so remember the view
const saved = () => JSON.parse(sessionStorage.getItem("data") || "{}");

function DataPage() {
  const [language, setLanguage] = useState(saved().language || "");
  const [picked, setPicked] = useState(saved().picked || []);
  const [rows, setRows] = useState([]);
  const [editing, setEditing] = useState(null);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [doomed, setDoomed] = useState(null);

  const show = async () => {
    setError("");
    setEditing(null);
    sessionStorage.setItem("data", JSON.stringify({ language, picked }));
    try {
      setRows(await loadWords(language, picked));
    } catch (e) {
      setRows([]);
      setError(e.message);
    }
  };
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
        <button className="btn btn-primary start-btn w-100" onClick={show} disabled={!picked.length}>Show words</button>
      </section>
      {error && <p className="error" role="alert">{error}</p>}
      {rows.length > 0 && (
        <section className="g-card">
          <input className="form-control" placeholder="Search words" value={search}
            onChange={(e) => setSearch(e.target.value)} />
          <table className="table">
            <tbody>
              {rows.filter((r) => `${r.term} ${r.english}`.toLowerCase().includes(search.toLowerCase())).map((r) =>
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
                      <AddToList word={r} />
                      <button className="icon-btn" title="Edit" aria-label="Edit" onClick={() => setEditing({ row: r, term: r.term, english: r.english })}><FontAwesomeIcon icon={faPen} /></button>
                      <button className="icon-btn" title="Delete" aria-label="Delete" onClick={() => setDoomed(r)}><FontAwesomeIcon icon={faTrash} /></button>
                    </td>
                  </tr>
                )
              )}
            </tbody>
          </table>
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
