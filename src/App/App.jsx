import { useState } from "react";
import Navbar from "../components/Navbar";
import DataPage from "../pages/DataPage";
import ListsPage from "../pages/ListsPage";
import QuizPage from "../pages/QuizPage";

function App() {
  const [page, setPage] = useState(sessionStorage.getItem("page") || "quiz");
  const go = (p) => { sessionStorage.setItem("page", p); setPage(p); };
  return (
    <>
      <Navbar page={page} go={go} />
      {page === "data" ? <DataPage /> : page === "lists" ? <ListsPage goToQuiz={() => go("quiz")} /> : <QuizPage />}
    </>
  );
}
export default App;
