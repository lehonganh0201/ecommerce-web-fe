import { request } from "@/utils/axios/axios-http";
import { axiosPrivate, axiosPublic } from "@/utils/axios/axiosInstance";
import { t } from "@/i18n/format";
import { syncLanguageAfterLogin } from "@/i18n/userLanguage";
import { getApiErrorMessage } from "@/utils/apiError";

export const register = async (data) => {
  try {
    const { username, password, email, firstName, lastName, phoneNumber, isMale, dateOfBirth } = data;

    await request(axiosPublic, {
      url: "/auth/register",
      method: "POST",
      data: {
        username,
        password,
        email,
        firstName,
        lastName,
        phoneNumber,
        isMale,
        dateOfBirth,
      },
    });
  } catch (error) {
    console.log(error);
    throw new Error(getApiErrorMessage(error, t("auth:api.registerFailed")));
  }
};

export const verifyOTP = async (data) => {
  try {
    const { email, otp } = data;
    const response = await request(axiosPublic, {
      url: "/auth/verify",
      method: "POST",
      data: { email, otp },
    });
    return response;
  } catch (error) {
    console.log(error);
    throw new Error(getApiErrorMessage(error, t("auth:api.verifyOtpFailed")));
  }
};

/**
 * Đưa giỏ hàng lúc chưa đăng nhập (localStorage) vào giỏ của tài khoản rồi xoá bản local.
 * Món không thêm được (hết hàng, ngừng bán...) thì bỏ qua để không chặn việc đăng nhập.
 */
const mergeGuestCart = async () => {
  let guestItems = [];
  try {
    guestItems = JSON.parse(localStorage.getItem("cart")) || [];
  } catch {
    guestItems = [];
  }
  for (const item of guestItems) {
    if (!item?.variantId) continue;
    try {
      await request(axiosPrivate, {
        url: "/carts",
        method: "POST",
        data: { variantId: item.variantId, quantity: Math.max(1, Number(item.quantity) || 1) },
      });
    } catch (error) {
      console.warn("Skip guest cart item", item.variantId, error?.message);
    }
  }
  localStorage.removeItem("cart");
  localStorage.removeItem("selectedProductsForCheckout");
};

export const login = async (data) => {
  try {
    const { usernameOrEmail, password } = data;
    const response = await request(axiosPublic, {
      url: "/auth/login",
      method: "POST",
      data: {
        usernameOrEmail,
        password,
      },
    });
    const { accessToken, refreshToken, fullName, role, language } = response.data.data;
    localStorage.setItem("accessToken", accessToken);
    localStorage.setItem("refreshToken", refreshToken);
    localStorage.setItem("fullName", fullName);
    localStorage.setItem("role", role);
    await mergeGuestCart();
    syncLanguageAfterLogin(language);
    return response.data;
  } catch (error) {
    console.error("Login API error:", JSON.stringify(error, null, 2));
    throw error;
  }
};

export const refreshToken = async () => {
  try {
    const refresh_token = localStorage.getItem("refreshToken");
    if (!refresh_token) throw new Error("No refresh token found");

    const response = await request(axiosPublic, {
      url: "/auth/refresh-token",
      method: "POST",
      headers: {
        Authorization: `Bearer ${refresh_token}`,
      },
    });

    return response.data;
  } catch (error) {
    console.error("Refresh token API error:", JSON.stringify(error, null, 2));
    throw error;
  }
};

export const forgotPassword = async (data) => {
  try {
    const { email } = data;
    await request(axiosPublic, {
      url: "/auth/forgot-password",
      method: "POST",
      data: {
        email,
      },
    });
  } catch (error) {
    console.log(error);
    throw new Error(getApiErrorMessage(error, t("auth:api.forgotPasswordFailed")));
  }
};

export const changePassword = async (data) => {
  try {
    const { token, email, newPassword } = data;
    await request(axiosPrivate, {
      url: "/auth/reset-password",
      method: "POST",
      data: {
        token,
        email,
        newPassword,
      },
    });
  } catch (error) {
    console.log(error);
    throw new Error(t("auth:api.changePasswordFailed"));
  }
};

/** Xoá phiên đăng nhập trên trình duyệt. */
export const clearSession = () => {
  ["accessToken", "refreshToken", "role", "fullName"].forEach((key) => localStorage.removeItem(key));
};

/**
 * Đăng xuất: gửi access token (header, do interceptor gắn) và refresh token (body) để backend thu hồi cả hai.
 * Phiên trên trình duyệt luôn bị xoá, kể cả khi gọi API lỗi (mất mạng, token đã hết hạn...).
 */
export const logout = async () => {
  const refresh_token = localStorage.getItem("refreshToken");
  try {
    const response = await request(axiosPrivate, {
      url: "/auth/logout",
      method: "POST",
      data: { refreshToken: refresh_token },
    });
    return response.data;
  } catch (error) {
    console.error("Logout API error:", error);
    return null;
  } finally {
    clearSession();
  }
};

/** Gửi lại OTP kích hoạt tài khoản (backend cho tối đa 1 lần / phút / email). */
export const resendOtp = async (email) => {
  try {
    const response = await request(axiosPublic, {
      url: "/auth/resend-otp",
      method: "POST",
      data: { email },
    });
    return response.data;
  } catch (error) {
    throw new Error(getApiErrorMessage(error, t("auth:api.resendOtpFailed")));
  }
};