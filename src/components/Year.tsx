"use client";
import { useEffect, useState } from "react";

/** Ano automático: usa o ano do build e corrige no navegador, se mudou. */
export function Year() {
  const [y, setY] = useState(() => new Date().getFullYear());
  useEffect(() => setY(new Date().getFullYear()), []);
  return <>{y}</>;
}
