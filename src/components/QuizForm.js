import {
  DIRECTION_OPTIONS,
  FORMAT_OPTIONS,
  LANGUAGE_OPTIONS,
} from "../constants";
import { useGlobalContext } from "../context";
import LevelPicker from "./LevelPicker";

const QuizForm = () => {
  const { quiz, setQuiz, handleChange, startQuiz, error } = useGlobalContext();
  const select = (name, label, options) => (
    <label className="field">
      {label}
      <select
        className="form-select"
        name={name}
        value={quiz[name]}
        onChange={handleChange}
      >
        {name === "language" && <option value="">Select a language</option>}
        {(options || []).map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
  return (
    <form
      className="g-card"
      onSubmit={(e) => {
        e.preventDefault();
        startQuiz();
      }}
    >
      <h2>New Quiz</h2>
      <label className="field">
        Number of questions
        <input
          className="form-control"
          type="number"
          name="numQuestions"
          min={1}
          max={50}
          value={quiz.numQuestions}
          onChange={handleChange}
        />
      </label>
      {select("language", "Language", LANGUAGE_OPTIONS)}
      <LevelPicker
        language={quiz.language}
        picked={quiz.subLevel}
        onChange={(subLevel) => setQuiz({ ...quiz, subLevel })}
      />
      {select("direction", "Direction", DIRECTION_OPTIONS[quiz.language])}
      {select("format", "Format", FORMAT_OPTIONS)}
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      <button
        className="btn btn-primary start-btn w-100"
        disabled={!quiz.subLevel.length}
      >
        Start
      </button>
    </form>
  );
};
export default QuizForm;
