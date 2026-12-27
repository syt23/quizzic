import React, { useContext, useEffect, useRef, useState } from "react";
import { DIRECTION_OPTIONS } from "../constants";
import { loadWords } from "../services/data";
import { sfx } from "../services/audio";
import { dueWords, load, record } from "../services/progress";

const AppContext = React.createContext(null);

const shuffle = (a) => {
  const c = [...a];
  for (let i = c.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [c[i], c[j]] = [c[j], c[i]];
  }
  return c;
};

const build = (word, pool, toEnglish) => {
  const side = (w) =>
    toEnglish ? { text: w.english, other: w.term } : { text: w.term, other: w.english };
  const right = side(word);
  const others = new Map(shuffle(pool).map((w) => [side(w).text, side(w)]));
  others.delete(right.text);
  return {
    word: { term: word.term, english: word.english },
    lang: word.lang,
    toEnglish,
    question: toEnglish ? word.term : word.english,
    correctAnswer: right.text,
    answerOptions: shuffle([right, ...[...others.values()].slice(0, 3)]),
  };
};

const CONFIG = "quizzic.config";
const loadConfig = () => {
  const defaults = { numQuestions: 10, language: "", direction: "", subLevel: [], format: "mcq" };
  try {
    return { ...defaults, ...JSON.parse(localStorage.getItem(CONFIG)) };
  } catch {
    return defaults;
  }
};

export const AppProvider = ({ children }) => {
  const [quiz, setQuiz] = useState(loadConfig);
  useEffect(() => {
    localStorage.setItem(CONFIG, JSON.stringify(quiz));
  }, [quiz]);
  const [canReplay, setCanReplay] = useState(true);
  const [status, setStatus] = useState("start");
  const [questions, setQuestions] = useState([]);
  const [index, setIndex] = useState(0);
  const [picks, setPicks] = useState([]); // picks[i] = { value, correct }
  const [isLoading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const replayRef = useRef(null);

  // make() returns questions; kept so that replay can draw a fresh set
  const start = async (make, review = false) => {
    setLoading(true);
    setError("");
    try {
      const list = await make();
      if (!list.length) throw new Error("No words to quiz. Pick at least one sub level.");
      replayRef.current = make;
      setCanReplay(!review);
      setQuestions(list);
      setPicks([]);
      setIndex(0);
      setStatus("progress");
    } catch (e) {
      setError(e.message);
      setStatus("start");
    }
    setLoading(false);
  };

  const fromWords = (words, n, direction) =>
    shuffle(words).slice(0, n).map((w) => {
      const toEnglish = !direction.startsWith("e2");
      return build(w, words.filter((x) => x.lang === w.lang), toEnglish);
    });

  const startQuiz = () =>
    start(async () =>
      fromWords(await loadWords(quiz.language, quiz.subLevel), quiz.numQuestions, quiz.direction)
    );

  const startList = (words) => start(() => fromWords(words, words.length, quiz.direction || "e2k"));

  const startReview = () =>
    start(() => {
      const all = Object.values(load().review);
      const pool = all.map((r) => ({ ...r.word, lang: r.lang }));
      return shuffle(dueWords(load())).slice(0, 20).map((r) =>
        build({ ...r.word, lang: r.lang }, pool.filter((w) => w.lang === r.lang), r.toEnglish)
      );
    }, true);

  const answer = (value, correct) => {
    if (picks[index]) return;
    const next = [...picks];
    next[index] = { value, correct };
    setPicks(next);
    record(questions[index], correct);
    sfx(correct ? "correct" : "wrong");
  };

  const nextQuestion = () => {
    if (index < questions.length - 1) setIndex(index + 1);
    else {
      setStatus("end");
      sfx("finish");
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    const reset = name === "language"
      ? { direction: DIRECTION_OPTIONS[value]?.[0].value ?? "", subLevel: [] }
      : {};
    setQuiz({ ...quiz, ...reset, [name]: value });
  };

  return (
    <AppContext.Provider
      value={{
        quiz, setQuiz, handleChange, status, questions, index, picks, isLoading, error,
        canReplay, startQuiz, startList, startReview, answer, nextQuestion,
        prevQuestion: () => setIndex(Math.max(0, index - 1)),
        replay: () => start(replayRef.current),
        exit: () => setStatus("start"),
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useGlobalContext = () => useContext(AppContext);
