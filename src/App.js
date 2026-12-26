import { useState } from "react";
import "./App.css";
import DataPage from "./pages/DataPage";
import ListsPage from "./pages/ListsPage";
import QuizPage from "./pages/QuizPage";

function App() {
  const [page, setPage] = useState(sessionStorage.getItem("page") || "quiz");
  const go = (p) => { sessionStorage.setItem("page", p); setPage(p); };
  return (
    <>
      <nav className="navbar navbar-expand navbar-dark bg-dark px-4 sticky-top">
        <span className="navbar-brand mb-0 h1">Quizzic</span>
        <div className="navbar-nav ms-auto">
          {["quiz", "lists", "data"].map((p) => (
            <button key={p} className={`nav-link btn btn-link ${page === p ? "active fw-bold" : ""}`}
              onClick={() => go(p)}>
              {p[0].toUpperCase() + p.slice(1)}
            </button>
          ))}
        </div>
      </nav>
      {page === "data" ? <DataPage /> : page === "lists" ? <ListsPage goToQuiz={() => go("quiz")} /> : <QuizPage />}
    </>
  );
}
export default App;
