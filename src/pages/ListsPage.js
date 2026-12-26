import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faPen, faPlay, faPlus, faTrash, faXmark } from "@fortawesome/free-solid-svg-icons";
import { useState } from "react";
import { ConfirmModal, PromptModal } from "../components/Modal";
import { useGlobalContext } from "../context";
import { loadLists, saveLists } from "../lists";

const Icon = ({ icon, label, ...props }) => (
  <button type="button" className="icon-btn" title={label} aria-label={label} {...props}>
    <FontAwesomeIcon icon={icon} />
  </button>
);

function ListsPage({ goToQuiz }) {
  const { startList } = useGlobalContext();
  const [lists, setLists] = useState(loadLists);
  const [dialog, setDialog] = useState(null); // { type, name }
  const update = (next) => { saveLists(next); setLists(next); };
  const close = () => setDialog(null);
  const taken = (n) => (n !== dialog?.name && lists[n] ? "A list with that name already exists." : "");

  const rename = (to) =>
    update(Object.fromEntries(Object.entries(lists).map(([n, w]) => [n === dialog.name ? to : n, w])));
  const remove = () => {
    const { [dialog.name]: _, ...rest } = lists;
    update(rest);
  };

  return (
    <main className="wide">
      <div className="row-box">
        <h2>My lists</h2>
        <button className="btn btn-primary" onClick={() => setDialog({ type: "new" })}>
          <FontAwesomeIcon icon={faPlus} /> New list
        </button>
      </div>
      {!Object.keys(lists).length && <p>No lists yet. Create one, then bookmark words to fill it.</p>}
      {Object.entries(lists).map(([name, words]) => (
        <section key={name} className="g-card list-card">
          <div className="row-box">
            <details>
              <summary>{name} <span className="badge bg-secondary">{words.length}</span></summary>
            </details>
            <div className="tools">
              <Icon icon={faPlay} label="Practise" disabled={!words.length}
                onClick={() => { startList(words); goToQuiz(); }} />
              <Icon icon={faPen} label="Rename" onClick={() => setDialog({ type: "rename", name })} />
              <Icon icon={faTrash} label="Delete list" onClick={() => setDialog({ type: "delete", name })} />
            </div>
          </div>
          <ul className="results">
            {words.map((w, i) => (
              <li key={i}>
                <span>{w.term}: {w.english}</span>
                <Icon icon={faXmark} label={`Remove ${w.term}`}
                  onClick={() => update({ ...lists, [name]: words.filter((x) => x !== w) })} />
              </li>
            ))}
          </ul>
        </section>
      ))}
      {dialog?.type === "new" && (
        <PromptModal title="New list" action="Create" validate={taken} onClose={close}
          onSubmit={(n) => update({ ...lists, [n]: [] })} />
      )}
      {dialog?.type === "rename" && (
        <PromptModal title="Rename list" action="Rename" initial={dialog.name} validate={taken}
          onSubmit={rename} onClose={close} />
      )}
      {dialog?.type === "delete" && (
        <ConfirmModal title="Delete list?" message={`“${dialog.name}” will be removed.`}
          action="Delete" onConfirm={remove} onClose={close} />
      )}
    </main>
  );
}
export default ListsPage;
