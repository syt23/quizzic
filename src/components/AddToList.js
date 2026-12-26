import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faBookmark, faCheck, faPlus } from "@fortawesome/free-solid-svg-icons";
import { useState } from "react";
import { addToList, loadLists } from "../lists";
import { Modal, PromptModal } from "./Modal";

const AddToList = ({ word }) => {
  const [view, setView] = useState("");
  const [added, setAdded] = useState(false);
  const add = (name) => { addToList(name, word); setAdded(true); setView(""); };
  const lists = loadLists();
  return (
    <>
      <button type="button" className={`icon-btn ${added ? "done" : ""}`} title="Add to list"
        aria-label={`Add ${word.term} to list`} onClick={() => setView("pick")}>
        <FontAwesomeIcon icon={added ? faCheck : faBookmark} />
      </button>
      {view === "pick" && (
        <Modal title={`Add “${word.term}” to`} onClose={() => setView((v) => (v === "pick" ? "" : v))}>
          {Object.keys(lists).map((n) => (
            <button type="button" key={n} className="answer" onClick={() => add(n)}>{n}</button>
          ))}
          <div className="actions">
            <button type="button" className="btn btn-outline-secondary" onClick={() => setView("")}>Cancel</button>
            <button type="button" className="btn btn-primary" onClick={() => setView("new")}>
              <FontAwesomeIcon icon={faPlus} /> New list
            </button>
          </div>
        </Modal>
      )}
      {view === "new" && (
        <PromptModal title="New list" action="Create and add" onSubmit={add} onClose={() => setView("")}
          validate={(n) => (lists[n] ? "A list with that name already exists." : "")} />
      )}
    </>
  );
};
export default AddToList;
