import "./ResultScreen.css";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faHouse, faRotateRight } from "@fortawesome/free-solid-svg-icons";
import AddToList from "../AddToList";
import { useGlobalContext } from "../../context/QuizContext";

const ResultScreen = () => {
  const { questions, picks, error, canReplay, replay, exit } = useGlobalContext();
  const score = picks.filter((p) => p?.correct).length;
  return (
    <main className="g-card play">
      <h1>{score === questions.length ? "완벽해요! 太棒了!" : "Quiz finished"}</h1>
      <p className="score">{score} / {questions.length}</p>
      {error && <p className="error">{error}</p>}
      <ul className="results">
        {questions.map((q, i) => (
          <li key={i} className={picks[i]?.correct ? "ok" : "miss"}>
            <span>{picks[i]?.correct ? "✓" : "✗"} {q.word.term}: {q.word.english}</span>
            <AddToList word={{ ...q.word, lang: q.lang }} />
          </li>
        ))}
      </ul>
      {canReplay && (
        <button className="btn btn-primary start-btn w-100" onClick={replay}><FontAwesomeIcon icon={faRotateRight} /> Replay with same settings</button>
      )}
      <button className="btn btn-outline-secondary exit-btn w-100" onClick={exit}><FontAwesomeIcon icon={faHouse} /> Back to home</button>
    </main>
  );
};
export default ResultScreen;
