import type { ReactNode } from "react";
import { v2DmSans, v2Inter, v2Mono } from "./fonts";
import theme from "./theme.module.css";

/**
 * The theme root of /new-home-stack-4-dec-v2. Loads Inter (with opsz), DM
 * Sans (the hero) and JetBrains Mono for this page only, and carries every `--v2-*` token from
 * theme.module.css. Wrap the whole page in it once.
 *
 * `data-v2-root` is how client primitives find it: DarkPage writes
 * `data-v2-theme="dark"` here, and the tokens flip for everything inside.
 */
export default function V2Root({ children }: { children: ReactNode }) {
  try {
    return (
      <main data-v2-root="" data-v2-theme="light" className={`${v2Inter.variable} ${v2DmSans.variable} ${v2Mono.variable} ${theme.root}`}>
        {children}
      </main>
    );
  } catch {
    return null;
  }
}
