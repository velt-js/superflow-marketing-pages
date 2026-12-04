"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import { GlobeIcon } from "@/components/home-2026/HeroIcons";
import { START_APP_URL, URL_EMPTY_MESSAGE, URL_INVALID_MESSAGE, URL_PLACEHOLDER } from "../content";
import s from "./HeroForm.module.css";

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
 * with the URL as `?url=`. Only the look is new: a 10px-radius field on the
 * surface gray with the blue pill beside it (stacked on phones).
 */
export default function HeroForm({ submitLabel }: { submitLabel: string }) {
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
      window.location.href = `${START_APP_URL}?url=${encodeURIComponent(normalizedUrl)}`;
    } catch {
      setErrorMessage(URL_INVALID_MESSAGE);
    }
  }

  return (
    <form className={s.form} onSubmit={handleSubmit} noValidate>
      <div className={s.row}>
        <label className={`${s.field} ${errorMessage ? s.fieldError : ""}`}>
          <GlobeIcon size={20} className={s.icon} />
          <input
            className={s.input}
            type="text"
            inputMode="url"
            autoComplete="url"
            aria-label={URL_PLACEHOLDER}
            aria-invalid={errorMessage ? true : undefined}
            aria-describedby={errorMessage ? "v2-hero-url-error" : undefined}
            placeholder={URL_PLACEHOLDER}
            value={websiteUrl}
            onChange={handleUrlChange}
            required
          />
        </label>
        <button type="submit" className={s.submit}>
          {submitLabel}
        </button>
      </div>
      {errorMessage ? (
        <p id="v2-hero-url-error" className={s.error} role="alert">
          {errorMessage}
        </p>
      ) : null}
    </form>
  );
}
