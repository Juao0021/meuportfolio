import type { Metadata } from "next";
import "@/styles/globals.css";
import { fontVars } from "@/lib/fonts";
import { Mark } from "@/components/Logo";

export const metadata: Metadata = { title: "404 · NEXORA", robots: { index: false } };

export default function GlobalNotFound() {
  return (
    <html lang="pt-BR" className={fontVars}>
      <body>
        <main className="nf">
          <div className="nf__inner">
            <Mark id="nf" className="brand__mark" />
            <p className="nf__code" aria-hidden="true">404</p>
            <h1 className="h3">Esta página não existe. <span className="muted" lang="en">/ This page doesn&apos;t exist.</span></h1>
            <div style={{ display: "flex", gap: 12, flexWrap: "wrap", justifyContent: "center" }}>
              <a className="btn btn--primary" href="/">Voltar ao início</a>
              <a className="btn btn--ghost" href="/en" lang="en">Back to home</a>
            </div>
          </div>
        </main>
      </body>
    </html>
  );
}
