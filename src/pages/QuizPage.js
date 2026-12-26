import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowLeft, faArrowRight, faHouse, faRotateRight, faVolumeHigh, faXmark } from "@fortawesome/free-solid-svg-icons";
import AddToList from "../components/AddToList";
import Dashboard from "../components/Dashboard";
import FreeTextQuestion from "../components/FreeTextQuestion";
import Loading from "../components/Loading";
import QuizForm from "../components/QuizForm";
import { playWord } from "../audio";
import { useGlobalContext } from "../context";

function QuizPage() {
  const { status, isLoading, questions, quiz, index, picks, error, canReplay,
    answer, nextQuestion, prevQuestion, replay, exit } = useGlobalContext();

  if (isLoading) return <Loading />;
  if (status === "start")
    return <div className="home"><Dashboard /><QuizForm /></div>;

  const score = picks.filter((p) => p?.correct).length;
  if (status === "end")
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

  const q = questions[index];
  const pick = picks[index];
  const state = (o) =>
    !pick ? "" : o.text === q.correctAnswer ? "right" : o.text === pick.value ? "wrong" : "faded";
  const onKey = (e) => {
    const o = q.answerOptions[Number(e.key) - 1];
    if (o && quiz.format === "mcq") answer(o.text, o.text === q.correctAnswer);
  };

  return (
    <main className="g-card play" onKeyDown={onKey} tabIndex={-1} key={index}
      ref={(el) => el && !el.contains(document.activeElement) && el.focus()}>
      <div className="row-box">
        <span>Question {index + 1} of {questions.length}</span>
        <span>{score} correct</span>
      </div>
      <progress max={questions.length} value={picks.filter(Boolean).length} />
      <h1 className="tile">{q.question}</h1>
      {(q.toEnglish || pick) && (
        <button className="btn listen" onClick={() => playWord(q.word.term, q.lang)}><FontAwesomeIcon icon={faVolumeHigh} /> Listen</button>
      )}
      {quiz.format === "tx" ? (
        <FreeTextQuestion pick={pick} correctAnswer={q.correctAnswer} answer={answer} />
      ) : (
        q.answerOptions.map((o, i) => (
          <button key={o.text} className={`answer ${state(o)}`}
            onClick={() => answer(o.text, o.text === q.correctAnswer)}>
            <kbd>{i + 1}</kbd> {o.text}
            {pick && <small>{o.other}</small>}
          </button>
        ))
      )}
      {pick && <AddToList word={{ ...q.word, lang: q.lang }} />}
      <div className="actions">
        <button className="btn btn-outline-secondary" onClick={exit}><FontAwesomeIcon icon={faXmark} /> Exit</button>
        <button className="btn btn-outline-secondary" onClick={prevQuestion} disabled={!index}><FontAwesomeIcon icon={faArrowLeft} /> Back</button>
        <button className="btn btn-primary" onClick={nextQuestion} disabled={!pick}>
          {index + 1 === questions.length ? "See results" : "Next"} <FontAwesomeIcon icon={faArrowRight} />
        </button>
      </div>
    </main>
  );
}
export default QuizPage;
