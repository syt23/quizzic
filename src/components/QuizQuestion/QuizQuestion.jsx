import "./QuizQuestion.css";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowLeft, faArrowRight, faVolumeHigh, faXmark } from "@fortawesome/free-solid-svg-icons";
import AddToList from "../AddToList";
import FreeTextQuestion from "../FreeTextQuestion";
import { playWord } from "../../services/audio";
import { useGlobalContext } from "../../context/QuizContext";

const QuizQuestion = () => {
  const { questions, quiz, index, picks, answer, nextQuestion, prevQuestion, exit } = useGlobalContext();
  const score = picks.filter((p) => p?.correct).length;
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
};
export default QuizQuestion;
