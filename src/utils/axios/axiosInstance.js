import { refreshToken } from "@/apis/auth";
import axios from "axios";
import { get, set } from "lodash";
import { getCurrentLanguage } from "@/i18n";

const createAxiosInstance = (baseURL) => {
  const instance = axios.create({
    baseURL,
    withCredentials: true,
  });
  // Backend chọn ngôn ngữ thông báo theo header này (vi/en), theo lựa chọn trên giao diện
  instance.interceptors.request.use((request) => {
    set(request, "headers.Accept-Language", getCurrentLanguage());
    return request;
  });
  return instance;
};

// Instance không token (dùng cho login, public...)
const axiosPublic = createAxiosInstance(import.meta.env.VITE_API_URL);

// Instance có token (dùng cho API cần đăng nhập)
const axiosPrivate = createAxiosInstance(import.meta.env.VITE_API_URL);

axiosPrivate.interceptors.request.use(
  (request) => {
    const token = localStorage.getItem("accessToken");
    if (!token) {
      return request;
    }
    set(request, "headers.Authorization", `Bearer ${token}`);
    return request;
  },
  (_error) => {
    console.log(
      "🚀 ~ axiosInstance.interceptors.request.use ~ _error:",
      _error
    );
    const errorResponse = {
      status: null,
      message: null,
      errors: null,
    };
    return Promise.reject(errorResponse);
  }
);

// ----- Response Interceptor -----
let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

axiosPrivate.interceptors.response.use(
  (response) => {
    return response;
  },
  async (error) => {
    const originalRequest = error.config;
    if (error.response?.status === 401 && !originalRequest._retry) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then((token) => {
            originalRequest.headers["Authorization"] = "Bearer " + token;
            return axiosPrivate(originalRequest);
          })
          .catch((err) => {
            return Promise.reject(err);
          });
      }
      originalRequest._retry = true;
      isRefreshing = true;
      try {
        const response = await refreshToken();
        const { accessToken } = response.data;  // Extract cả hai nếu BE trả

        // FIX: Lưu token mới vào localStorage
        localStorage.setItem("accessToken", accessToken);


        // Set header cho requests sau
        axiosPrivate.defaults.headers.common["Authorization"] = "Bearer " + accessToken;

        // Process queue với token mới
        processQueue(null, accessToken);

        // Retry original request
        return axiosPrivate(originalRequest);
      } catch (error) {
        // Refresh token hết hạn / bị thu hồi (đăng xuất, đổi mật khẩu, bị khoá): phiên đã kết thúc.
        const hadSession = Boolean(localStorage.getItem("refreshToken"));
        ["accessToken", "refreshToken", "role", "fullName"].forEach((key) => localStorage.removeItem(key));
        processQueue(error, null);
        if (hadSession && !window.location.pathname.startsWith("/auth")) {
          // Về trang đăng nhập rồi quay lại đúng trang đang xem sau khi đăng nhập
          const back = encodeURIComponent(window.location.pathname + window.location.search);
          window.location.href = `/auth?expired=1&redirect=${back}`;
        }
        return Promise.reject(error);
      } finally {
        isRefreshing = false;
      }
    }
    if (error.response.status === 401) {
      // FAIL: Clear và redirect (uncomment nếu muốn strict)
      // localStorage.removeItem("accessToken");
      // localStorage.removeItem("refreshToken");
      // localStorage.removeItem("role");
      // localStorage.removeItem("fullName");
      // window.location.href = "/auth";
      return Promise.reject(error);
    }
    const errorResponse = {
      status: get(error, "response.status", null),
      message: get(error, "response.data.message", null),
      errors: get(error, "response.data.errors", null),
    };
    return Promise.reject(errorResponse);
  }
);

export { axiosPublic, axiosPrivate };
