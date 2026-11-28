import { request } from "@/utils/axios/axios-http";
import { axiosPrivate, axiosPublic } from "@/utils/axios/axiosInstance";
import { t } from "@/i18n/format";

export const fetchChatHistory = async (page = 0, size = 10) => {
  try {
    const response = await request(axiosPrivate, {
      url: `/messages/history?page=${page}&size=${size}`,
      method: "GET",
    });
    return response.data;
  } catch (error) {
    console.error("Fetch chat history failed:", error);
    throw new Error(t("chat:api.loadHistoryFailed"));
  }
};