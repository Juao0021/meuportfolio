import Link from "next/link";
import { Mark, Wordmark } from "./Logo";
import { LangSwitchAuto } from "./Nav";
import { Year } from "./Year";
import { href, type Locale, type RouteKey } from "@/lib/i18n";
import { CONTACT } from "@/lib/contact";
import type { Dictionary } from "@/content/dictionary";

export function Footer({ locale, t }: { locale: Locale; t: Dictionary }) {
  const keys: RouteKey[] = ["home", "projects", "solutions", "about", "contact"];
  return (
    <footer className="footer">
      <div className="wrap">
        <div className="footer__top">
          <div className="footer__brand">
            <Link className="brand" href={href(locale, "home")} aria-label={t.a11y.home}>
              <Mark id="footer" />
              <Wordmark />
            </Link>
            <p className="footer__tag">{t.brand.tagline}</p>
            <LangSwitchAuto locale={locale} label={t.a11y.language} />
          </div>
          <div className="footer__col">
            <h2>{t.footer.nav}</h2>
            <ul>
              {keys.map((k) => (
                <li key={k}>
                  <Link className="link-u" href={href(locale, k)}>{t.nav[k]}</Link>
                </li>
              ))}
            </ul>
          </div>
          <div className="footer__col">
            <h2>{t.footer.contact}</h2>
            <ul>
              <li><a className="link-u" href={`https://wa.me/${CONTACT.whatsappNumber}`} target="_blank" rel="noopener noreferrer">WhatsApp {CONTACT.whatsappDisplay}<span className="sr-only"> {t.a11y.newTab}</span></a></li>
              <li><a className="link-u" href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a></li>
              <li><a className="link-u" href={CONTACT.instagram} target="_blank" rel="noopener noreferrer">Instagram {CONTACT.instagramHandle}<span className="sr-only"> {t.a11y.newTab}</span></a></li>
            </ul>
          </div>
        </div>
        <p className="footer__word" aria-hidden="true">NEXORA</p>
        <div className="footer__bottom">
          <span>© <Year /> NEXORA. {t.footer.rights}</span>
          <span className="mono">{t.brand.category}</span>
        </div>
      </div>
    </footer>
  );
}
