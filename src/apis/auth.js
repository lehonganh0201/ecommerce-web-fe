import { request } from "@/utils/axios/axios-http";
import { axiosPrivate, axiosPublic } from "@/utils/axios/axiosInstance";
import { t } from "@/i18n/format";
import { syncLanguageAfterLogin } from "@/i18n/userLanguage";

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
    throw new Error(t("auth:api.registerFailed"));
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
    throw new Error(t("auth:api.verifyOtpFailed"));
  }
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
    localStorage.removeItem("cart");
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
    console.log("Refresh token called:", refresh_token);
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
    throw new Error(t("auth:api.forgotPasswordFailed"));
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

export const logout = async () => {
  try {
    const refresh_token = localStorage.getItem("refreshToken");
    const response = await request(axiosPrivate, {
      url: "/auth/logout",
      method: "POST",
      headers: {
        Authorization: `Bearer ${refresh_token}`,
      },
    });
    return response.data;
  } catch (error) {
    console.error("Logout API error:", error);
    throw error;
  }
};