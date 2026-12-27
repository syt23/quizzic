import "./Modal.css";
import { useEffect, useRef, useState } from "react";

export const Modal = ({ title, onClose, children }) => {
  const ref = useRef(null);
  useEffect(() => { ref.current.showModal(); }, []);
  return (
    <dialog ref={ref} className="dialog" onClose={onClose} aria-label={title}>
      <h3>{title}</h3>
      {children}
    </dialog>
  );
};

// validate(name) returns an error message, or "" when the name is fine
export const PromptModal = ({ title, initial = "", action, validate, onSubmit, onClose }) => {
  const [value, setValue] = useState(initial);
  const [error, setError] = useState("");
  const submit = (e) => {
    e.preventDefault();
    const name = value.trim();
    const problem = !name ? "Enter a name." : validate?.(name);
    if (problem) return setError(problem);
    onSubmit(name);
    onClose();
  };
  return (
    <Modal title={title} onClose={onClose}>
      <form onSubmit={submit}>
        <input className="form-control" aria-label="Name" autoFocus value={value}
          onChange={(e) => setValue(e.target.value)} />
        {error && <p className="error" role="alert">{error}</p>}
        <div className="actions">
          <button type="button" className="btn btn-outline-secondary" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary">{action}</button>
        </div>
      </form>
    </Modal>
  );
};

export const ConfirmModal = ({ title, message, action, onConfirm, onClose }) => (
  <Modal title={title} onClose={onClose}>
    <p>{message}</p>
    <div className="actions">
      <button type="button" className="btn btn-outline-secondary" onClick={onClose}>Cancel</button>
      <button type="button" className="btn btn-danger" onClick={() => { onConfirm(); onClose(); }}>{action}</button>
    </div>
  </Modal>
);
