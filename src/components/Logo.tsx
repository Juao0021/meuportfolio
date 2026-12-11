import { N_PATH } from "@/lib/nmark";

export { N_PATH };

/**
 * Monograma NEXORA: o N em fita com cantos arredondados — cromo por fora,
 * brasa laranja na metade interna do traço (como as faces internas do símbolo 3D).
 */
export function Mark({ id, className = "brand__mark", title }: { id: string; className?: string; title?: string }) {
  const m = `nx-m-${id}`;
  const e = `nx-e-${id}`;
  const c = `nx-c-${id}`;
  return (
    <svg className={className} viewBox="0 0 64 64" role={title ? "img" : undefined} aria-hidden={title ? undefined : true} aria-label={title}>
      <defs>
        <linearGradient id={m} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f6f4f0" />
          <stop offset=".45" stopColor="#bdbac4" />
          <stop offset=".55" stopColor="#77747e" />
          <stop offset="1" stopColor="#e2dfe6" />
        </linearGradient>
        <linearGradient id={e} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffa063" />
          <stop offset=".55" stopColor="#ff5a14" />
          <stop offset="1" stopColor="#c23f0c" />
        </linearGradient>
        <clipPath id={c}>
          <path d={N_PATH} />
        </clipPath>
      </defs>
      <path d={N_PATH} fill="none" stroke={`url(#${m})`} strokeWidth="6" strokeLinejoin="round" />
      <path d={N_PATH} fill="none" stroke={`url(#${e})`} strokeWidth="6" strokeLinejoin="round" clipPath={`url(#${c})`} />
    </svg>
  );
}

export function Wordmark() {
  return <span className="brand__word">NEXORA</span>;
}
