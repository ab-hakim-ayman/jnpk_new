// Backend i18n utility for API routes
// Uses src/messages/ directory for API translations

import enMessages from "@/features/shared/messages/en.json";
import bnMessages from "@/features/shared/messages/bn.json";

// Supported locales
const validLocales = ["en", "bn"];

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Messages = Record<string, any>;

// Backend i18n messages
const messages: Record<string, Messages> = {
  en: enMessages,
  bn: bnMessages,
};

// Get translations for a locale - returns object with .t() method
export function getTranslations(locale: string) {
  const lang = messages[locale] || messages.en;

  return {
    t: (key: string, params?: Record<string, string | number>): string => {
      const keys = key.split(".");
      let value: unknown = lang;

      for (const k of keys) {
        if (value && typeof value === "object") {
          value = (value as Record<string, unknown>)[k];
        } else {
          return key;
        }
      }

      if (typeof value !== "string") {
        return key;
      }

      // Replace params like {{name}}
      if (params) {
        return value.replace(/\{\{(\w+)\}\}/g, (_, paramKey) => {
          return String(params[paramKey] ?? `{{${paramKey}}}`);
        });
      }

      return value;
    },
  };
}

// Get locale from request headers (for API routes)
export function getLocaleFromHeaders(headerList: Headers | null): string {
  if (!headerList) return "en";

  const acceptLanguage = headerList.get("accept-language");

  if (acceptLanguage) {
    // Parse accept-language header
    const locales = acceptLanguage
      .split(",")
      .map((lang) => lang.split(";")[0].trim().toLowerCase());

    // Check for supported locales
    for (const locale of locales) {
      if (messages[locale]) {
        return locale;
      }
    }
  }

  return "en";
}

// Legacy async getTranslations for backward compatibility
export async function getTranslationsAsync(locale?: string) {
  let currentLocale = locale || "en";

  if (!validLocales.includes(currentLocale)) {
    currentLocale = "en";
  }

  return messages[currentLocale];
}

// Standalone translation function
export function t(
  translations: Record<string, unknown>,
  key: string,
  params?: Record<string, string | number>,
): string {
  const keys = key.split(".");
  let value: unknown = translations;

  for (const k of keys) {
    if (value && typeof value === "object" && k in value) {
      value = (value as Record<string, unknown>)[k];
    } else {
      return key;
    }
  }

  if (typeof value !== "string") {
    return key;
  }

  // Replace params
  if (params) {
    return value.replace(/\{\{(\w+)\}\}/g, (_, paramKey) => {
      return String(params[paramKey] ?? `{{${paramKey}}}`);
    });
  }

  return value;
}
