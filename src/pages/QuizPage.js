import FreeTextQuestion from "../components/FreeTextQuestion";
import Dashboard from "../components/Dashboard";
import { speak } from "../progress";
import Loading from "../components/Loading";
import Modal from "../components/Modal";
import MultipleChoiceQuestion from "../components/MultipleChoiceQuestion";
import QuizForm from "../components/QuizForm";
import { useGlobalContext } from "../context";
import styles from "./QuizPage.module.css";

const capitalise = (string) => {
  return string.charAt(0).toUpperCase() + string.slice(1);
};

function QuizPage() {
  const {
    status,
    isLoading,
    questions,
    quiz,
    index,
    numCorrectAnswers,
    nextQuestion,
    checkAnswer,
    answered,
    handleExit,
  } = useGlobalContext();

  if (isLoading) {
    return <Loading />;
  }

  if (status === "start") {
    return (
      <div className="home">
        <Dashboard />
        <QuizForm />
      </div>
    );
  }

  const { question, answerOptions, correctAnswer, word, lang, toEnglish } = questions[index];
  const canSpeak = /[\u3400-\u9fff\uac00-\ud7a3]/.test(word.term) && (toEnglish || answered);

  const renderQuestionBlock = () => {
    switch (quiz.format) {
      case "mcq":
        return (
          <MultipleChoiceQuestion
            key={index}
            answered={answered}
            correctAnswer={correctAnswer}
            answerOptions={answerOptions}
            checkAnswer={checkAnswer}
          />
        );
      case "tx":
        return (
          <FreeTextQuestion
            key={index}
            answered={answered}
            correctAnswer={correctAnswer}
            checkAnswer={checkAnswer}
          />
        );
      default:
        return null;
    }
  };

  return (
    <>
      <Modal />
      <main className={styles["quiz-page-container"]}>
        <section className="g-card play">
          <div className="row-box">
            <span>Question {index + 1} of {questions.length}</span>
            <span>{numCorrectAnswers} correct</span>
          </div>
          <progress max={questions.length} value={index + (answered ? 1 : 0)} />
          <h1 className="tile">{capitalise(question)}</h1>
          {canSpeak && (
            <button className="btn listen" onClick={() => speak(word.term, lang)}>🔊 Listen</button>
          )}
          {renderQuestionBlock()}
          <div className="d-flex">
            <button className="btn btn-outline-secondary exit-btn w-100" onClick={handleExit}>Exit</button>
            <button className="btn btn-primary next-question-btn w-100" onClick={nextQuestion} disabled={!answered}>
              {index + 1 === questions.length ? "See results" : "Next question"}
            </button>
          </div>
        </section>
      </main>
    </>
  );
}

export default QuizPage;
