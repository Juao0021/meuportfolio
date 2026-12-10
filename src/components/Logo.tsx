/** Monograma NEXORA: N angular entrelaçado (diagonal passa sobre a haste esquerda e sob a direita). */
export const MARK_PATHS = {
  left: "M7 59V12l10-7v54z",
  diagonal: "M7 14h12l38 45H45z",
  right: "M43 5h10v48l-10 7z",
} as const;

export function Mark({ id, className = "brand__mark", title }: { id: string; className?: string; title?: string }) {
  const m = `nx-m-${id}`;
  const e = `nx-e-${id}`;
  return (
    <svg className={className} viewBox="0 0 64 64" role={title ? "img" : undefined} aria-hidden={title ? undefined : true} aria-label={title}>
      <defs>
        <linearGradient id={m} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#f4f1ec" />
          <stop offset=".5" stopColor="#c9c5be" />
          <stop offset=".51" stopColor="#8f8b85" />
          <stop offset="1" stopColor="#5d5a56" />
        </linearGradient>
        <linearGradient id={e} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ff9a5c" />
          <stop offset=".6" stopColor="#e8571f" />
          <stop offset="1" stopColor="#a83d12" />
        </linearGradient>
      </defs>
      <g stroke="var(--logo-gap, #0a0a0b)" strokeWidth="2.4" strokeLinejoin="miter" paintOrder="stroke">
        <path d={MARK_PATHS.left} fill={`url(#${m})`} />
        <path d={MARK_PATHS.diagonal} fill={`url(#${e})`} />
        <path d={MARK_PATHS.right} fill={`url(#${m})`} />
      </g>
    </svg>
  );
}

export function Wordmark() {
  return <span className="brand__word">NEXORA</span>;
}
