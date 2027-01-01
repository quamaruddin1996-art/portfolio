import "./style.css";
import { createRoot, hydrateRoot } from "react-dom/client";
import { App } from "./App";
const el = document.getElementById("root")!;
if (el.firstElementChild) hydrateRoot(el, <App />); else { el.textContent = ""; createRoot(el).render(<App />); }
