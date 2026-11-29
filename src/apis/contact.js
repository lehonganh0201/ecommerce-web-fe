import { request } from "@/utils/axios/axios-http";
import { axiosPublic } from "@/utils/axios/axiosInstance";
import { t } from "@/i18n/format";
import { getApiErrorMessage } from "@/utils/apiError";

/** Gửi form liên hệ về hộp thư của shop (backend giới hạn 3 tin / 10 phút / IP). */
export const sendContactMessage = async ({ fullName, email, phoneNumber, content }) => {
  try {
    const response = await request(axiosPublic, {
      url: "/public/contact",
      method: "POST",
      data: { fullName, email, phoneNumber, content },
    });
    return response.data;
  } catch (error) {
    throw new Error(getApiErrorMessage(error, t("pages:contact.form.failed")));
  }
};
