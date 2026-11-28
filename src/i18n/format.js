import dayjs from "dayjs";
import i18n, { getCurrentLanguage, getLocaleTag } from "./index";

/** 1234567 -> "1.234.567" (vi) / "1,234,567" (en). */
export const formatNumber = (value, options) => Number(value || 0).toLocaleString(getLocaleTag(), options);

/** Giá luôn là VND, chỉ đổi cách viết số: "1.234.567 ₫" / "₫1,234,567". */
export const formatCurrency = (value) =>
  Number(value || 0).toLocaleString(getLocaleTag(), { style: "currency", currency: "VND", maximumFractionDigits: 0 });

/** Ngày theo ngôn ngữ: "26/11/2026" (vi) / "11/26/2026" (en); withTime thêm giờ phút. */
export const formatDate = (value, withTime = false) => {
  if (!value) return "";
  const en = getCurrentLanguage() === "en";
  const date = en ? "MM/DD/YYYY" : "DD/MM/YYYY";
  return dayjs(value).format(withTime ? (en ? `${date} HH:mm` : `HH:mm ${date}`) : date);
};

/** Dịch ngoài component React (file js thuần, toast trong api...). Trong component dùng useTranslation(). */
export const t = (...args) => i18n.t(...args);
