/**
 * Lấy câu báo lỗi đã được backend dịch sẵn (theo Accept-Language).
 *
 * Envelope lỗi của backend: { success: false, message: "Invalid request", errors: "<câu đã dịch>" | { field: "<câu>" } }.
 * `message` chỉ là nhãn chung tiếng Anh, câu cho người dùng nằm ở `errors`.
 * Hỗ trợ cả lỗi axios thô (axiosPublic) lẫn object lỗi đã được interceptor của axiosPrivate rút gọn.
 */
export const getApiErrorMessage = (error, fallback) => {
  const data = error?.response?.data ?? (error && !error.isAxiosError ? error : null);
  const errors = data?.errors;
  if (typeof errors === "string" && errors.trim()) {
    return errors;
  }
  if (errors && typeof errors === "object") {
    const first = Object.values(errors).find((value) => typeof value === "string" && value.trim());
    if (first) return first;
  }
  return fallback;
};

/** Mã HTTP của lỗi, dù là lỗi axios thô hay object đã rút gọn. */
export const getApiErrorStatus = (error) => error?.response?.status ?? error?.status ?? null;
