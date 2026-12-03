import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { applySavedTheme } from "@/lib/theme";
import "../popup/style.css";
import "./page.css";
import UploadPage from "./UploadPage";

applySavedTheme();

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <UploadPage />
  </StrictMode>,
);
