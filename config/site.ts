const AVAILABLE_LANGUAGES = [
  { code: "en", name: "English" },
  { code: "cn", name: "简体中文" },
  { code: "hk", name: "繁體中文" },
] as const;

export const siteConfig = {
  domain: "example.com",
  languages: {
    default: "en",
    supported: ["en", "cn", "hk"],
    options: AVAILABLE_LANGUAGES,
  },
};
