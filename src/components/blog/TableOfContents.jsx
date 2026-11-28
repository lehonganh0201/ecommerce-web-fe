import React, { useEffect, useState } from "react";
import { ListTree } from "lucide-react";
import { useTranslation } from "react-i18next";

/**
 * Mục lục bài viết, sinh từ heading (backend gắn sẵn id cho h2/h3).
 * Đánh dấu mục đang đọc khi cuộn trang.
 */
const TableOfContents = ({ items = [] }) => {
  const { t } = useTranslation("blog");
  const [activeId, setActiveId] = useState(null);

  useEffect(() => {
    if (items.length === 0) return undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((entry) => entry.isIntersecting);
        if (visible.length > 0) setActiveId(visible[0].target.id);
      },
      { rootMargin: "0px 0px -70% 0px" }
    );
    items.forEach((item) => {
      const element = document.getElementById(item.id);
      if (element) observer.observe(element);
    });
    return () => observer.disconnect();
  }, [items]);

  if (items.length < 2) return null;

  const scrollTo = (event, id) => {
    event.preventDefault();
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
    window.history.replaceState(null, "", `#${id}`);
  };

  return (
    <nav aria-label={t("toc.title")} className="mb-8 rounded-lg border border-orange-100 bg-orange-50/60 p-4">
      <p className="flex items-center gap-2 font-semibold text-gray-800 mb-2">
        <ListTree size={18} className="text-[#ff6347]" /> {t("toc.title")}
      </p>
      <ol className="space-y-1 text-sm">
        {items.map((item) => (
          <li key={item.id} className={item.level === 3 ? "pl-4" : ""}>
            <a
              href={`#${item.id}`}
              onClick={(event) => scrollTo(event, item.id)}
              className={`hover:text-[#ff6347] transition ${
                activeId === item.id ? "text-[#ff6347] font-medium" : "text-gray-600"
              }`}
            >
              {item.text}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
};

export default TableOfContents;
