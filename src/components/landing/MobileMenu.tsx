"use client";
import { Menu, X } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";

/**
 * Hamburger for the landing's floating nav below `lg`: a button that drops a panel under the bar.
 * Closes on a link tap, Escape (focus back to the button) or a tap outside the bar.
 */
export function MobileMenu({
  links,
  repoUrl,
}: {
  links: { href: string; label: string }[];
  repoUrl: string;
}) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        button.current?.focus();
      }
    };
    const onPointer = (e: PointerEvent) => {
      // the panel lives inside the <header>, so anything outside it closes the menu
      if (!button.current?.closest("header")?.contains(e.target as Node))
        setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [open]);

  return (
    <>
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls={id}
        aria-label={open ? "Close menu" : "Open menu"}
        onClick={() => setOpen((o) => !o)}
        className="flex size-10 items-center justify-center rounded-full text-white ring-1 ring-white/20 hover:bg-white/10 lg:hidden"
      >
        {open ? <X size={18} aria-hidden /> : <Menu size={18} aria-hidden />}
      </button>
      <nav
        id={id}
        aria-label="Sections"
        hidden={!open}
        className="absolute inset-x-0 top-[calc(100%+8px)] rounded-[24px] bg-[#0b0b0c]/95 p-2 shadow-[0_20px_40px_-16px_rgb(0_0_0/0.6)] ring-1 ring-white/10 backdrop-blur-xl lg:hidden"
      >
        <ul className="flex flex-col">
          {links.map((l) => (
            <li key={l.href}>
              <a
                href={l.href}
                onClick={() => setOpen(false)}
                className="block rounded-[16px] px-4 py-3 text-[16px] text-white/85 hover:bg-white/10 hover:text-white"
              >
                {l.label}
              </a>
            </li>
          ))}
          <li className="mt-1 border-t border-white/10 pt-1">
            <a
              href={repoUrl}
              target="_blank"
              rel="noreferrer"
              onClick={() => setOpen(false)}
              className="block rounded-[16px] px-4 py-3 text-[16px] text-white/85 hover:bg-white/10 hover:text-white"
            >
              GitHub ↗
            </a>
          </li>
        </ul>
      </nav>
    </>
  );
}
