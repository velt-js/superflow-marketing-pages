// Client-side Amplitude bootstrap. Invoked from `instrumentation-client.ts`
// after first paint / browser idle so the ~217 KB Amplitude + Session Replay
// SDK stays off the initial pre-hydration critical path while `analytics-service.ts`
// buffers any early page views or clicks and replays them once attached.
//
// Amplitude Browser SDK keys are client-side by design (they end up in the
// bundled JS). The API key is `NEXT_AMPLITUDE_API_KEY`, which has no
// `NEXT_PUBLIC_` prefix, so `next.config.ts` lists it under `env` to have it
// inlined. The other settings below use `NEXT_PUBLIC_` vars. Either way Next
// replaces them at build time, so they MUST be referenced as static
// `process.env.*` lookups (never via a computed key) or they will not be
// replaced.

export type AmplitudeBrowser = typeof import("@amplitude/analytics-browser");

const LOG_PREFIX = "[Analytics]";

const AMPLITUDE_API_KEY = process.env.NEXT_AMPLITUDE_API_KEY;

// Only production builds initialize Amplitude, so local `next dev` and test
// runs never pollute analytics with real traffic. Every non-dev deploy
// (staging, preview, production) runs `next build`, which sets NODE_ENV to
// "production", so this single check covers all prod-like environments.
const IS_PROD_LIKE_ENV = process.env.NODE_ENV === "production";

let initPromise: Promise<AmplitudeBrowser | null> | null = null;

/**
 * Returns true when Amplitude should initialize in this build (production
 * build with a configured API key).
 */
export function isAmplitudeEnabled(): boolean {
  return Boolean(IS_PROD_LIKE_ENV && AMPLITUDE_API_KEY);
}

/**
 * Reads the Session Replay sample rate (0 to 1) from the environment, falling
 * back to 0 (recording disabled) for any missing or non-numeric value.
 *
 * @returns The parsed sample rate, clamped to a finite number.
 */
function getSessionReplaySampleRate(): number {
  try {
    const rawSampleRate = process.env.NEXT_PUBLIC_AMPLITUDE_SESSION_REPLAY_SAMPLE_RATE;
    const parsedSampleRate = Number(rawSampleRate);
    return Number.isFinite(parsedSampleRate) ? parsedSampleRate : 0;
  } catch (error) {
    console.error(`${LOG_PREFIX} Failed to read session replay sample rate:`, error);
    return 0;
  }
}

/**
 * Dynamically loads and initializes the Amplitude Browser SDK plus the optional
 * Session Replay plugin. Safe to call multiple times (memoized). No-ops and
 * avoids downloading any SDK chunk when the API key is missing or the build is
 * not production.
 *
 * @returns The initialized Amplitude module, or null when disabled or failed.
 */
export function initAmplitude(): Promise<AmplitudeBrowser | null> {
  if (!IS_PROD_LIKE_ENV || !AMPLITUDE_API_KEY) {
    return Promise.resolve(null);
  }
  if (initPromise) {
    return initPromise;
  }

  initPromise = (async () => {
    try {
      const amplitude = await import("@amplitude/analytics-browser");

      const sampleRate = getSessionReplaySampleRate();
      if (sampleRate > 0) {
        const { sessionReplayPlugin } = await import(
          "@amplitude/plugin-session-replay-browser"
        );
        const sessionReplayTracking = sessionReplayPlugin({
          sampleRate,
          trackServerUrl:
            process.env.NEXT_PUBLIC_AMPLITUDE_SESSION_REPLAY_TRACK_PROXY_URL || undefined,
          configServerUrl:
            process.env.NEXT_PUBLIC_AMPLITUDE_SESSION_REPLAY_CONFIG_PROXY_URL || undefined,
        });
        amplitude.add(sessionReplayTracking);
      }

      amplitude.init(AMPLITUDE_API_KEY, {
        autocapture: {
          attribution: true,
          // Page views are tracked manually via `use-page-view.ts` so we can
          // attach custom properties (path, query, etc.) per navigation.
          pageViews: false,
          sessions: true,
          formInteractions: false,
          fileDownloads: false,
          // Required for Amplitude Heatmaps: captures "Element clicked"/"Element
          // changed" events carrying the CSS `Element Selector`, which powers
          // click + selector heatmaps. Note this increases event volume (every
          // click on a/button/input/etc becomes an event).
          elementInteractions: true,
          // Required for Amplitude Heatmaps: adds the `[Amplitude] Page URL`
          // property to events so heatmaps can match/filter by page URL.
          pageUrlEnrichment: true,
          frustrationInteractions: true,
          webVitals: true,
          networkTracking: {
            captureRules: [{ statusCodeRange: "400-599" }],
            ignoreAmplitudeRequests: true,
          },
        },
        // Optional same-origin/CDN reverse proxy to dodge ad blockers that
        // block amplitude.com/*. Blank falls back to Amplitude's endpoint.
        serverUrl: process.env.NEXT_PUBLIC_AMPLITUDE_EVENT_PROXY_URL || undefined,
      });

      return amplitude;
    } catch (error) {
      console.error(`${LOG_PREFIX} Failed to initialize Amplitude:`, error);
      return null;
    }
  })();

  return initPromise;
}
