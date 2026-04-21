import { getRequestConfig } from "next-intl/server";
import type { AbstractIntlMessages } from "next-intl";
import { cookies } from "next/headers";

export default getRequestConfig(async ({ requestLocale }) => {
  // Get the locale from the cookie first (set by language switcher)
  const cookieStore = await cookies();
  let locale = cookieStore.get("next-intl-locale")?.value;

  // Fall back to requestLocale from next-intl
  if (!locale) {
    locale = await requestLocale;
  }

  // Default to English if no locale
  if (!locale) {
    locale = "en";
  }

  // Validate locale
  const validLocales = ["en", "bn"];
  if (!validLocales.includes(locale)) {
    locale = "en";
  }

  return {
    locale,
    timeZone: "Asia/Dhaka", // Required to prevent ENVIRONMENT_FALLBACK error
    messages: (await import(`../features/shared/i18n/locales/${locale}.json`)).default,
  } as { locale: string; messages: AbstractIntlMessages; timeZone: string };
});
