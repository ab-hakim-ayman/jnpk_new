import { defineRouting } from "next-intl/routing";

const routing = defineRouting({
  locales: ["en", "bn"],
  defaultLocale: "en",
});

export default routing;
