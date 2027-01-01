import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { QueryClientProvider } from "@tanstack/react-query";
import { spaceQueryClient } from "@hatch/space-sdk/client";
import { App } from "../client/src/App.tsx";
import "../client/src/theme.css";
createRoot(document.querySelector("[data-generated-space-root]")!).render(
  <StrictMode><QueryClientProvider client={spaceQueryClient}><App /></QueryClientProvider></StrictMode>
);
