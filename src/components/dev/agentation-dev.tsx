import { ClientOnly } from "@tanstack/react-router";
import { lazy, Suspense } from "react";

const Agentation = lazy(() =>
  import("agentation").then((mod) => ({ default: mod.Agentation })),
);

export function AgentationDev() {
  if (process.env.NODE_ENV !== "development") return null;
  return (
    <ClientOnly>
      <Suspense fallback={null}>
        <Agentation />
      </Suspense>
    </ClientOnly>
  );
}
