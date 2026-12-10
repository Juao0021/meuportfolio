"use client";

import { useEffect, useId, useRef, useState } from "react";
import { ArrowUpRight } from "./icons";
import { NEEDS, buildWhatsAppUrl, isNeed, validateLead, type LeadErrors, type Need } from "@/lib/contact";
import type { Dictionary } from "@/content/dictionary";

type F = Dictionary["contact"]["form"];

export function ContactForm({ t }: { t: F }) {
  const uid = useId();
  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [need, setNeed] = useState<Need | "">("");
  const [idea, setIdea] = useState("");
  const [errors, setErrors] = useState<LeadErrors>({});
  const [sentUrl, setSentUrl] = useState<string | null>(null);
  const alertRef = useRef<HTMLDivElement>(null);
  const refs = { name: useRef<HTMLInputElement>(null), need: useRef<HTMLSelectElement>(null), idea: useRef<HTMLTextAreaElement>(null) };

  // Pré-seleciona a necessidade quando o visitante chega por uma chamada comercial (?necessidade= / ?need=).
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const v = q.get("necessidade") ?? q.get("need");
    if (isNeed(v)) setNeed(v);
  }, []);

  const msg = (field: keyof LeadErrors) => {
    const e = errors[field];
    if (!e) return null;
    if (field === "name") return e === "short" ? t.errors.nameShort : t.errors.nameRequired;
    if (field === "need") return t.errors.needRequired;
    return e === "short" ? t.errors.ideaShort : t.errors.ideaRequired;
  };

  const onSubmit = (ev: React.FormEvent) => {
    ev.preventDefault();
    const found = validateLead({ name, need, idea });
    setErrors(found);
    const first = (["name", "need", "idea"] as const).find((k) => found[k]);
    if (first) {
      setSentUrl(null);
      refs[first].current?.focus();
      return;
    }
    const { url } = buildWhatsAppUrl({ name, company, needLabel: t.needs[need as Need], idea }, t.message);
    setSentUrl(url);
    window.open(url, "_blank", "noopener,noreferrer");
  };

  const hasErrors = Object.keys(errors).length > 0;
  const fid = (k: string) => `${uid}-${k}`;

  return (
    <form className="form" onSubmit={onSubmit} noValidate aria-describedby={fid("note")}>
      <div ref={alertRef} aria-live="polite">
        {hasErrors && <p className="form__alert" role="alert">{t.errors.title}</p>}
        {sentUrl && !hasErrors && (
          <p className="form__ok">
            {t.opened} <a href={sentUrl} target="_blank" rel="noopener noreferrer">{t.openedLink}</a>.
          </p>
        )}
      </div>

      <div className="form__row">
        <div className="field" data-invalid={!!errors.name}>
          <label htmlFor={fid("name")}>{t.name} <span aria-hidden="true" className="accent">*</span></label>
          <input
            ref={refs.name} id={fid("name")} name="name" autoComplete="name" required value={name}
            onChange={(e) => { setName(e.target.value); if (errors.name) setErrors({ ...errors, name: undefined }); }}
            aria-invalid={!!errors.name} aria-describedby={errors.name ? fid("name-e") : undefined}
          />
          {errors.name && <span id={fid("name-e")} className="field__err">{msg("name")}</span>}
        </div>
        <div className="field">
          <label htmlFor={fid("company")}>{t.company} <small>({t.optional})</small></label>
          <input id={fid("company")} name="company" autoComplete="organization" value={company} onChange={(e) => setCompany(e.target.value)} />
        </div>
      </div>

      <div className="field" data-invalid={!!errors.need}>
        <label htmlFor={fid("need")}>{t.need} <span aria-hidden="true" className="accent">*</span></label>
        <select
          ref={refs.need} id={fid("need")} name="need" required value={need}
          onChange={(e) => { setNeed(e.target.value as Need); if (errors.need) setErrors({ ...errors, need: undefined }); }}
          aria-invalid={!!errors.need} aria-describedby={errors.need ? fid("need-e") : undefined}
        >
          <option value="" disabled>{t.needPlaceholder}</option>
          {NEEDS.map((n) => <option key={n} value={n}>{t.needs[n]}</option>)}
        </select>
        {errors.need && <span id={fid("need-e")} className="field__err">{msg("need")}</span>}
      </div>

      <div className="field" data-invalid={!!errors.idea}>
        <label htmlFor={fid("idea")}>{t.idea} <span aria-hidden="true" className="accent">*</span></label>
        <textarea
          ref={refs.idea} id={fid("idea")} name="idea" required value={idea} placeholder={t.ideaPlaceholder} rows={5}
          onChange={(e) => { setIdea(e.target.value); if (errors.idea) setErrors({ ...errors, idea: undefined }); }}
          aria-invalid={!!errors.idea} aria-describedby={errors.idea ? fid("idea-e") : undefined}
        />
        {errors.idea && <span id={fid("idea-e")} className="field__err">{msg("idea")}</span>}
      </div>

      <div className="form__foot">
        <p id={fid("note")} className="form__note">{t.note}</p>
        <button className="btn btn--primary" type="submit">
          {t.submit}
          <ArrowUpRight />
        </button>
      </div>
    </form>
  );
}
