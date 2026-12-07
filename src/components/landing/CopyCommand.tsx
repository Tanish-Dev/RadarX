"use client";
import { Check, Copy } from "lucide-react";
import { useEffect, useRef, useState } from "react";

/** A terminal-style code block with a copy button; the confirmation bubble is the live region. */
export function CopyCommand({ lines, label }: { lines: string[]; label: string }) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  async function copy() {
    clearTimeout(timer.current);
    try {
      await navigator.clipboard.writeText(lines.join("\n"));
      setState("copied");
    } catch {
      setState("failed"); // clipboard can be denied — say so instead of failing silently
    }
    timer.current = setTimeout(() => setState("idle"), 2000);
  }

  return (
    <div className="relative overflow-hidden rounded-tile border border-line bg-canvas">
      <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-2.5">
        <span className="flex gap-1.5" aria-hidden>
          <span className="size-2.5 rounded-full bg-ink-3/50" />
          <span className="size-2.5 rounded-full bg-ink-3/50" />
          <span className="size-2.5 rounded-full bg-ink-3/50" />
        </span>
        <span className="relative flex items-center gap-2">
          <span role="status" className={`text-[12px] text-ink-2 transition-opacity ${state === "idle" ? "opacity-0" : "opacity-100"}`}>
            {state === "copied" ? "Copied" : state === "failed" ? "Copy failed" : ""}
          </span>
          <button
            type="button"
            onClick={copy}
            aria-label={label}
            className="inline-flex min-h-8 min-w-8 items-center justify-center rounded-full text-ink-2 ring-1 ring-line hover:bg-raised hover:text-ink"
          >
            {state === "copied" ? <Check size={15} className="text-good" aria-hidden /> : <Copy size={15} aria-hidden />}
          </button>
        </span>
      </div>
      <pre className="overflow-x-auto px-4 py-4 text-[13px] leading-[1.75] text-ink-2">
        <code>
          {lines.map((l, i) => (
            <span key={i} className="block">
              <span className="select-none text-ink-3">$ </span>
              <span className="text-ink">{l}</span>
            </span>
          ))}
        </code>
      </pre>
    </div>
  );
}
