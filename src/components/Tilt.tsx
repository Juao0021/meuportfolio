"use client";
import Link from "next/link";
import { useRef, type ReactNode } from "react";

/** Mídia com inclinação sutil seguindo o mouse (apenas ponteiro fino). */
export function TiltLink({ href, label, children, className = "case__media" }: { href: string; label: string; children: ReactNode; className?: string }) {
  const ref = useRef<HTMLAnchorElement>(null);
  const onMove = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse" || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    ref.current.style.setProperty("--ry", `${x * 5}deg`);
    ref.current.style.setProperty("--rx", `${-y * 4}deg`);
  };
  const reset = () => {
    ref.current?.style.setProperty("--ry", "0deg");
    ref.current?.style.setProperty("--rx", "0deg");
  };
  return (
    <Link ref={ref} href={href} className={className} aria-label={label} data-cursor="↗" onPointerMove={onMove} onPointerLeave={reset}>
      {children}
    </Link>
  );
}
