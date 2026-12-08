import type { CSSProperties, ReactNode } from "react";
import s from "./AppTile.module.css";

/**
 * A glass app-icon tile, 60x60 with a 10px radius and a 30px icon in the
 * middle (pass the icon as children: a brand mark from
 * components/integration-2026/IntegrationBrandMarks fits). `size="sm"` is
 * 44x44 with a 22px icon. Give `label` when the tile means something to a
 * screen reader; without it the tile is decorative and hidden from one.
 */
export function AppTile({
  label,
  size = "md",
  className,
  style,
  children,
}: {
  label?: string;
  size?: "md" | "sm";
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
}) {
  try {
    return (
      <span
        className={[s.tile, s[size], className].filter(Boolean).join(" ")}
        style={style}
        role={label ? "img" : undefined}
        aria-label={label}
        aria-hidden={label ? undefined : true}
      >
        <span className={s.icon}>{children}</span>
      </span>
    );
  } catch {
    return null;
  }
}
