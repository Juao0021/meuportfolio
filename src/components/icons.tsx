type P = { className?: string };
const base = { fill: "none", stroke: "currentColor", strokeWidth: 1.6, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true };

export const ArrowRight = (p: P) => (<svg viewBox="0 0 24 24" {...base} {...p}><path d="M4 12h16M14 6l6 6-6 6" /></svg>);
export const ArrowUpRight = (p: P) => (<svg viewBox="0 0 24 24" {...base} {...p}><path d="M7 17 17 7M8 7h9v9" /></svg>);
export const ArrowDown = (p: P) => (<svg viewBox="0 0 24 24" {...base} {...p}><path d="M12 4v16M6 14l6 6 6-6" /></svg>);
export const ArrowLeft = (p: P) => (<svg viewBox="0 0 24 24" {...base} {...p}><path d="M20 12H4M10 6l-6 6 6 6" /></svg>);
export const Check = (p: P) => (<svg viewBox="0 0 24 24" {...base} {...p}><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>);
export const Play = (p: P) => (<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden {...p}><path d="M7 4.5v15l13-7.5z" /></svg>);
export const Pause = (p: P) => (<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden {...p}><path d="M6 4h4v16H6zM14 4h4v16h-4z" /></svg>);
export const Volume = (p: P) => (<svg viewBox="0 0 24 24" {...base} {...p}><path d="M4 9v6h4l5 4V5L8 9H4zM16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12" /></svg>);
export const Muted = (p: P) => (<svg viewBox="0 0 24 24" {...base} {...p}><path d="M4 9v6h4l5 4V5L8 9H4zM17 9l5 6M22 9l-5 6" /></svg>);
export const Expand = (p: P) => (<svg viewBox="0 0 24 24" {...base} {...p}><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" /></svg>);
