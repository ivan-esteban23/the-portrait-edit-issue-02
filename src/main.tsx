import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import "@fontsource-variable/inter/standard.css";
import "@fontsource-variable/jetbrains-mono/wght.css";
import "@fontsource-variable/jetbrains-mono/wght-italic.css";
import "./styles.css";
import "./editorial.css";
import "./publication.css";
import App from "./App";
import { installPressFeedback } from "./lib/pressFeedback";
import { syncMotionAttribute } from "./hooks/usarMovimiento";
import { LanguageProvider } from "./i18n/LanguageProvider";
syncMotionAttribute();
installPressFeedback();
createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/$/, "")}>
      <LanguageProvider>
        <App />
      </LanguageProvider>
    </BrowserRouter>
  </StrictMode>,
);

if (
  typeof window !== "undefined" &&
  "serviceWorker" in navigator &&
  !navigator.webdriver &&
  !import.meta.env.DEV
) {
  window.addEventListener("load", () => {
    navigator.serviceWorker
      .register(`${import.meta.env.BASE_URL}sw.js`)
      .catch(() => {
        /* Service worker registration gracefully skipped in non-supporting contexts */
      });
  });
}

import "./library.css";

import "./discovery.css";
