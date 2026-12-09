import { StrictMode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";

import "./styles/main.css";
import { App } from "./App";

const container = document.getElementById("root");
if (!container) throw new Error("Root element not found");

const app = (
  <StrictMode>
    <App />
  </StrictMode>
);

if (container.hasChildNodes()) hydrateRoot(container, app);
else createRoot(container).render(app);
