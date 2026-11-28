import dayjs from "dayjs";
import i18n from "@/i18n";
import { formatDate as formatLocalizedDate, formatNumber as formatLocalizedNumber } from "@/i18n/format";

// label là getter: luôn trả về bản dịch theo ngôn ngữ hiện tại
const postStatus = (status, color) => ({
  color,
  get label() {
    return i18n.t(`post:status.${status}`);
  },
});

export const POST_STATUS = {
  DRAFT: postStatus("DRAFT", "default"),
  SCHEDULED: postStatus("SCHEDULED", "blue"),
  PUBLISHED: postStatus("PUBLISHED", "green"),
  ARCHIVED: postStatus("ARCHIVED", "orange"),
};

export const PLACEHOLDER_IMAGE = "/vite.svg";

export const SITE_NAME = "CreaT";

export const formatDate = formatLocalizedDate;

/** Backend dùng LocalDateTime: gửi giờ địa phương, không kèm múi giờ. */
export const toApiDateTime = (value) => (value ? dayjs(value).format("YYYY-MM-DDTHH:mm:ss") : undefined);

export const formatFileSize = (bytes) => {
  if (!bytes && bytes !== 0) return "";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

export const formatNumber = (value) => formatLocalizedNumber(value);

/**
 * Lấy thông điệp lỗi hiển thị cho người dùng. Hỗ trợ cả 2 dạng lỗi trong dự án:
 * - axiosPrivate: { status, message, errors } (errors là chuỗi đã dịch hoặc map lỗi theo trường)
 * - axiosPublic: lỗi axios gốc (error.response.data)
 */
export const getErrorMessage = (error, fallback = i18n.t("message.genericError")) => {
  const data = error?.response?.data ?? error;
  const errors = data?.errors;
  if (typeof errors === "string" && errors) return errors;
  if (errors && typeof errors === "object") {
    const messages = Object.values(errors).filter(Boolean);
    if (messages.length) return messages.join(", ");
  }
  if (typeof data?.message === "string" && data.message) return data.message;
  return fallback;
};

export const getErrorStatus = (error) => error?.status ?? error?.response?.status ?? null;

const COMPRESSIBLE_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_IMAGE_WIDTH = 1920;

/**
 * Nén ảnh trước khi upload: thu nhỏ về tối đa 1920px và chuyển sang WebP (chất lượng 0.82).
 * Giữ nguyên file gốc nếu là GIF (có thể là ảnh động), trình duyệt không hỗ trợ, hoặc nén không nhỏ hơn.
 */
export const compressImage = async (file) => {
  if (!COMPRESSIBLE_TYPES.includes(file.type) || typeof createImageBitmap !== "function") {
    return file;
  }
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, MAX_IMAGE_WIDTH / bitmap.width);
    const width = Math.round(bitmap.width * scale);
    const height = Math.round(bitmap.height * scale);
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    canvas.getContext("2d").drawImage(bitmap, 0, 0, width, height);
    bitmap.close?.();

    const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/webp", 0.82));
    // Safari cũ không xuất được WebP (trả về PNG) -> giữ file gốc
    if (!blob || blob.type !== "image/webp" || (blob.size >= file.size && scale === 1)) {
      return file;
    }
    const name = file.name.replace(/\.[^.]+$/, "") + ".webp";
    return new File([blob], name, { type: "image/webp", lastModified: Date.now() });
  } catch {
    return file;
  }
};

export const isImageFile = (file) => file?.type?.startsWith("image/");

/** Văn bản thuần từ HTML, dùng để đếm từ ở client. */
export const countWords = (text) => (text || "").trim().split(/\s+/).filter(Boolean).length;

/** Sinh slug từ tiếng Việt, khớp với SlugUtil ở backend: "Áo thun Đẹp!" -> "ao-thun-dep". */
export const toSlug = (text = "") =>
  text
    .trim()
    .replace(/đ/g, "d") // i18n-ignore
    .replace(/Đ/g, "D") // i18n-ignore
    .normalize("NFD")
    .replace(/\p{M}+/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 200)
    .replace(/-+$/g, "");
