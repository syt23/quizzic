import { useState } from "react";
import { useGlobalContext } from "../context";
import { loadLists, saveLists } from "../lists";

function ListsPage({ goToQuiz }) {
  const { startList } = useGlobalContext();
  const [lists, setLists] = useState(loadLists);
  const update = (next) => { saveLists(next); setLists(next); };

  const [newName, setNewName] = useState("");
  const create = (e) => {
    e.preventDefault();
    const name = newName.trim();
    if (!name) return;
    if (lists[name]) return window.alert("A list with that name already exists.");
    update({ ...lists, [name]: [] });
    setNewName("");
  };

  const rename = (name) => {
    const to = window.prompt("New name", name)?.trim();
    if (!to || to === name) return;
    if (lists[to]) return window.alert("A list with that name already exists.");
    update(Object.fromEntries(Object.entries(lists).map(([n, w]) => [n === name ? to : n, w])));
  };
  const remove = (name) => {
    if (!window.confirm(`Delete the list "${name}"?`)) return;
    const { [name]: _, ...rest } = lists;
    update(rest);
  };

  return (
    <main className="wide">
      <form className="create" onSubmit={create}>
        <input className="form-control" aria-label="New list name" placeholder="New list name"
          value={newName} onChange={(e) => setNewName(e.target.value)} />
        <button className="btn btn-primary" disabled={!newName.trim()}>Create list</button>
      </form>
      {!Object.keys(lists).length && <p>No lists yet. Use "Add to list" on a quiz question or the Data page.</p>}
      {Object.entries(lists).map(([name, words]) => (
        <details key={name} className="g-card">
          <summary>{name} ({words.length})</summary>
          <button className="btn" disabled={!words.length} onClick={() => { startList(words); goToQuiz(); }}>Practise</button>
          <button className="btn" onClick={() => rename(name)}>Rename</button>
          <button className="btn" onClick={() => remove(name)}>Delete list</button>
          <ul className="results">
            {words.map((w, i) => (
              <li key={i}>
                <span>{w.term}: {w.english}</span>
                <button className="btn" onClick={() => update({ ...lists, [name]: words.filter((x) => x !== w) })}>Remove</button>
              </li>
            ))}
          </ul>
        </details>
      ))}
    </main>
  );
}
export default ListsPage;
