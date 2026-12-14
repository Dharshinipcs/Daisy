import React from "react";
import ReactDOM from "react-dom/client";
// global styles first (same order as the original <link> tags): theme, then shared header
import "./styles/style.css";
import "./styles/header/header.css";
import App from "./App.jsx";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
