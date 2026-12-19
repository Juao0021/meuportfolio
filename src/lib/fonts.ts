import { Geist, Geist_Mono, Michroma, Sora } from "next/font/google";

export const sans = Geist({ subsets: ["latin"], variable: "--font-sans", display: "swap" });
export const mono = Geist_Mono({ subsets: ["latin"], variable: "--font-mono", display: "swap", weight: ["400", "500"] });
export const display = Sora({ subsets: ["latin"], variable: "--font-display", display: "swap", weight: ["300", "400", "500"] });
export const brand = Michroma({ subsets: ["latin"], variable: "--font-brand", display: "swap", weight: "400" });

export const fontVars = `${sans.variable} ${mono.variable} ${display.variable} ${brand.variable}`;
