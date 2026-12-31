"use client";

import { useEffect, useState } from "react";

type Locale = "en" | "ar";
type TranslationResponse = { text?: string; error?: string };
type TranslationState = { key: string; value: string };

const translations = new Map<string, Promise<string>>();

function requestTranslation(text: string, target: Locale): Promise<string> {
  const key = `${target}:${text}`;
  const cached = translations.get(key);
  if (cached) return cached;

  const pending = fetch("/api/translate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text, target }),
  }).then(async (response) => {
    const result = (await response.json()) as TranslationResponse;
    if (!response.ok || !result.text) {
      throw new Error(result.error ?? "Translation failed");
    }
    return result.text;
  });

  translations.set(key, pending);
  pending.catch(() => translations.delete(key));
  return pending;
}

export default function GoogleText({
  text,
  target,
  fallback,
  fallbackLang,
  className,
}: {
  text: string;
  target: Locale;
  fallback?: string;
  fallbackLang?: Locale;
  className?: string;
}) {
  const key = `${target}:${text}`;
  const [translation, setTranslation] = useState<TranslationState | null>(null);
  const translated = translation?.key === key;
  const display = translated ? translation.value : (fallback ?? text);
  const displayLang = translated ? target : (fallbackLang ?? target);

  useEffect(() => {
    let active = true;

    requestTranslation(text, target)
      .then((translated) => {
        if (active) setTranslation({ key, value: translated });
      })
      .catch(() => {
        // The render fallback remains visible if Google is unavailable.
      });

    return () => {
      active = false;
    };
  }, [key, target, text]);

  return (
    <span
      className={className}
      lang={displayLang}
      dir={displayLang === "ar" ? "rtl" : "ltr"}
    >
      {display}
    </span>
  );
}
