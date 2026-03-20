"use client";

import { ScrollArea } from "@/components/ui/scroll-area";

export function TranscriptViewer({
  text,
  highlights,
}: {
  text: string;
  highlights?: string[];
}) {
  const lines = text.split("\n");
  return (
    <ScrollArea className="h-[min(420px,50vh)] w-full rounded-md border bg-muted/30 p-4 font-mono text-sm">
      <pre className="whitespace-pre-wrap">
        {lines.map((line, i) => {
          const hit = highlights?.some((h) => h && line.includes(h));
          return (
            <div
              key={i}
              className={
                hit ? "rounded bg-amber-100/80 px-1 dark:bg-amber-950/50" : undefined
              }
            >
              <span className="mr-2 inline-block w-8 select-none text-muted-foreground">
                {i + 1}
              </span>
              {line || " "}
            </div>
          );
        })}
      </pre>
    </ScrollArea>
  );
}
