import { MARK_PATHS } from "./Logo";
import type { Dictionary } from "@/content/dictionary";

/** Faixa de quatro quadros da identidade (abaixo do hero). Tudo vetorial, exceto o close do símbolo 3D. */
export function BrandTiles({ t }: { t: Dictionary["home"]["tiles"] }) {
  return (
    <section id="descubra" className="tiles" aria-label={t.label}>
      <div className="tiles__grid">
        <figure className="tile tile--symbol" data-reveal style={{ ["--d" as string]: "0s" }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/symbol-close.jpg" alt="" width={900} height={620} loading="lazy" decoding="async" />
          <figcaption className="tile__cap">
            <b>NEXORA</b>
            <span>{t.one}</span>
          </figcaption>
        </figure>

        <figure className="tile tile--mono" data-reveal style={{ ["--d" as string]: "0.08s" }}>
          <MonogramConstruction />
          <figcaption className="tile__cap tile__cap--center">
            <b>NEXORA</b>
            <span>{t.two}</span>
          </figcaption>
        </figure>

        <figure className="tile tile--planet" data-reveal style={{ ["--d" as string]: "0.16s" }}>
          <PlanetHorizon />
          <figcaption className="tile__quote">
            <p>{t.three}</p>
            <i />
          </figcaption>
        </figure>

        <figure className="tile tile--rock" data-reveal style={{ ["--d" as string]: "0.24s" }}>
          <RockVeins />
          <figcaption className="tile__cap tile__cap--end">
            <Spark />
            <span>
              <b>NEXORA</b>
              <span>{t.four}</span>
            </span>
          </figcaption>
        </figure>
      </div>
    </section>
  );
}

export function Spark({ className = "spark" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 0c.6 6.4 5.6 11.4 12 12-6.4.6-11.4 5.6-12 12-.6-6.4-5.6-11.4-12-12C6.4 11.4 11.4 6.4 12 0z" fill="currentColor" />
    </svg>
  );
}

function MonogramConstruction() {
  const line = "rgba(242,239,234,.13)";
  return (
    <svg className="tile__art" viewBox="0 0 400 280" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <g stroke={line} strokeWidth=".6" fill="none">
        {[60, 100, 140, 180, 220].map((y) => <line key={y} x1="0" x2="400" y1={y} y2={y} />)}
        {[120, 160, 200, 240, 280].map((x) => <line key={x} y1="0" y2="280" x1={x} x2={x} />)}
        <circle cx="200" cy="140" r="96" />
        <circle cx="200" cy="140" r="64" strokeDasharray="2 4" />
        <circle cx="146" cy="112" r="30" />
        <circle cx="254" cy="168" r="30" />
        <line x1="90" y1="30" x2="310" y2="250" />
        <line x1="90" y1="250" x2="310" y2="30" />
      </g>
      <g transform="translate(136 62) scale(2)" fill="none" stroke="#f2efea" strokeWidth=".85" strokeLinejoin="round">
        <path d={MARK_PATHS.left} />
        <path d={MARK_PATHS.diagonal} />
        <path d={MARK_PATHS.right} />
      </g>
      <g fill="#ff6b2c">
        <circle cx="150" cy="104" r="1.8" />
        <circle cx="250" cy="194" r="1.8" />
        <circle cx="200" cy="44" r="1.8" />
      </g>
    </svg>
  );
}

function PlanetHorizon() {
  return (
    <svg className="tile__art" viewBox="0 0 400 280" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <radialGradient id="ph-body" cx="0.62" cy="0.06" r="0.7">
          <stop offset="0" stopColor="#2a1a12" />
          <stop offset=".35" stopColor="#120c09" />
          <stop offset="1" stopColor="#050506" />
        </radialGradient>
        <linearGradient id="ph-sky" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#ff6b2c" stopOpacity=".28" />
          <stop offset=".5" stopColor="#ff6b2c" stopOpacity="0" />
        </linearGradient>
        <filter id="ph-glow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="6" />
        </filter>
        <radialGradient id="ph-moon" cx=".75" cy=".3" r=".8">
          <stop offset="0" stopColor="#6d6d72" />
          <stop offset=".55" stopColor="#1c1c1f" />
          <stop offset="1" stopColor="#0b0b0c" />
        </radialGradient>
      </defs>
      <rect width="400" height="280" fill="#060607" />
      <rect width="400" height="280" fill="url(#ph-sky)" />
      <g fill="#b9b6b0">
        {[[40, 40], [118, 22], [214, 64], [330, 30], [372, 96], [64, 120], [286, 120], [180, 18]].map(([x, y]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r=".9" opacity=".55" />
        ))}
      </g>
      <circle cx="318" cy="72" r="13" fill="url(#ph-moon)" />
      <path d="M-40 300 C 60 190, 240 150, 460 172" fill="none" stroke="#ff6b2c" strokeWidth="10" filter="url(#ph-glow)" opacity=".85" />
      <path d="M-40 300 C 60 190, 240 150, 460 172 L460 320 L-40 320 Z" fill="url(#ph-body)" />
      <path d="M-40 300 C 60 190, 240 150, 460 172" fill="none" stroke="#ffb27f" strokeWidth="1.6" />
      <path d="M40 260 C 120 214, 260 196, 400 204" fill="none" stroke="#ff6b2c" strokeOpacity=".18" strokeWidth="1" />
    </svg>
  );
}

const CRACKS = "M262 -6l-14 30 6 16-22 34 4 22-28 38 2 18-24 36-6 30-30 40-12 32 M232 74l38 10 22 26 40 6 30 24 M206 134l-34 6-26 22-40 4 M330 0l-8 40 14 26-10 44 18 30-6 40 22 36 M150 212l-30 14-20 30";

function RockVeins() {
  return (
    <svg className="tile__art" viewBox="0 0 400 280" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <filter id="rk-stone" x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency=".011 .016" numOctaves="6" seed="7" result="n" />
          <feDiffuseLighting in="n" surfaceScale="9" lightingColor="#77777d" result="lit">
            <feDistantLight azimuth="235" elevation="32" />
          </feDiffuseLighting>
          <feComponentTransfer in="lit">
            <feFuncR type="gamma" exponent="1.6" amplitude=".9" />
            <feFuncG type="gamma" exponent="1.6" amplitude=".9" />
            <feFuncB type="gamma" exponent="1.6" amplitude=".95" />
          </feComponentTransfer>
        </filter>
        <filter id="rk-glow" x="-10%" y="-10%" width="120%" height="120%">
          <feGaussianBlur stdDeviation="4" />
        </filter>
        <linearGradient id="rk-shade" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#000" stopOpacity=".1" />
          <stop offset="1" stopColor="#000" stopOpacity=".65" />
        </linearGradient>
      </defs>
      <rect width="400" height="280" filter="url(#rk-stone)" />
      <g fill="none" strokeLinejoin="round" strokeLinecap="round">
        <path d={CRACKS} stroke="#ff5a14" strokeWidth="7" filter="url(#rk-glow)" opacity=".75" />
        <path d={CRACKS} stroke="#ff8a4c" strokeWidth="2.2" />
        <path d={CRACKS} stroke="#ffd2b0" strokeWidth=".7" />
      </g>
      <rect width="400" height="280" fill="url(#rk-shade)" />
    </svg>
  );
}
