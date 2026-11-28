// src/components/admin/postAdmin/postExcel.js
import * as XLSX from "xlsx";
import toast from "react-hot-toast";
import { POST_STATUS, formatDate } from "@/utils/post/postHelpers";
import { t } from "@/i18n/format";

export const exportPostsToExcel = (posts) => {
  if (!posts || posts.length === 0) {
    toast.error(t("post:excel.noData"));
    return;
  }

  const titleHeader = t("post:excel.title");
  const worksheetData = posts.map((post) => ({
    ID: post.id,
    [titleHeader]: post.title,
    [t("post:excel.slug")]: post.slug,
    [t("post:excel.category")]: post.category?.name || "",
    [t("post:excel.tags")]: (post.tags || []).map((tag) => tag.name).join(", "),
    [t("post:excel.status")]: POST_STATUS[post.status]?.label || post.status,
    [t("post:excel.publishedAt")]: formatDate(post.publishedAt, true),
    [t("post:excel.views")]: post.viewCount ?? 0,
    [t("post:excel.readingTime")]: post.readingTime ?? "",
    [t("post:excel.featured")]: post.isFeatured ? t("common:action.yes") : t("common:action.no"),
    [t("post:excel.author")]: post.author?.fullName || "",
    [t("post:excel.lastModified")]: formatDate(post.lastModifiedAt, true),
  }));

  const worksheet = XLSX.utils.json_to_sheet(worksheetData);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, t("post:excel.sheetName"));
  worksheet["!cols"] = Object.keys(worksheetData[0]).map((key) => ({ wch: key === titleHeader ? 50 : 20 }));

  XLSX.writeFile(workbook, t("post:excel.fileName"));
};
