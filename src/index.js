import "./styles/global.css";
import { syncLists } from "./services/lists";
import { syncProgress } from "./services/progress";
import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import reportWebVitals from "./reportWebVitals";
import { AppProvider } from "./context/QuizContext";

const root = ReactDOM.createRoot(document.getElementById("root"));
Promise.all([syncProgress(), syncLists()]).finally(() => {
  root.render(
  <React.StrictMode>
    <AppProvider>
      <App />
    </AppProvider>
  </React.StrictMode>
);
});

// If you want to start measuring performance in your app, pass a function
// to log results (for example: reportWebVitals(console.log))
// or send to an analytics endpoint. Learn more: https://bit.ly/CRA-vitals
reportWebVitals();
