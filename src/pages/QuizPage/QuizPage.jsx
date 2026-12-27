import "./QuizPage.css";
import Dashboard from "../../components/Dashboard";
import Loading from "../../components/Loading";
import QuizForm from "../../components/QuizForm";
import QuizQuestion from "../../components/QuizQuestion";
import ResultScreen from "../../components/ResultScreen";
import { useGlobalContext } from "../../context/QuizContext";

function QuizPage() {
  const { status, isLoading } = useGlobalContext();
  if (isLoading) return <Loading />;
  if (status === "start") return <div className="home"><Dashboard /><QuizForm /></div>;
  return status === "end" ? <ResultScreen /> : <QuizQuestion />;
}
export default QuizPage;
