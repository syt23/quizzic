import { useEffect, useRef } from "react";

const MultipleChoiceQuestion = ({ answerOptions, answered, correctAnswer, checkAnswer }) => {
  const picked = useRef(null);
  const choose = (a) => {
    if (answered) return;
    picked.current = a;
    checkAnswer(a === correctAnswer);
  };
  useEffect(() => {
    const onKey = (e) => {
      const a = answerOptions[Number(e.key) - 1];
      if (a !== undefined) choose(a);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const state = (a) => {
    if (!answered) return "";
    if (a === correctAnswer) return "right";
    return a === picked.current ? "wrong" : "faded";
  };

  return (
    <div className="answers">
      {answerOptions.map((a, i) => (
        <button key={a} className={`answer ${state(a)}`} onClick={() => choose(a)}>
          <kbd>{i + 1}</kbd> {a}
        </button>
      ))}
    </div>
  );
};

export default MultipleChoiceQuestion;
