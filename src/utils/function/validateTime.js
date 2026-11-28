import { formatNumber as formatLocaleNumber, formatDate as formatLocaleDate } from "@/i18n/format";

// Hàm format phút:giây
export const formatTime = (seconds) => {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s < 10 ? "0" : ""}${s}`;
};

export const formatNumber = (number) => {
  if (!Number.isInteger(number)) {
    number = Math.floor(number);
  }

  return formatLocaleNumber(number);
};

export const formatDate = (dateString) => {
  // Định dạng theo ngôn ngữ hiện tại (DD/MM/YYYY hoặc MM/DD/YYYY)
  return formatLocaleDate(dateString);
}
