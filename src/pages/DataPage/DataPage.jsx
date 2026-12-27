import "./DataPage.css";
import { useEffect, useState } from "react";
import LevelPicker from "../../components/LevelPicker";
import ScrollToTop from "../../components/ScrollToTop";
import WordTable from "../../components/WordTable";
import { LANGUAGE_OPTIONS } from "../../constants";
import { loadWords } from "../../services/data";
import { forgetFolder, writeRow } from "../../services/folder";
import { ConfirmModal } from "../../components/Modal";

// saving a CSV makes the dev server reload the page, so remember the view
const saved = () => JSON.parse(sessionStorage.getItem("data") || "{}");

function DataPage() {
  const [language, setLanguage] = useState(saved().language || "");
  const [picked, setPicked] = useState(saved().picked || []);
  const [rows, setRows] = useState([]);
  const [search, setSearch] = useState(saved().search || "");
  const [page, setPage] = useState(saved().page || 0);
  const [size, setSize] = useState(saved().size || 25);
  const [error, setError] = useState("");
  const [doomed, setDoomed] = useState(null);

  const show = async () => {
    setError("");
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
      setError("");
      return true;
    } catch (e) {
      if (e.name === "NotFoundError") {
        await forgetFolder();
        setError("File not found. Try again and choose your project's public/data folder.");
      } else setError(e.message);
    }
  };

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
        <WordTable rows={rows} search={search} setSearch={setSearch} page={page} setPage={setPage}
          size={size} setSize={setSize} onSave={change} onDelete={setDoomed} />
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
