import i18n, { SUPPORTED_LANGUAGES } from "@/i18n";
import { axiosPrivate } from "@/utils/axios/axiosInstance";

/**
 * Đồng bộ ngôn ngữ giao diện với ngôn ngữ đã lưu của tài khoản (users.language, dùng cho email/thông báo).
 *
 * - Đã đăng nhập: đổi ngôn ngữ là báo backend ngay.
 * - Chưa đăng nhập: ghi nhớ là người dùng đã tự chọn; lúc đăng nhập gửi lựa chọn đó lên backend.
 * - Đăng nhập mà chưa tự chọn gì: dùng ngôn ngữ đã lưu của tài khoản (vd. đăng nhập trên máy mới).
 */
const PICKED_BEFORE_LOGIN_KEY = "langPickedBeforeLogin";

const saveToAccount = (lng) => axiosPrivate.put("/users/me/language", { language: lng }).catch(() => {});

/** Người dùng bấm đổi ngôn ngữ (LanguageSwitcher). */
export const changeUserLanguage = (lng) => {
  i18n.changeLanguage(lng);
  if (localStorage.getItem("accessToken")) {
    saveToAccount(lng);
  } else {
    localStorage.setItem(PICKED_BEFORE_LOGIN_KEY, "1");
  }
};

/** Gọi ngay sau khi đăng nhập thành công (token đã lưu), với `language` trong LoginResponse. */
export const syncLanguageAfterLogin = (accountLanguage) => {
  const current = i18n.resolvedLanguage;
  if (localStorage.getItem(PICKED_BEFORE_LOGIN_KEY)) {
    localStorage.removeItem(PICKED_BEFORE_LOGIN_KEY);
    if (current !== accountLanguage) saveToAccount(current);
  } else if (SUPPORTED_LANGUAGES.includes(accountLanguage) && accountLanguage !== current) {
    i18n.changeLanguage(accountLanguage);
  }
};
