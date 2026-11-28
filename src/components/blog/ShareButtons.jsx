import React from "react";
import { Facebook, Link2, Linkedin, Share2, Twitter } from "lucide-react";
import toast from "react-hot-toast";
import { useTranslation } from "react-i18next";

/** Nút chia sẻ bài viết lên mạng xã hội và sao chép link. */
const ShareButtons = ({ url, title }) => {
  const { t } = useTranslation("blog");
  const encodedUrl = encodeURIComponent(url);
  const encodedTitle = encodeURIComponent(title);

  const links = [
    { name: "Facebook", icon: Facebook, href: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`, color: "#1877f2" },
    { name: "X (Twitter)", icon: Twitter, href: `https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedTitle}`, color: "#111827" },
    { name: "LinkedIn", icon: Linkedin, href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`, color: "#0a66c2" },
  ];

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(url);
      toast.success(t("share.copySuccess"));
    } catch {
      toast.error(t("share.copyError"));
    }
  };

  const nativeShare = async () => {
    try {
      await navigator.share({ title, url });
    } catch {
      // người dùng huỷ chia sẻ
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-sm text-gray-500 mr-1">{t("share.label")}</span>
      {links.map(({ name, icon: Icon, href, color }) => (
        <a
          key={name}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          title={t("share.to", { name })}
          className="w-9 h-9 rounded-full flex items-center justify-center text-white hover:opacity-80 transition"
          style={{ background: color }}
        >
          <Icon size={16} />
        </a>
      ))}
      <button
        type="button"
        onClick={copyLink}
        title={t("share.copyLink")}
        className="w-9 h-9 rounded-full flex items-center justify-center bg-gray-100 text-gray-700 hover:bg-gray-200 transition"
      >
        <Link2 size={16} />
      </button>
      {typeof navigator !== "undefined" && navigator.share && (
        <button
          type="button"
          onClick={nativeShare}
          title={t("share.share")}
          className="w-9 h-9 rounded-full flex items-center justify-center bg-[#ff6347] text-white hover:opacity-80 transition"
        >
          <Share2 size={16} />
        </button>
      )}
    </div>
  );
};

export default ShareButtons;
