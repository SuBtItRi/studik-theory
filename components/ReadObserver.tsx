"use client";

import { useEffect, useRef } from "react";

export function ReadObserver({
  chapterId,
  enabled,
}: {
  chapterId: string;
  enabled: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!enabled || !ref.current) return;
    const node = ref.current;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          void fetch("/api/progress/read", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ chapterId }),
          });
          io.disconnect();
        }
      },
      { threshold: 0.6 },
    );
    io.observe(node);
    return () => io.disconnect();
  }, [chapterId, enabled]);

  return <div ref={ref} aria-hidden style={{ height: 1 }} />;
}
