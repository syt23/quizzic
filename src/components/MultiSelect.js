import { faSquareCheck } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useState } from "react";

// groups: [{ title?, options: [{ value, label }] }]
const MultiSelect = ({
  label,
  groups,
  selected,
  onChange,
  empty = "No options found",
}) => {
  const [open, setOpen] = useState(false);
  const all = groups.flatMap((g) => g.options);
  const chosen = all.filter((o) => selected.includes(o.value));
  const set = (values, on) =>
    onChange(
      on
        ? [...new Set([...selected, ...values])]
        : selected.filter((v) => !values.includes(v)),
    );
  const chip = (o) => {
    const on = selected.includes(o.value);
    return (
      <button
        type="button"
        key={o.value}
        aria-pressed={on}
        className={`chip ${on ? "on" : ""}`}
        onClick={() => set([o.value], !on)}
      >
        {o.label}
      </button>
    );
  };

  return (
    <div
      className="multi"
      onKeyDown={(e) => e.key === "Escape" && setOpen(false)}
    >
      <button
        type="button"
        className="multi-toggle"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        <b>{label}</b>
        <span>
          {!chosen.length
            ? "None selected"
            : chosen.length <= 4
              ? chosen.map((o) => o.label).join(", ")
              : `${chosen.length} selected`}{" "}
          {open ? "▲" : "▼"}
        </span>
      </button>
      {open && (
        <div className="multi-panel">
          {!all.length && <p>{empty}</p>}
          {all.length > 0 && (
            <div>
              <button
                type="button"
                className="btn btn-link"
                onClick={() =>
                  set(
                    all.map((o) => o.value),
                    true,
                  )
                }
              >
                Select all
              </button>
              <button
                type="button"
                className="btn btn-link"
                onClick={() => onChange([])}
              >
                Clear
              </button>
            </div>
          )}
          {groups.map((g, i) => (
            <div key={g.title || i}>
              {g.title && (
                <button
                  type="button"
                  className="btn btn-link group"
                  onClick={() =>
                    set(
                      g.options.map((o) => o.value),
                      !g.options.every((o) => selected.includes(o.value)),
                    )
                  }
                >
                  <span>{g.title}</span> &nbsp;
                  <FontAwesomeIcon icon={faSquareCheck} />
                </button>
              )}
              <div className="chips">{g.options.map(chip)}</div>
            </div>
          ))}
          <button
            type="button"
            className="btn btn-primary w-100"
            onClick={() => setOpen(false)}
          >
            Done
          </button>
        </div>
      )}
    </div>
  );
};
export default MultiSelect;
