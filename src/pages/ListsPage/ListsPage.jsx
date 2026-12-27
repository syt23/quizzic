import "./ListsPage.css";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faPlus } from "@fortawesome/free-solid-svg-icons";
import { useState } from "react";
import ListCard from "../../components/ListCard";
import { ConfirmModal, PromptModal } from "../../components/Modal";
import { useGlobalContext } from "../../context/QuizContext";
import { loadLists, saveLists } from "../../services/lists";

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
      <div className="row-box lists-head">
        <h2>My lists</h2>
        <button className="btn btn-primary" onClick={() => setDialog({ type: "new" })}>
          <FontAwesomeIcon icon={faPlus} /> New list
        </button>
      </div>
      {!Object.keys(lists).length && <p>No lists yet. Create one, then bookmark words to fill it.</p>}
      {Object.entries(lists).map(([name, words]) => (
        <ListCard key={name} name={name} words={words}
          onPractise={() => { startList(words); goToQuiz(); }}
          onRename={() => setDialog({ type: "rename", name })}
          onDelete={() => setDialog({ type: "delete", name })}
          onRemove={(w) => update({ ...lists, [name]: words.filter((x) => x !== w) })} />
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
