"use client";

import { ExtractionProvider } from "./context/ExtractionContext";

export function ExtractionWorkflowProvider({ children }: { children: React.ReactNode }) {
  return <ExtractionProvider>{children}</ExtractionProvider>;
}

