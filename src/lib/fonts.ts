import { Geist, Geist_Mono, Instrument_Serif } from "next/font/google";

export const sans = Geist({ subsets: ["latin"], variable: "--font-sans", display: "swap" });
export const mono = Geist_Mono({ subsets: ["latin"], variable: "--font-mono", display: "swap", weight: ["400", "500"] });
export const serif = Instrument_Serif({ subsets: ["latin"], variable: "--font-serif", display: "swap", weight: "400", style: ["italic", "normal"] });

export const fontVars = `${sans.variable} ${mono.variable} ${serif.variable}`;
