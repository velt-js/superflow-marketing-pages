"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import type { HeroAudienceId } from "./content";

type AudienceContextValue = {
  audienceId: HeroAudienceId;
  setAudienceId: (next: HeroAudienceId) => void;
};

const AudienceContext = createContext<AudienceContextValue>({
  audienceId: "all",
  setAudienceId: () => undefined,
});

/**
 * Shares the hero's audience tab selection (All teams, Agencies, Web teams)
 * across the v2 homepage so downstream copy can tailor itself without making
 * every section a client component.
 */
export function AudienceProvider({ children }: { children: ReactNode }) {
  const [audienceId, setAudienceId] = useState<HeroAudienceId>("all");

  return (
    <AudienceContext.Provider value={{ audienceId, setAudienceId }}>
      {children}
    </AudienceContext.Provider>
  );
}

/** Reads the active hero audience tab and its setter. */
export function useAudience(): AudienceContextValue {
  return useContext(AudienceContext);
}

/** Renders the copy matching the currently selected hero audience tab. */
export function AudienceText({ byAudience }: { byAudience: Record<HeroAudienceId, string> }) {
  const { audienceId } = useAudience();
  return <>{byAudience[audienceId] ?? byAudience.all}</>;
}
