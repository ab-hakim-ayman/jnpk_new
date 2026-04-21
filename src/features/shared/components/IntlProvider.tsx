"use client";

import { ReactNode } from "react";
import { NextIntlClientProvider } from "next-intl";
import { AbstractIntlMessages } from "next-intl";

export default function IntlProvider({
  children,
  messages,
  locale,
}: {
  children: ReactNode;
  messages: AbstractIntlMessages;
  locale: string;
}) {
  return (
    <NextIntlClientProvider
      messages={messages}
      locale={locale}
      timeZone="Asia/Dhaka"
    >
      {children}
    </NextIntlClientProvider>
  );
}
