import "./Dashboard.css";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faFire } from "@fortawesome/free-solid-svg-icons";
import { useState } from "react";
import { useGlobalContext } from "../../context/QuizContext";
import { day, dueWords, load, save, streak } from "../../services/progress";

const Dashboard = () => {
  const { startReview } = useGlobalContext();
  const [p, setP] = useState(load);
  const done = p.days[day()] || 0;
  const due = dueWords(p).length;
  const n = streak(p);

  const changeGoal = (e) => {
    const next = { ...p, goal: Number(e.target.value) };
    if (done >= next.goal) next.met = { ...p.met, [day()]: true };
    save(next);
    setP(next);
  };

  return (
    <section className="g-card dash">
      <h2><FontAwesomeIcon icon={faFire} className="flame" /> {n ? `${n}-day streak` : "Start your streak today"}</h2>
      <ol className="stamps">
        {[-6, -5, -4, -3, -2, -1, 0].map((o) => (
          <li key={o} className={p.met[day(o)] ? "stamp met" : "stamp"}
            aria-label={`${day(o)}: goal ${p.met[day(o)] ? "met" : "not met"}`}>
            {new Date(`${day(o)}T12:00`).toLocaleDateString("en", { weekday: "short" })}
          </li>
        ))}
      </ol>
      <progress max={p.goal} value={Math.min(done, p.goal)} />
      <div className="row-box">
        <span>{done} of {p.goal} correct today</span>
        <label>
          Daily goal{" "}
          <select value={p.goal} onChange={changeGoal}>
            {[5, 10, 20, 30].map((g) => <option key={g}>{g}</option>)}
          </select>
        </label>
      </div>
      <button className="btn btn-warning start-btn w-100" onClick={startReview} disabled={!due}>
        {due ? `Review ${due} missed word${due > 1 ? "s" : ""}` : "No words to review"}
      </button>
    </section>
  );
};

export default Dashboard;
