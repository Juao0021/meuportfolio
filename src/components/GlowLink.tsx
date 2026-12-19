"use client";
import Link from "next/link";
import { useRef, type ReactNode } from "react";

/** Link de mídia com uma luz laranja que segue o cursor (só ponteiro fino). */
export function GlowLink({ href, label, children, className }: { href: string; label: string; children: ReactNode; className: string }) {
  const ref = useRef<HTMLAnchorElement>(null);
  const onMove = (e: React.PointerEvent) => {
    const el = ref.current;
    if (e.pointerType !== "mouse" || !el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${e.clientX - r.left}px`);
    el.style.setProperty("--my", `${e.clientY - r.top}px`);
  };
  return (
    <Link ref={ref} href={href} className={className} aria-label={label} data-cursor="↗" onPointerMove={onMove}>
      {children}
    </Link>
  );
}
