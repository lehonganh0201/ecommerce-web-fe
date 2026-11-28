import React from "react";
import { Input } from "antd";
import { AlertTriangle, CheckCircle2 } from "lucide-react";
import { useTranslation } from "react-i18next";

const LIMITS = { title: 60, description: 160 };

const Counter = ({ length, limit }) => (
  <span className={`text-xs ${length > limit ? "text-red-500" : length > limit * 0.85 ? "text-amber-600" : "text-gray-400"}`}>
    {length}/{limit}
  </span>
);

/**
 * Cấu hình SEO: đường dẫn (slug), tiêu đề SEO, mô tả SEO và xem trước kết quả tìm kiếm Google.
 * slugStatus: { checking, available, suggestion }
 */
const SeoPanel = ({ title, summary, slug, metaTitle, metaDescription, slugStatus, onChange, siteUrl }) => {
  const { t } = useTranslation("post");
  const shownTitle = metaTitle || title || t("seo.previewTitle");
  const shownDescription = metaDescription || summary || t("seo.previewDescription");

  return (
    <div className="space-y-3">
      <div>
        <label className="text-xs font-medium text-gray-600">{t("seo.slugLabel")}</label>
        <Input
          addonBefore="/blog/"
          value={slug}
          placeholder={t("seo.slugPlaceholder")}
          onChange={(e) => onChange({ slug: e.target.value, slugTouched: true })}
        />
        {slugStatus?.checking && <p className="text-xs text-gray-400 mt-1">{t("seo.slugChecking")}</p>}
        {!slugStatus?.checking && slugStatus?.available === true && (
          <p className="text-xs text-green-600 mt-1 flex items-center gap-1">
            <CheckCircle2 size={12} /> {t("seo.slugAvailable")}
          </p>
        )}
        {!slugStatus?.checking && slugStatus?.available === false && (
          <p className="text-xs text-amber-600 mt-1 flex items-center gap-1">
            <AlertTriangle size={12} /> {t("seo.slugTaken")}
            <button
              type="button"
              className="underline"
              onClick={() => onChange({ slug: slugStatus.suggestion, slugTouched: true })}
            >
              {slugStatus.suggestion}
            </button>
          </p>
        )}
      </div>

      <div>
        <div className="flex justify-between">
          <label className="text-xs font-medium text-gray-600">{t("seo.metaTitleLabel")}</label>
          <Counter length={(metaTitle || "").length} limit={LIMITS.title} />
        </div>
        <Input
          value={metaTitle}
          placeholder={t("seo.metaTitlePlaceholder")}
          maxLength={255}
          onChange={(e) => onChange({ metaTitle: e.target.value })}
        />
      </div>

      <div>
        <div className="flex justify-between">
          <label className="text-xs font-medium text-gray-600">{t("seo.metaDescriptionLabel")}</label>
          <Counter length={(metaDescription || "").length} limit={LIMITS.description} />
        </div>
        <Input.TextArea
          rows={3}
          value={metaDescription}
          placeholder={t("seo.metaDescriptionPlaceholder")}
          maxLength={500}
          onChange={(e) => onChange({ metaDescription: e.target.value })}
        />
      </div>

      <div className="rounded-lg border border-gray-200 p-3 bg-white">
        <p className="text-[11px] text-gray-400 mb-1">{t("seo.googlePreview")}</p>
        <p className="text-xs text-green-700 truncate">
          {siteUrl}/blog/{slug || t("seo.slugFallback")}
        </p>
        <p className="text-[#1a0dab] text-base leading-snug line-clamp-1">{shownTitle}</p>
        <p className="text-xs text-gray-600 line-clamp-2">{shownDescription}</p>
      </div>
    </div>
  );
};

export default SeoPanel;
