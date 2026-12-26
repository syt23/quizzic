import axios from "axios";
import React, { useContext, useState } from "react";
import {
  CN_LANGUAGE,
  DIRECTION_OPTIONS,
  END_STATUS,
  FORMAT_OPTIONS,
  KR_LANGUAGE,
  LANGUAGE_OPTIONS,
  LEVEL_OPTIONS,
  START_STATUS,
} from "./constants";
import { dueWords, load, record } from "./progress";

const AppContext = React.createContext(null);

const AppProvider = ({ children }) => {
  const [isLoading, setLoading] = useState(false);
  const [subLevelOptions, setSubLevelOptions] = useState([]);
  const [questions, setQuestions] = useState([]);
  const [index, setIndex] = useState(0);
  const [numCorrectAnswers, setCorrent] = useState(0);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("start");
  const [answered, setAnswered] = useState(false);
  const [quiz, setQuiz] = useState({
    numQuestions: 10,
    language: "",
    level: 1,
    direction: "e2k",
    subLevel: [],
    description: "",
    format: "mcq",
  });
  const [isModalOpen, setIsModalOpen] = useState(false);

  const NUM_OPTIONS = 4;

  const getSecondNumber = (fileName) => {
    const regex = /^\d+-(\d+)\.csv$/;
    const match = fileName.match(regex);
    if (match && match[1]) {
      return parseInt(match[1], 10);
    } else {
      console.warn("Format is unexpected", fileName);
    }
    return null;
  };

  const getFileNameWithoutExtension = (fileName) => {
    const regex = /^([\w-]+)\.csv$/;
    const match = fileName.match(regex);
    if (match && match[1]) {
      return match[1];
    } else {
      console.warn("Format is unexpected", fileName);
    }
    return null;
  };

  const fetchSubLevelOptions = async (language, level) => {
    try {
      const response = await axios.get(
        `${process.env.PUBLIC_URL}/data/${language}/level${level}`,
        {
          responseType: "text",
        },
      );

      let subLevels = [];
      let res = JSON.parse(response.data);
      if (res && res.length > 0) {
        if (language === KR_LANGUAGE) {
          subLevels = res
            .map((x) => getSecondNumber(x))
            .sort((a, b) => a - b)
            .map((x) => ({ key: x, value: x, label: `Sub Level ${x}` }));
        } else if (language === CN_LANGUAGE) {
          subLevels = res
            .map((x) => getFileNameWithoutExtension(x))
            .map((x) => ({ key: x, value: x, label: `Sub Level ${x}` }));
        } else {
          console.error("No such language: " + language);
        }
      }
      return subLevels;
    } catch (err) {
      console.error("error", err);
      setLoading(false);
      setError(err.message);
    }
  };

  const processCSV = (str, delim = ",") => {
    // const headers = str.slice(0, str.indexOf("\n")).split(delim);
    const headers = ["korean", "english"];
    const rows = str.split("\n");

    try {
      const newArray = rows
        .filter((row) => row !== "")
        .map((row) => {
          let values;
          if (/.*".*".*/.test(row)) {
            const result = /".*"/.exec(row)?.[0]?.replaceAll('"', "") ?? "";
            values = [row.split(",")[0], result];
          } else {
            values = row.split(delim);
          }
          const eachObject = headers.reduce((obj, header, i) => {
            // console.debug(obj, header, i, values, row);
            obj[header] = values[i].trim();
            return obj;
          }, {});
          return eachObject;
        });
      return newArray;
    } catch (err) {
      console.error("error", err);
      throw Error("Error in parsing csv");
    }
  };

  const getAnswerOptions = (answers, correctAnswer) => {
    const others = [...new Set(answers)].filter((a) => a !== correctAnswer);
    shuffleArray(others);
    const options = [correctAnswer, ...others.slice(0, NUM_OPTIONS - 1)];
    shuffleArray(options);
    return options;
  };

  const shuffleArray = (array) => {
    for (let i = array.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [array[i], array[j]] = [array[j], array[i]];
    }
  };

  // CSV columns: target language first, English second
  const getQuestionsFromCsvArray = (csvArray) => {
    const toEnglish = !quiz.direction.startsWith("e2");
    const side = toEnglish ? "english" : "korean";
    const answers = csvArray.map((w) => w[side]);
    if (!csvArray.length) throw Error("No questions to parse");
    const questions = csvArray.map((w) => ({
      correctAnswer: w[side],
      answerOptions: getAnswerOptions(answers, w[side]),
      question: toEnglish ? w.korean : w.english,
      word: { term: w.korean, english: w.english },
      lang: quiz.language,
      toEnglish,
    }));
    shuffleArray(questions);
    return questions.slice(0, quiz.numQuestions);
  };

  const startReview = () => {
    const due = dueWords(load());
    const all = Object.values(load().review);
    shuffleArray(due);
    const list = due.slice(0, 20).map((q) => {
      // distractors come from other missed words of the same kind
      const pool = all
        .filter((r) => r.lang === q.lang && r.toEnglish === q.toEnglish)
        .map((r) => r.correctAnswer);
      return {
        ...q,
        answerOptions: getAnswerOptions(
          [...pool, ...q.answerOptions],
          q.correctAnswer,
        ),
      };
    });
    if (!list.length) return;
    setQuestions(list);
    setIndex(0);
    setCorrent(0);
    setAnswered(false);
    setQuiz({ ...quiz, description: "review" });
    setStatus("progress");
  };

  const getQuestionsFromCsv = async (language, level, subLevel) => {
    let totalReponse = "";
    for (let i = 0; i < subLevel.length; i++) {
      let url = `${process.env.PUBLIC_URL}/data/${language}/level${level}/${subLevel[i]}.csv`;
      if (language === KR_LANGUAGE) {
        url = `${process.env.PUBLIC_URL}/data/${language}/level${level}/${level}-${subLevel[i]}.csv`;
      } else if (language === CN_LANGUAGE) {
        url = `${process.env.PUBLIC_URL}/data/${language}/level${level}/${subLevel[i]}.csv`;
      } else {
        console.error("No such language: " + language);
      }

      const response = await axios.get(url, {
        responseType: "text",
      });

      console.debug("getQuestionsFromCsv", response);
      totalReponse += "\n" + response.data;
    }
    totalReponse = totalReponse.trim();

    const csvArray = processCSV(totalReponse);
    return csvArray;
  };

  const fetchQuestions = async () => {
    setLoading(true);
    try {
      const csvArray = await getQuestionsFromCsv(
        quiz.language,
        quiz.level,
        quiz.subLevel,
      );
      const questions = getQuestionsFromCsvArray(csvArray);
      if (questions.length > 0) {
        setQuestions(questions);
        setLoading(false);
        setError("");
        setAnswered(false);
        setCorrent(0);
        setStatus("progress");
        setQuiz({
          ...quiz,
          description: `${quiz.level}-${quiz.subLevel}`,
        });
      } else {
        setLoading(false);
        setError(
          "No questions generated, please check if the csv files are in the correct format and not empty",
        );
      }
    } catch (err) {
      console.error("error", err);
      setLoading(false);
      setError(err.message);
    }
  };

  const nextQuestion = () => {
    if (!answered) return;
    if (index >= questions.length - 1) {
      setStatus(END_STATUS);
      openModal();
    } else {
      setAnswered(false);
      setIndex(index + 1);
    }
  };

  const openModal = () => {
    setIsModalOpen(true);
  };

  const checkAnswer = (value) => {
    if (answered) return;
    if (value) {
      setCorrent((n) => n + 1);
    }
    record(questions[index], value);
    setAnswered(true);
  };

  const closeModal = () => {
    setStatus(START_STATUS);
    setIsModalOpen(false);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    const next = { ...quiz, [name]: value };
    if (name === "language") {
      next.level = LEVEL_OPTIONS[value]?.[0].value ?? 1;
      next.direction = DIRECTION_OPTIONS[value]?.[0].value ?? "e2k";
    }
    if (name === "language" || name === "level") {
      next.subLevel = [];
      setSubLevelOptions([]);
      if (next.language in LEVEL_OPTIONS)
        fetchAndSetSubLevelOptions(next.language, next.level);
    }
    setQuiz(next);
  };

  const fetchAndSetSubLevelOptions = async (language, level) => {
    const subLevels = await fetchSubLevelOptions(language, level);
    console.debug("fetchAndSetSubLevelOptions", subLevels);
    setSubLevelOptions(subLevels);
  };

  const handleMultiSelectChange = (e) => {
    const { name } = e.target;
    let value = Array.from(e.target.selectedOptions, (option) => option.value);
    console.debug("handleMultiSelectChange", value);
    setQuiz({
      ...quiz,
      [name]: value,
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setIndex(0);
    fetchQuestions();
  };

  const handleExit = (e) => {
    e.preventDefault();
    setStatus(START_STATUS);
    setIndex(0);
  };

  return (
    <AppContext.Provider
      value={{
        isLoading,
        questions,
        index,
        numCorrectAnswers,
        error,
        quiz,
        subLevelOptions,
        status,
        isModalOpen,
        answered,
        nextQuestion,
        checkAnswer,
        closeModal,
        openModal,
        handleChange,
        handleMultiSelectChange,
        handleSubmit,
        handleExit,
        startReview,
        fetchSubLevelOptions,
        getQuestionsFromCsv,
        LEVEL_OPTIONS,
        LANGUAGE_OPTIONS,
        DIRECTION_OPTIONS,
        FORMAT_OPTIONS,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useGlobalContext = () => {
  return useContext(AppContext);
};

export { AppContext, AppProvider };
