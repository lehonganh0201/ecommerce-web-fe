import { request } from "@/utils/axios/axios-http";
import { axiosPrivate, axiosPublic } from "@/utils/axios/axiosInstance";
import { t } from "@/i18n/format";

export const getReviewsByProductId = async (data) => {
  try {
    const { productId, page, size, sort, direction, minRating, maxRating, hasImage } =
      data;
    const response = await request(axiosPublic, {
      url: `/reviews/product/${productId}?page=${page ?? "0"}&size=${
        size ?? "20"
      }${sort ? `&sort=${sort}` : ""}&direction=${direction ?? "desc"}${
        minRating ? `&minRating=${minRating}` : ""
      }${maxRating ? `&maxRating=${maxRating}` : ""}${hasImage ? "&hasImage=true" : ""}`,

      method: "GET",
    });
    console.log("response review", response);
    return response.data;
  } catch (error) {
    console.log("review error", error);
    throw new Error(t("shopApi:review.fetchFailed"));
  }
};

// cái này chưa có hả
export const getAvgRatingByProductId = async (productId) => {
  try {
    const response = await request(axiosPublic, {
      url: `/reviews/${productId}/avg`,
      method: "GET",
    });
    return response.data;
  } catch (error) {
    console.log(error);
    throw new Error(t("shopApi:review.fetchAverageFailed"));
  }
};

export const createReview = async (formData) => {
  try {
    const response = await request(axiosPrivate, {
      url: `/reviews`,
      method: "POST",
      data: formData,
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });

    return response.data;
  } catch (error) {
    console.error("Lỗi tạo đánh giá:", error);
    // Giữ lý do từ backend (chưa nhận hàng, đã đánh giá...) để báo cho khách.
    const reason = typeof error?.errors === "string" ? error.errors : error?.response?.data?.errors;
    const message = typeof reason === "string" && reason ? reason : t("shopApi:review.createFailed");
    const wrapped = new Error(message);
    wrapped.status = error?.status ?? error?.response?.status;
    throw wrapped;
  }
};