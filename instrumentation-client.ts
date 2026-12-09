// Next.js client instrumentation entry point (App Router, v15.3+). Runs once
// after the HTML document loads but before React hydration.
//
// We configure analytics defaults synchronously and defer the ~217 KB
// Amplitude + Session Replay dynamic import until browser idle (or the first
// tracked user action). `analytics` buffers early page views and clicks and
// replays them once Amplitude finishes initializing.

import { initAmplitude, isAmplitudeEnabled } from "@/lib/analytics/amplitude-client";
import { analytics } from "@/lib/analytics/analytics-service";

let started = false;

function startAmplitude(): void {
  if (started || !isAmplitudeEnabled()) return;
  started = true;
  void initAmplitude().then((amp) => {
    if (amp) analytics.attachAmplitude(amp);
  });
}

try {
  analytics.setDefaultProperties({ sourcePlatform: "marketingSite" });
  analytics.skipIdentification();
  analytics.registerLoader(startAmplitude);

  if (isAmplitudeEnabled() && typeof window !== "undefined") {
    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
    };
    if (typeof win.requestIdleCallback === "function") {
      win.requestIdleCallback(startAmplitude, { timeout: 1500 });
    } else {
      window.setTimeout(startAmplitude, 1200);
    }
  }
} catch (error) {
  console.error("[Analytics] Client instrumentation bootstrap failed:", error);
}
