import "./ListCard.css";
import { faPen, faPlay, faTrash, faXmark } from "@fortawesome/free-solid-svg-icons";
import IconButton from "../IconButton";

const ListCard = ({ name, words, onPractise, onRename, onDelete, onRemove }) => (
  <section className="g-card list-card">
    <div className="row-box">
      <details>
        <summary>{name} <span className="badge bg-secondary">{words.length}</span></summary>
      </details>
      <div className="tools">
        <IconButton icon={faPlay} label="Practise" disabled={!words.length}
          onClick={onPractise} />
        <IconButton icon={faPen} label="Rename" onClick={onRename} />
        <IconButton icon={faTrash} label="Delete list" onClick={onDelete} />
      </div>
    </div>
    <ul className="results">
      {words.map((w, i) => (
        <li key={i}>
          <span>{w.term}: {w.english}</span>
          <IconButton icon={faXmark} label={`Remove ${w.term}`}
            onClick={() => onRemove(w)} />
        </li>
      ))}
    </ul>
  </section>
);
export default ListCard;
