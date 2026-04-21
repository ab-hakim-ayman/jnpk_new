"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";

export default function PricingPage() {
  const t = useTranslations("PricingPage");

  const plans = [
    {
      name: t("plans.free.name"),
      price: t("plans.free.price"),
      period: t("plans.free.period"),
      description: t("plans.free.description"),
      features: [
        t("plans.free.feature1"),
        t("plans.free.feature2"),
        t("plans.free.feature3"),
        t("plans.free.feature4"),
        t("plans.free.feature5"),
      ],
      cta: t("plans.free.cta"),
      popular: false,
    },
    {
      name: t("plans.pro.name"),
      price: t("plans.pro.price"),
      period: t("plans.pro.period"),
      description: t("plans.pro.description"),
      features: [
        t("plans.pro.feature1"),
        t("plans.pro.feature2"),
        t("plans.pro.feature3"),
        t("plans.pro.feature4"),
        t("plans.pro.feature5"),
        t("plans.pro.feature6"),
      ],
      cta: t("plans.pro.cta"),
      popular: true,
    },
    {
      name: t("plans.enterprise.name"),
      price: t("plans.enterprise.price"),
      period: t("plans.enterprise.period"),
      description: t("plans.enterprise.description"),
      features: [
        t("plans.enterprise.feature1"),
        t("plans.enterprise.feature2"),
        t("plans.enterprise.feature3"),
        t("plans.enterprise.feature4"),
        t("plans.enterprise.feature5"),
        t("plans.enterprise.feature6"),
      ],
      cta: t("plans.enterprise.cta"),
      popular: false,
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <section className="bg-gradient-to-r from-blue-600 to-indigo-600 pt-32 pb-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl sm:text-5xl font-bold text-white mb-4">
            {t("title")}
          </h1>
          <p className="text-xl text-blue-100 max-w-2xl mx-auto">
            {t("description")}
          </p>
        </div>
      </section>

      {/* Pricing Cards */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {plans.map((plan, index) => (
              <div
                key={index}
                className={`relative bg-white dark:bg-gray-800 rounded-2xl p-8 shadow-lg ${
                  plan.popular ? "ring-2 ring-blue-500 scale-105" : ""
                }`}
              >
                {plan.popular && (
                  <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                    <span className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-4 py-1 rounded-full text-sm font-medium">
                      {t("mostPopular")}
                    </span>
                  </div>
                )}

                <div className="text-center mb-8">
                  <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                    {plan.name}
                  </h3>
                  <div className="flex items-baseline justify-center gap-1">
                    <span className="text-4xl font-bold text-gray-900 dark:text-white">
                      {plan.price}
                    </span>
                    <span className="text-gray-500 dark:text-gray-400">
                      {plan.period}
                    </span>
                  </div>
                  <p className="text-gray-500 dark:text-gray-400 mt-2">
                    {plan.description}
                  </p>
                </div>

                <ul className="space-y-4 mb-8">
                  {plan.features.map((feature, i) => (
                    <li key={i} className="flex items-center gap-3">
                      <svg
                        className="w-5 h-5 text-green-500 flex-shrink-0"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path
                          fillRule="evenodd"
                          d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                          clipRule="evenodd"
                        />
                      </svg>
                      <span className="text-gray-600 dark:text-gray-300">
                        {feature}
                      </span>
                    </li>
                  ))}
                </ul>

                <Link
                  href="/auth/register"
                  className={`block w-full py-3 text-center rounded-lg font-semibold transition duration-300 ${
                    plan.popular
                      ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700"
                      : "bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white hover:bg-gray-200 dark:hover:bg-gray-600"
                  }`}
                >
                  {plan.cta}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-20 bg-white dark:bg-gray-800">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white text-center mb-12">
            {t("faq.title")}
          </h2>
          <div className="space-y-6">
            <FAQItem question={t("faq.q1")} answer={t("faq.a1")} />
            <FAQItem question={t("faq.q2")} answer={t("faq.a2")} />
            <FAQItem question={t("faq.q3")} answer={t("faq.a3")} />
            <FAQItem question={t("faq.q4")} answer={t("faq.a4")} />
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-gradient-to-r from-blue-600 to-indigo-600">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold text-white mb-6">
            {t("cta.title")}
          </h2>
          <p className="text-xl text-blue-100 mb-10">{t("cta.description")}</p>
          <Link
            href="/contact"
            className="inline-block px-8 py-4 text-base font-semibold text-blue-600 bg-white rounded-full hover:bg-gray-100 transition duration-300"
          >
            {t("cta.contactSales")}
          </Link>
        </div>
      </section>
    </div>
  );
}

function FAQItem({ question, answer }: { question: string; answer: string }) {
  return (
    <div className="border-b border-gray-200 dark:border-gray-700 pb-6">
      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
        {question}
      </h3>
      <p className="text-gray-600 dark:text-gray-400">{answer}</p>
    </div>
  );
}
