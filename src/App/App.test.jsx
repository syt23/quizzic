import { render, screen } from "@testing-library/react";
import { AppProvider } from "../context/QuizContext";
import App from "./App";

test("renders the app name", () => {
  render(<AppProvider><App /></AppProvider>);
  expect(screen.getByText("Quizzic")).toBeInTheDocument();
});
