import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { ReduxProvider } from "@/features/shared/store/Provider";
import Header from "@/features/shared/components/layout/Header";
import Footer from "@/features/shared/components/layout/Footer";
import IntlProvider from "@/features/shared/components/IntlProvider";
import { routing } from "@/features/shared/i18n/routing";
import { ClientProviders } from "@/features/shared/components/providers/ClientProviders";
import { cookies } from "next/headers";
import { getMessages } from "next-intl/server";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "My Next App",
  description: "A modern Next.js app with Redux and TailwindCSS",
};

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  // Get locale from cookie directly (next-intl uses 'next-intl-locale' cookie)
  const cookieStore = await cookies();
  const localeCookie = cookieStore.get("next-intl-locale")?.value;

  // Validate locale - use default if not found or invalid
  const validLocales = routing.locales;
  const locale = validLocales.includes(
    localeCookie as (typeof validLocales)[number],
  )
    ? localeCookie
    : routing.defaultLocale;

  // Get messages - next-intl will automatically use the locale from the cookie
  const messages = await getMessages();

  return (
    <html lang={locale} suppressHydrationWarning>
      <body
        suppressHydrationWarning
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-gray-50 dark:bg-gray-900 transition-colors min-h-screen flex flex-col`}
      >
        <ReduxProvider>
          <ClientProviders>
            <IntlProvider
              locale={locale as (typeof routing.locales)[number]}
              messages={messages}
            >
              <Header />
              <main className="flex-1 pt-16 md:pt-20">{children}</main>
              <Footer />
            </IntlProvider>
          </ClientProviders>
        </ReduxProvider>
      </body>
    </html>
  );
}
