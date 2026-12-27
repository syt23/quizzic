import "./FreeTextQuestion.css";
import { useState } from "react";

const clean = (s) => s.normalize("NFC").trim().toLowerCase().replace(/[.!?。]+$/, "");

const FreeTextQuestion = ({ pick, correctAnswer, answer }) => {
  const [text, setText] = useState(pick?.value ?? "");
  const submit = (e) => {
    e.preventDefault();
    if (pick || !text.trim()) return;
    const ok = [correctAnswer, ...correctAnswer.split(/[;/]/)].map(clean).includes(clean(text));
    answer(text, ok);
  };
  return (
    <form className="free-text" onSubmit={submit}>
      <input className="form-control" aria-label="Your answer" autoFocus value={text}
        readOnly={!!pick} onChange={(e) => setText(e.target.value)} />
      {!pick && <button className="btn btn-primary start-btn w-100">Check answer</button>}
      {pick && (
        <p className={`answer ${pick.correct ? "right" : "wrong"}`}>
          {pick.correct ? "Correct: " : "The answer is "}{correctAnswer}
        </p>
      )}
    </form>
  );
};
export default FreeTextQuestion;
