import { useState } from "react";
import { addToList, loadLists } from "../lists";

const AddToList = ({ word }) => {
  const [added, setAdded] = useState("");
  const choose = (e) => {
    let name = e.target.value;
    if (name === "+") name = window.prompt("Name of the new list")?.trim();
    if (!name) return;
    addToList(name, word);
    setAdded(name);
  };
  return (
    <select className="form-select add-list" aria-label="Add to list" value="" onChange={choose}>
      <option value="">{added ? `Added to ${added}` : "Add to list"}</option>
      {Object.keys(loadLists()).map((n) => <option key={n}>{n}</option>)}
      <option value="+">New list…</option>
    </select>
  );
};
export default AddToList;
