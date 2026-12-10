"use client";
import { useId, useState } from "react";

export function Faq({ items }: { items: { q: string; a: string }[] }) {
  const [open, setOpen] = useState<number | null>(0);
  const uid = useId();
  return (
    <div>
      {items.map((it, i) => {
        const isOpen = open === i;
        const qid = `${uid}-q${i}`;
        const aid = `${uid}-a${i}`;
        return (
          <div key={i} className="qa" data-open={isOpen}>
            <h3>
              <button id={qid} className="qa__q" type="button" aria-expanded={isOpen} aria-controls={aid} onClick={() => setOpen(isOpen ? null : i)}>
                <span>{it.q}</span>
                <span className="qa__icon" aria-hidden="true" />
              </button>
            </h3>
            <div id={aid} className="qa__a" role="region" aria-labelledby={qid} inert={!isOpen}>
              <div><p>{it.a}</p></div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
