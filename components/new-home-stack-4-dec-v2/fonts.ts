import localFont from "next/font/local";

/*
 * The two faces of /new-home-stack-4-dec-v2, scoped to that page: only V2Root
 * imports this module, so only that route preloads the files.
 *
 * Self-hosted like app/fonts (see app/fonts/README.md for why the repo does
 * not use next/font/google). Both are the Google Fonts variable builds, latin
 * subset, OFL licensed (fonts/OFL.txt).
 *
 * Inter carries its `opsz` axis (14 to 32). With `font-optical-sizing: auto`
 * (set on the theme root) the browser picks the Display cut for large type on
 * its own, which is the Inter Display look the design calls for, from one file.
 */

/** Inter, weights 100 to 900, opsz 14 to 32. Exposes `--v2-font-inter`. */
export const v2Inter = localFont({
  src: "./fonts/inter-opsz-variable.woff2",
  weight: "100 900",
  style: "normal",
  display: "swap",
  variable: "--v2-font-inter",
  adjustFontFallback: "Arial",
});

/**
 * JetBrains Mono, weights 100 to 800. Exposes `--v2-font-mono`. Only used for
 * tiny uppercase labels, so it is not preloaded.
 */
export const v2Mono = localFont({
  src: "./fonts/jetbrains-mono-variable.woff2",
  weight: "100 800",
  style: "normal",
  display: "swap",
  preload: false,
  variable: "--v2-font-mono",
  adjustFontFallback: false,
});
