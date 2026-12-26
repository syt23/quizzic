import { useState } from "react";

const clean = (s) => s.normalize("NFC").trim().toLowerCase().replace(/[.!?。]+$/, "");

const FreeTextQuestion = ({ answered, correctAnswer, checkAnswer }) => {
  const [answer, setAnswer] = useState("");
  // "big; large" or "big / large" accepts either one
  const correct = [correctAnswer, ...correctAnswer.split(/[;/]/)]
    .map(clean)
    .includes(clean(answer));

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!answered && answer.trim()) checkAnswer(correct);
  };

  return (
    <form onSubmit={handleSubmit}>
      <input className="form-control" aria-label="Your answer" autoFocus
        value={answer} readOnly={answered} onChange={(e) => setAnswer(e.target.value)} />
      {!answered && <button className="btn btn-primary start-btn w-100">Check answer</button>}
      {answered && (
        <p className={`answer ${correct ? "right" : "wrong"}`}>
          {correct ? "Correct: " : "The answer is "}{correctAnswer}
        </p>
      )}
    </form>
  );
};

export default FreeTextQuestion;
