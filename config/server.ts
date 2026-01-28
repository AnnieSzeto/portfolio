import { siteConfig } from "./site";

export const serverConfig = {
  ...siteConfig,
  translations: {
    en: () => import("../locales/en.json"),
    cn: () => import("../locales/cn.json"),
    hk: () => import("../locales/hk.json"),
  },
  // Add server-only stuff
  apiKeys: {
    // secrets here
  },
  csp: {
    // CSP config
    "frame-src": [
      "'self'",
      "https://www.google.com",
      "https://www.googletagmanager.com",
      "https://www.youtube.com",
      "https://www.youtube-nocookie.com",
    ],
    "script-src": [
      "'self'",
      "'unsafe-eval'",
      "'unsafe-inline'",
      "https://www.googletagmanager.com",
      "https://www.google-analytics.com",
      "https://*.google.com",
      "https://*.googletagservices.com",
      "https://www.googleadservices.com",
      "https://*.recaptcha.net",
      "https://*.gstatic.com",
      "https://*.googleapis.com",
      "https://google.com",
      "https://www.youtube.com",
    ],
  },
};
