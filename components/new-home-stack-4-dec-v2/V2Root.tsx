import type { ReactNode } from "react";
import { AudienceProvider } from "./AudienceContext";
import { v2DmSans, v2Inter, v2Mono } from "./fonts";
import theme from "./theme.module.css";

/**
 * The theme root of the homepage and the sample report. Loads Inter (with opsz), DM
 * Sans (the hero) and JetBrains Mono for those pages only, and carries every `--v2-*` token from
 * theme.module.css. Wrap the whole page in it once.
 *
 * `data-v2-root` is how client primitives find it: DarkPage writes
 * `data-v2-theme="dark"` here, and the tokens flip for everything inside.
 */
export default function V2Root({ children }: { children: ReactNode }) {
  try {
    return (
      <main data-v2-root="" data-v2-theme="light" className={`${v2Inter.variable} ${v2DmSans.variable} ${v2Mono.variable} ${theme.root}`}>
        <AudienceProvider>{children}</AudienceProvider>
      </main>
    );
  } catch {
    return null;
  }
}
