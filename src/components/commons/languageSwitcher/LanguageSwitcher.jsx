import React from "react";
import { useTranslation } from "react-i18next";
import { SUPPORTED_LANGUAGES } from "@/i18n";
import { changeUserLanguage } from "@/i18n/userLanguage";

/**
 * Nút đổi ngôn ngữ VI / EN. Lưu lựa chọn vào localStorage (qua i18next detector);
 * đồng bộ với ngôn ngữ của tài khoản xem `@/i18n/userLanguage`.
 */
const LanguageSwitcher = ({ className = "" }) => {
  const { t, i18n } = useTranslation();
  const current = i18n.resolvedLanguage;

  const change = (lng) => {
    if (lng === current) return;
    changeUserLanguage(lng);
  };

  return (
    <div
      role="group"
      aria-label={t("language.label")}
      className={`inline-flex items-center rounded-full border border-gray-300 bg-white/80 p-0.5 text-xs font-semibold ${className}`}
      onClick={(event) => event.stopPropagation()}
    >
      {SUPPORTED_LANGUAGES.map((lng) => (
        <button
          key={lng}
          type="button"
          onClick={() => change(lng)}
          aria-pressed={current === lng}
          title={t(`language.${lng}`)}
          className={`cursor-pointer rounded-full px-2 py-0.5 uppercase transition ${
            current === lng ? "bg-[#ff7f00] text-white" : "text-gray-600 hover:text-[#ff7f00]"
          }`}
        >
          {lng}
        </button>
      ))}
    </div>
  );
};

export default LanguageSwitcher;
