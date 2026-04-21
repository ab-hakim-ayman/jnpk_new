"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";

export default function FeaturesPage() {
  const t = useTranslations("FeaturesPage");

  const features = [
    {
      title: t("secureAuth.title"),
      description: t("secureAuth.description"),
      icon: "🔐",
      details: [
        t("secureAuth.detail1"),
        t("secureAuth.detail2"),
        t("secureAuth.detail3"),
        t("secureAuth.detail4"),
        t("secureAuth.detail5"),
      ],
    },
    {
      title: t("userManagement.title"),
      description: t("userManagement.description"),
      icon: "👥",
      details: [
        t("userManagement.detail1"),
        t("userManagement.detail2"),
        t("userManagement.detail3"),
        t("userManagement.detail4"),
        t("userManagement.detail5"),
      ],
    },
    {
      title: t("profileSystem.title"),
      description: t("profileSystem.description"),
      icon: "📝",
      details: [
        t("profileSystem.detail1"),
        t("profileSystem.detail2"),
        t("profileSystem.detail3"),
        t("profileSystem.detail4"),
        t("profileSystem.detail5"),
      ],
    },
    {
      title: t("restfulApis.title"),
      description: t("restfulApis.description"),
      icon: "🔌",
      details: [
        t("restfulApis.detail1"),
        t("restfulApis.detail2"),
        t("restfulApis.detail3"),
        t("restfulApis.detail4"),
        t("restfulApis.detail5"),
      ],
    },
    {
      title: t("techStack.title"),
      description: t("techStack.description"),
      icon: "⚡",
      details: [
        t("techStack.detail1"),
        t("techStack.detail2"),
        t("techStack.detail3"),
        t("techStack.detail4"),
        t("techStack.detail5"),
      ],
    },
    {
      title: t("devExperience.title"),
      description: t("devExperience.description"),
      icon: "🛠️",
      details: [
        t("devExperience.detail1"),
        t("devExperience.detail2"),
        t("devExperience.detail3"),
        t("devExperience.detail4"),
        t("devExperience.detail5"),
      ],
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

      {/* Features Grid */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <div
                key={index}
                className="bg-white dark:bg-gray-800 rounded-2xl p-8 shadow-lg hover:shadow-xl transition duration-300"
              >
                <div className="text-4xl mb-4">{feature.icon}</div>
                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-3">
                  {feature.title}
                </h3>
                <p className="text-gray-600 dark:text-gray-300 mb-4">
                  {feature.description}
                </p>
                <ul className="space-y-2">
                  {feature.details.map((detail, i) => (
                    <li
                      key={i}
                      className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400"
                    >
                      <svg
                        className="w-4 h-4 text-green-500 flex-shrink-0"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path
                          fillRule="evenodd"
                          d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                          clipRule="evenodd"
                        />
                      </svg>
                      {detail}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Tech Stack */}
      <section className="py-20 bg-white dark:bg-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
              {t("techSection.title")}
            </h2>
            <p className="text-gray-600 dark:text-gray-300">
              {t("techSection.description")}
            </p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-8">
            {[
              "Next.js",
              "TypeScript",
              "React",
              "Prisma",
              "MySQL",
              "Tailwind",
              "Redux",
              "JWT",
              "Docker",
              "Node.js",
              "Express",
              "Zod",
            ].map((tech) => (
              <div
                key={tech}
                className="flex items-center justify-center p-4 bg-gray-100 dark:bg-gray-700 rounded-xl"
              >
                <span className="font-semibold text-gray-700 dark:text-gray-300">
                  {tech}
                </span>
              </div>
            ))}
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
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/auth/register"
              className="px-8 py-4 text-base font-semibold text-blue-600 bg-white rounded-full hover:bg-gray-100 transition duration-300"
            >
              {t("cta.createAccount")}
            </Link>
            <Link
              href="/docs"
              className="px-8 py-4 text-base font-semibold text-white border-2 border-white rounded-full hover:bg-white/10 transition duration-300"
            >
              {t("cta.viewDocs")}
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
