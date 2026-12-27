import "./WordTable.css";
import { faAngleLeft, faAngleRight, faAnglesLeft, faAnglesRight, faPen, faTrash, faVolumeHigh } from "@fortawesome/free-solid-svg-icons";
import { useState } from "react";
import AddToList from "../AddToList";
import IconButton from "../IconButton";
import { playWord } from "../../services/audio";

// onSave resolves to true when the file was written
const WordTable = ({ rows, search, setSearch, page, setPage, size, setSize, onSave: save, onDelete }) => {
  const [editing, setEditing] = useState(null);
  const onSave = async (row, next) => {
    if (await save(row, next)) setEditing(null);
  };

  // search covers every loaded word; pagination applies to the matches
  const matches = rows.filter((r) =>
    `${r.term} ${r.english}`.toLowerCase().includes(search.trim().toLowerCase()));
  const pages = Math.max(1, Math.ceil(matches.length / size));
  const current = Math.min(page, pages - 1);
  const nav = (icon, label, to) => (
    <IconButton icon={icon} label={label} onClick={() => setPage(to)}
      disabled={to === current || to < 0 || to >= pages} />
  );

  const field = (key) => (
    <input className="form-control" aria-label={key} value={editing[key]}
      onChange={(e) => setEditing({ ...editing, [key]: e.target.value })} />
  );

  return (
    <section className="g-card word-table">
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
                    onClick={() => onSave(r, { term: editing.term.trim(), english: editing.english.trim() })}>Save</button>
                  <button className="btn" onClick={() => setEditing(null)}>Cancel</button>
                </td>
              </tr>
            ) : (
              <tr key={`${r.file}:${r.line}`}>
                <td>{r.term}</td>
                <td>{r.english}</td>
                <td>
                  <IconButton icon={faVolumeHigh} label={`Read ${r.term}`} onClick={() => playWord(r.term, r.lang)} />
                  <AddToList word={r} />
                  <IconButton icon={faPen} label="Edit" onClick={() => setEditing({ row: r, term: r.term, english: r.english })} />
                  <IconButton icon={faTrash} label="Delete" onClick={() => onDelete(r)} />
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
  );
};
export default WordTable;
