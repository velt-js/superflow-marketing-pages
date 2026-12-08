import localFont from "next/font/local";

/*
 * The faces of the homepage, scoped to the pages that use V2Root: only V2Root
 * imports this module, so only those routes preload the files.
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
 * DM Sans, weights 100 to 1000, opsz 9 to 40: the hero's face, as the Figma
 * design sets it (the rest of the page is Inter). Exposes `--v2-font-dm`.
 */
export const v2DmSans = localFont({
  src: "./fonts/dm-sans-opsz-variable.woff2",
  weight: "100 1000",
  style: "normal",
  display: "swap",
  variable: "--v2-font-dm",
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
