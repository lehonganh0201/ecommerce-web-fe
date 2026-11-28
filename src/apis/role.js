// src/apis/role.js
import { request } from "@/utils/axios/axios-http";
import { axiosPrivate } from "@/utils/axios/axiosInstance";
import { t } from "@/i18n/format";

export const getAllRoles = async (params = {}) => {
  try {
    const response = await request(axiosPrivate, {
      url: "/roles",
      method: "GET",
      params,
    });
    return response.data;
  } catch (error) {
    console.error("Lỗi khi lấy danh sách roles:", error);
    throw new Error(t("api:role.fetchListFailed"));
  }
};

export const assignRoleToUser = async (roleId, userId) => {
  try {
    const response = await request(axiosPrivate, {
      url: `/roles/${roleId}/assign/${userId}`,
      method: "POST",
    });
    return response.data;
  } catch (error) {
    console.error("Lỗi khi gán role cho user:", error);
    throw new Error(t("api:role.assignFailed"));
  }
};