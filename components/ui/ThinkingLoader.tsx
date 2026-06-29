"use client";

import { useEffect, useState } from "react";
import { AnalysisSkeleton } from "./Skeleton";

export function ThinkingLoader({ messages }: { messages: string[] }) {
  const [i, setI] = useState(0);

  useEffect(() => {
    if (messages.length <= 1) return;
    const id = setInterval(() => setI((p) => (p + 1) % messages.length), 2400);
    return () => clearInterval(id);
  }, [messages.length]);

  return <AnalysisSkeleton message={messages[i]} />;
}
