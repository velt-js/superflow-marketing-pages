import { isAmplitudeEnabled, type AmplitudeBrowser } from "./amplitude-client";

// Central Amplitude wrapper, ported from the source Angular app's
// `analytics.service.ts`. It buffers identify/track/page calls until both
// identification is settled and the lazily loaded Amplitude SDK has attached,
// so early events are never lost while keeping the SDK off the initial bundle.
//
// This marketing site has no login, so `skipIdentification()` is called
// once at bootstrap (see `instrumentation-client.ts`).

const LOG_PREFIX = "[Analytics]";
const PAGE_VIEW_EVENT = "Page View";
const MAX_PENDING_EVENTS = 100;

type PendingEvent =
  | { type: "identify"; userId: string; traits: Record<string, unknown> }
  | { type: "track"; eventName: string; properties: Record<string, unknown> }
  | { type: "page"; pageName: string; properties: Record<string, unknown> };

/**
 * Central Amplitude wrapper. Buffers calls until `identifyUser()` (or
 * `skipIdentification()`) and lazy Amplitude initialization complete.
 */
class AnalyticsService {
  private isIdentified = false;
  private amplitude: AmplitudeBrowser | null = null;
  private loadTrigger: (() => void) | null = null;
  private pendingEvents: PendingEvent[] = [];
  private defaultProperties: Record<string, unknown> = {};

  /**
   * Registers an eager loader callback used when an interaction fires before
   * the idle bootstrap timer runs.
   */
  public registerLoader(loader: () => void): void {
    this.loadTrigger = loader;
  }

  /**
   * Attaches the lazily loaded Amplitude module and flushes all buffered
   * identity and tracking calls in chronological order.
   */
  public attachAmplitude(amplitude: AmplitudeBrowser): void {
    try {
      this.amplitude = amplitude;
      if (this.isIdentified) {
        this.flushPendingEvents();
      }
    } catch (error) {
      console.error(`${LOG_PREFIX} attachAmplitude failed:`, error);
    }
  }

  /**
   * Merges properties (e.g. `{ sourcePlatform: "marketingSite" }`) into
   * every future tracked event and page view.
   *
   * @param properties Key/value pairs to merge into the default property set.
   * @returns Nothing; failures are logged and swallowed.
   */
  public setDefaultProperties(properties: Record<string, unknown>): void {
    try {
      this.defaultProperties = { ...this.defaultProperties, ...properties };
    } catch (error) {
      console.error(`${LOG_PREFIX} setDefaultProperties failed:`, error);
    }
  }

  /**
   * Associates subsequent events with a known user (e.g. after a demo/
   * waitlist form submit that captures an email) and flushes any buffered
   * events.
   *
   * @param userId Stable identifier for the user (e.g. their email).
   * @param traits Optional user properties to set on the Amplitude identity.
   * @returns Nothing; failures are logged and swallowed.
   */
  public identifyUser(userId: string, traits: Record<string, unknown> = {}): void {
    try {
      this.isIdentified = true;
      if (!isAmplitudeEnabled()) return;

      if (!this.amplitude) {
        this.enqueue({ type: "identify", userId, traits });
        this.loadTrigger?.();
        return;
      }

      this.applyIdentify(this.amplitude, userId, traits);
      this.flushPendingEvents();
    } catch (error) {
      console.error(`${LOG_PREFIX} identifyUser failed:`, error);
    }
  }

  /**
   * Marks the service as ready for anonymous-only apps (typical for a
   * marketing site with no auth) so events flush immediately once the SDK
   * attaches instead of waiting for an `identifyUser()` that never happens.
   *
   * @returns Nothing; failures are logged and swallowed.
   */
  public skipIdentification(): void {
    try {
      this.isIdentified = true;
      if (this.amplitude) {
        this.flushPendingEvents();
      }
    } catch (error) {
      console.error(`${LOG_PREFIX} skipIdentification failed:`, error);
    }
  }

  /**
   * Tracks a page view, buffering it until identification and SDK load finish.
   *
   * @param pageName Human/route identifier for the page (e.g. the pathname).
   * @param properties Optional extra properties for this page view.
   * @returns Nothing; failures are logged and swallowed.
   */
  public trackPage(pageName: string, properties: Record<string, unknown> = {}): void {
    try {
      if (!isAmplitudeEnabled()) return;
      if (!this.isIdentified || !this.amplitude) {
        this.enqueue({ type: "page", pageName, properties });
        return;
      }

      this.amplitude.track(PAGE_VIEW_EVENT, {
        pageName,
        ...this.defaultProperties,
        ...properties,
      });
    } catch (error) {
      console.error(`${LOG_PREFIX} trackPage failed:`, error);
    }
  }

  /**
   * Tracks a named event, buffering it until identification and SDK load finish.
   *
   * @param eventName Event name, ideally from `AnalyticsEvents` in events.ts.
   * @param properties Optional extra properties for this event.
   * @returns Nothing; failures are logged and swallowed.
   */
  public trackEvent(eventName: string, properties: Record<string, unknown> = {}): void {
    try {
      if (!isAmplitudeEnabled()) return;
      if (!this.isIdentified || !this.amplitude) {
        this.enqueue({ type: "track", eventName, properties });
        this.loadTrigger?.();
        return;
      }

      this.amplitude.track(eventName, {
        ...this.defaultProperties,
        ...properties,
      });
    } catch (error) {
      console.error(`${LOG_PREFIX} trackEvent failed:`, error);
    }
  }

  private enqueue(event: PendingEvent): void {
    if (this.pendingEvents.length >= MAX_PENDING_EVENTS) {
      this.pendingEvents.shift();
    }
    this.pendingEvents.push(event);
  }

  private applyIdentify(
    amp: AmplitudeBrowser,
    userId: string,
    traits: Record<string, unknown>,
  ): void {
    amp.setUserId(userId);
    const identifyObj = new amp.Identify();
    Object.entries(traits).forEach(([key, value]) =>
      identifyObj.set(key, value as never),
    );
    amp.identify(identifyObj);
  }

  /**
   * Replays every buffered event through the live SDK now that identification
   * and lazy loading have completed, then clears the buffer.
   *
   * @returns Nothing; failures are logged and swallowed.
   */
  private flushPendingEvents(): void {
    try {
      if (!this.amplitude) return;
      const amp = this.amplitude;
      const events = [...this.pendingEvents];
      this.pendingEvents = [];

      events.forEach((event) => {
        if (event.type === "identify") {
          this.applyIdentify(amp, event.userId, event.traits);
        } else if (event.type === "track") {
          this.trackEvent(event.eventName, event.properties);
        } else {
          this.trackPage(event.pageName, event.properties);
        }
      });
    } catch (error) {
      console.error(`${LOG_PREFIX} flushPendingEvents failed:`, error);
    }
  }
}

/** Singleton: one instance for the whole app (Angular `@Injectable('root')`). */
export const analytics = new AnalyticsService();
