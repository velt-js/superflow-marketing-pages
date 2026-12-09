"use client";

import { useState, type ChangeEvent, type FormEvent, type ReactNode } from "react";
import { GlobeIcon } from "@/components/home-2026/HeroIcons";
import { analytics } from "@/lib/analytics/analytics-service";
import { AnalyticsEvents, AnalyticsSource } from "@/lib/analytics/events";
import { START_APP_URL, URL_EMPTY_MESSAGE, URL_INVALID_MESSAGE, URL_PLACEHOLDER, type HeroAudienceId } from "../content";
import s from "./HeroForm.module.css";

/** The world icon the Figma design puts in the stacked field. */
const HERO_WORLD_ICON = "/images/new-home-v2/hero/world.svg";

/**
 * Trim the input and add `https://` when no scheme was typed. "" when empty.
 * Same rule as HeroUrlForm's normalizeWebsiteUrl.
 * @param rawUrl - What the reader typed.
 */
function normalizeWebsiteUrl(rawUrl: string): string {
  try {
    const trimmedUrl = rawUrl?.trim() ?? "";
    if (!trimmedUrl) return "";
    return /^https?:\/\//i.test(trimmedUrl) ? trimmedUrl : `https://${trimmedUrl}`;
  } catch {
    return "";
  }
}

/**
 * Whether the absolute URL parses and has a plausible host ("example.com",
 * not "asdf"). Same rule as HeroUrlForm's isValidWebsiteUrl.
 * @param candidateUrl - Absolute URL, scheme already added.
 */
function isValidWebsiteUrl(candidateUrl: string): boolean {
  try {
    const hostname = new URL(candidateUrl)?.hostname ?? "";
    return /^[a-z0-9-]+(\.[a-z0-9-]+)+$/i.test(hostname);
  } catch {
    return false;
  }
}

/**
 * The v2 hero's URL form. It behaves exactly like HeroUrlForm
 * (components/home-2026/HeroUrlForm.tsx): same normalizing, same validation
 * and messages, and on success it sends the browser to the app's start page
 * with the URL as `?url=`. Only the look is new.
 *
 * - `row` (the Ask section): a 10px-radius field on the surface gray with the
 *   blue pill beside it (stacked on phones).
 * - `stack` (the hero, from the Figma design): three square 59px rows, one
 *   under the other: the field, then `middle` (the agents row), then a black
 *   button across the full width.
 */
export default function HeroForm({
  submitLabel,
  variant = "row",
  placeholder = URL_PLACEHOLDER,
  middle,
  segment,
}: {
  submitLabel: string;
  variant?: "row" | "stack";
  placeholder?: string;
  /** Stack only: what sits between the field and the button. */
  middle?: ReactNode;
  /** Selected hero audience lens, passed to onboarding and Amplitude. */
  segment?: HeroAudienceId;
}) {
  const [websiteUrl, setWebsiteUrl] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const normalizedUrl = normalizeWebsiteUrl(websiteUrl);

  function handleUrlChange(event: ChangeEvent<HTMLInputElement>) {
    try {
      setWebsiteUrl(event?.target?.value ?? "");
      setErrorMessage("");
    } catch {
      setWebsiteUrl("");
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    try {
      event?.preventDefault();
      if (!normalizedUrl) {
        setErrorMessage(URL_EMPTY_MESSAGE);
        return;
      }
      if (!isValidWebsiteUrl(normalizedUrl)) {
        setErrorMessage(URL_INVALID_MESSAGE);
        return;
      }
      analytics.trackEvent(AnalyticsEvents.HERO_CTA_CLICKED, {
        source: variant === "stack" ? AnalyticsSource.HERO : AnalyticsSource.CTA_BANNER,
        audience: segment ?? "all",
      });
      const segmentParam = segment && segment !== "all" ? `&segment=${encodeURIComponent(segment)}` : "";
      window.location.href = `${START_APP_URL}?url=${encodeURIComponent(normalizedUrl)}${segmentParam}`;
    } catch {
      setErrorMessage(URL_INVALID_MESSAGE);
    }
  }

  const stack = variant === "stack";
  const errorId = stack ? "v2-hero-url-error" : "v2-ask-url-error";

  const field = (
    <label className={`${s.field} ${errorMessage ? s.fieldError : ""}`}>
      {stack ? (
        // eslint-disable-next-line @next/next/no-img-element -- an 18px icon from the design, no optimizing to do
        <img src={HERO_WORLD_ICON} alt="" width={18} height={18} className={s.icon} />
      ) : (
        <GlobeIcon size={20} className={s.icon} />
      )}
      <input
        className={s.input}
        type="text"
        inputMode="url"
        autoComplete="url"
        aria-label={placeholder}
        aria-invalid={errorMessage ? true : undefined}
        aria-describedby={errorMessage ? errorId : undefined}
        placeholder={placeholder}
        value={websiteUrl}
        onChange={handleUrlChange}
        required
      />
    </label>
  );
  const submit = (
    <button type="submit" className={s.submit}>
      {submitLabel}
    </button>
  );

  return (
    <form className={`${s.form} ${stack ? s.stack : ""}`} onSubmit={handleSubmit} noValidate>
      {stack ? (
        <div className={s.rows}>
          {field}
          {middle}
          {submit}
        </div>
      ) : (
        <div className={s.row}>
          {field}
          {submit}
        </div>
      )}
      {errorMessage ? (
        <p id={errorId} className={s.error} role="alert">
          {errorMessage}
        </p>
      ) : null}
    </form>
  );
}
