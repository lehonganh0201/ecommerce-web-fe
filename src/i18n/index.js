import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import LanguageDetector from "i18next-browser-languagedetector";
import dayjs from "dayjs";
import "dayjs/locale/vi";
import "dayjs/locale/en";

export const SUPPORTED_LANGUAGES = ["vi", "en"];
export const DEFAULT_LANGUAGE = "vi";
export const LANGUAGE_STORAGE_KEY = "lang";

/**
 * Mỗi file locales/<lang>/<namespace>.json là một namespace, tự nạp theo tên file.
 * Thêm namespace mới: chỉ cần tạo cặp file vi/<ns>.json + en/<ns>.json.
 */
const modules = import.meta.glob("./locales/*/*.json", { eager: true });
const resources = {};
for (const [path, module] of Object.entries(modules)) {
  const [, lang, ns] = path.match(/\.\/locales\/([^/]+)\/([^/]+)\.json$/);
  resources[lang] ??= {};
  resources[lang][ns] = module.default;
}

const applyLanguage = (lng) => {
  const lang = SUPPORTED_LANGUAGES.includes(lng) ? lng : DEFAULT_LANGUAGE;
  document.documentElement.lang = lang;
  dayjs.locale(lang);
};

i18n.on("languageChanged", applyLanguage);

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    supportedLngs: SUPPORTED_LANGUAGES,
    nonExplicitSupportedLngs: true, // "en-US" -> "en"
    load: "languageOnly",
    fallbackLng: DEFAULT_LANGUAGE,
    defaultNS: "common",
    ns: Object.keys(resources[DEFAULT_LANGUAGE] || {}),
    interpolation: { escapeValue: false }, // React đã tự escape
    detection: {
      order: ["localStorage", "navigator"],
      lookupLocalStorage: LANGUAGE_STORAGE_KEY,
      caches: ["localStorage"],
    },
    returnNull: false,
  });

applyLanguage(i18n.resolvedLanguage);

/** Ngôn ngữ hiện tại, luôn là "vi" hoặc "en". */
export const getCurrentLanguage = () =>
  SUPPORTED_LANGUAGES.includes(i18n.resolvedLanguage) ? i18n.resolvedLanguage : DEFAULT_LANGUAGE;

/** Locale BCP 47 cho Intl / toLocaleString. */
export const getLocaleTag = () => (getCurrentLanguage() === "en" ? "en-US" : "vi-VN");

export default i18n;
