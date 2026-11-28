import { request } from "@/utils/axios/axios-http";
import { axiosPrivate, axiosPublic } from "@/utils/axios/axiosInstance";
import { t } from "@/i18n/format";

export const getReviewsByProductId = async (data) => {
  try {
    const { productId, page, size, sort, direction, minRating, maxRating } =
      data;
    const response = await request(axiosPublic, {
      url: `/reviews/product/${productId}?page=${page ?? "0"}&size=${
        size ?? "20"
      }${sort ? `&sort=${sort}` : ""}&direction=${direction ?? "desc"}${
        minRating ? `&minRating=${minRating}` : ""
      }${maxRating ? `&maxRating=${maxRating}` : ""}`,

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
    throw new Error(t("shopApi:review.createFailed"));
  }
};