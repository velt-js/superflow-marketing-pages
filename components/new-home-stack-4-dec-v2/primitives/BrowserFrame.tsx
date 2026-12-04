import type { CSSProperties, ReactNode } from "react";
import s from "./BrowserFrame.module.css";

/**
 * A mock browser window in light-gray line art: a 1px frame, an 8px radius,
 * a top bar with three dots. Put a screenshot or any picture inside as
 * children, or leave it empty and pick a wireframe with `skeleton`:
 * "page" (a hero block and two columns) or "list" (rows with dots).
 * Set its width from outside (className or style). Decorative.
 */
export function BrowserFrame({
  skeleton = "page",
  className,
  style,
  children,
}: {
  skeleton?: "page" | "list" | "none";
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
}) {
  try {
    return (
      <div className={[s.frame, className].filter(Boolean).join(" ")} style={style} aria-hidden={children ? undefined : true}>
        <div className={s.bar}>
          <span className={s.dot} />
          <span className={s.dot} />
          <span className={s.dot} />
        </div>
        <div className={s.view}>
          {children ??
            (skeleton === "page" ? (
              <div className={s.page}>
                <span className={s.avatar} />
                <span className={`${s.block} ${s.tall}`} />
                <span className={`${s.bar1} ${s.lineBlock}`} />
                <span className={`${s.bar2} ${s.lineBlock}`} />
                <span className={`${s.block} ${s.wide}`} />
                <span className={`${s.block} ${s.half}`} />
                <span className={`${s.block} ${s.half}`} />
              </div>
            ) : skeleton === "list" ? (
              <div className={s.list}>
                {[72, 58, 64, 40].map((width) => (
                  <span key={width} className={s.row}>
                    <span className={s.rowDot} />
                    <span className={s.lineBlock} style={{ width: `${width}%` }} />
                  </span>
                ))}
              </div>
            ) : null)}
        </div>
      </div>
    );
  } catch {
    return null;
  }
}
