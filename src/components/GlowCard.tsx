"use client";
import { useRef, type CSSProperties, type ReactNode } from "react";

/** Cartão com uma luz laranja que segue o cursor (só ponteiro fino). Mesmo efeito dos cards de Projetos. */
export function GlowCard({ children, className = "", style, as: Tag = "div", ...rest }: {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
  as?: "div" | "article" | "li";
  [k: `data-${string}`]: string | boolean | undefined;
}) {
  const ref = useRef<HTMLElement>(null);
  const onMove = (e: React.PointerEvent) => {
    const el = ref.current;
    if (e.pointerType !== "mouse" || !el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${e.clientX - r.left}px`);
    el.style.setProperty("--my", `${e.clientY - r.top}px`);
  };
  return (
    // @ts-expect-error ref genérico para div/article/li
    <Tag ref={ref} className={`gcard ${className}`} style={style} onPointerMove={onMove} {...rest}>
      {children}
    </Tag>
  );
}
