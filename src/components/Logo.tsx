import { A_PATH } from "@/lib/amark";

export { A_PATH };

/** Símbolo ALORA: o A geométrico em laranja, chapado, como no logo original. */
export function Mark({ id, className = "brand__mark", title }: { id: string; className?: string; title?: string }) {
  return (
    <svg className={className} viewBox="0 0 64 64" role={title ? "img" : undefined} aria-hidden={title ? undefined : true} aria-label={title} data-mark={id}>
      <path d={A_PATH} fill="#ff6b2c" />
    </svg>
  );
}

export function Wordmark() {
  return <span className="brand__word">ALORA</span>;
}
