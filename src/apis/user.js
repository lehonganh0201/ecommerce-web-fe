import { request } from "@/utils/axios/axios-http";
import { axiosPrivate, axiosPublic } from "@/utils/axios/axiosInstance";
import axios from "axios";
import { t } from "@/i18n/format";
import { getApiErrorMessage } from "@/utils/apiError";

export const getMe = async () => {
  try {
    const response = await request(axiosPrivate, {
      url: "/users/me",
      method: "GET",
    });
    return response.data;
  } catch (error) {
    console.log(error);
    throw new Error(t("api:user.fetchFailed"));
  }
};

export const uploadAvatar = async (file) => {
  try {
    const formData = new FormData();
    formData.append("file", file); 

    const response = await request(axiosPrivate, {
      url: "/users/upload",
      method: "POST",
      data: formData,
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    return response.data;
  } catch (error) {
    console.error("Lỗi khi upload avatar:", error);
    throw new Error(t("api:user.uploadAvatarFailed"));
  }
};

export const getProvinces = async () => {
  try {
    const response = await axios.get("https://provinces.open-api.vn/api/p/");
    return response.data;
  } catch (error) {
    console.error("Lỗi khi lấy danh sách tỉnh thành:", error);
    throw new Error(t("api:user.fetchProvincesFailed"));
  }
};

export const getDistricts = async (provinceCode) => {
  try {
    const response = await axios.get(
      `https://provinces.open-api.vn/api/p/${provinceCode}?depth=2`
    );
    return response.data.districts;
  } catch (error) {
    console.log(error);
    throw new Error(t("api:user.fetchDistrictsFailed"));
  }
};

export const getWards = async (districtCode) => {
  try {
    const response = await axios.get(
      `https://provinces.open-api.vn/api/d/${districtCode}?depth=2`
    );
    return response.data.wards;
  } catch (error) {
    console.log(error);
    throw new Error(t("api:user.fetchWardsFailed"));
  }
};

export const createdAddress = async (address) => {
  try {
    const {
      phoneNumber,
      street,
      houseNumber,
      ward,
      district,
      city,
      description,
      isDefault,
      fullAddress,
    } = address;
    const response = await request(axiosPrivate, {
      url: "/addresses",
      method: "POST",
      data: {
        phoneNumber,
        street,
        houseNumber,
        ward,
        district,
        city,
        description,
        isDefault,
        fullAddress,
      },
    });
    return response.data; 
  } catch (error) {
    console.error("Lỗi khi tạo địa chỉ:", error);
    throw new Error(t("api:user.createAddressFailed"));
  }
};

export const getAddresses = async () => {
  try {
    const response = await request(axiosPrivate, {
      url: "/addresses",
      method: "GET",
    });
    return response.data;
  } catch (error) {
    console.error("Lỗi khi lấy danh sách địa chỉ:", error);
    throw new Error(t("api:user.fetchAddressesFailed"));
  }
};

export const getAddressesById = async (id) => {
  try {
    const response = await request(axiosPrivate, {
      url: `/addresses/${id}`,
      method: "GET",
    });
    return response.data; 
  } catch (error) {
    console.error("Lỗi khi lấy địa chỉ theo ID:", error);
    throw new Error(t("api:user.fetchAddressFailed"));
  }
};

export const updateAddress = async (address) => {
  try {
    const {
      id,
      phoneNumber,
      street,
      houseNumber,
      ward,
      district,
      city,
      description,
      isDefault,
      fullAddress,
    } = address;
    const response = await request(axiosPrivate, {
      url: `/addresses/${id}`,
      method: "PUT",
      data: {
        phoneNumber,
        street,
        houseNumber,
        ward,
        district,
        city,
        description,
        isDefault,
        fullAddress,
      },
    });
    return response.data; 
  } catch (error) {
    console.error("Lỗi khi cập nhật địa chỉ:", error);
    throw new Error(t("api:user.updateAddressFailed"));
  }
};

export const deleteAddress = async (id) => {
  try {
    const response = await request(axiosPrivate, {
      url: `/addresses/${id}`,
      method: "DELETE",
    });
    return response.data;
  } catch (error) {
    console.error("Lỗi khi xóa địa chỉ:", error);
    throw new Error(t("api:user.deleteAddressFailed"));
  }
};

export const getUsers = async (params = {}) => {
  try {
    const response = await request(axiosPrivate, {
      url: "/users",
      method: "GET",
      params,
    });
    return response.data;
  } catch (error) {
    console.error("Lỗi khi lấy danh sách người dùng:", error);
    throw new Error(t("api:user.fetchListFailed"));
  }
};

export const getUserById = async (id) => {
  try {
    const response = await request(axiosPrivate, {
      url: `/users/${id}`,
      method: "GET",
    });
    return response.data;
  } catch (error) {
    console.error("Lỗi khi lấy thông tin người dùng:", error);
    throw new Error(t("api:user.fetchFailed"));
  }
};

export const updateUser = async (id, data) => {
  try {
    const response = await request(axiosPrivate, {
      url: `/users/${id}`,
      method: "PATCH",
      data,
    });
    return response.data;
  } catch (error) {
    console.error("Lỗi khi cập nhật người dùng:", error);
    throw new Error(t("api:user.updateFailed"));
  }
};

export const deleteUser = async (id) => {
  try {
    const response = await request(axiosPrivate, {
      url: `/users/${id}`,
      method: "DELETE",
    });
    return response.data;
  } catch (error) {
    console.error("Lỗi khi xóa người dùng:", error);
    throw new Error(t("api:user.deleteFailed"));
  }
};

export const toggleUserLock = async (id, requestBody) => {
  try {
    const response = await request(axiosPrivate, {
      url: `/users/${id}/lock`,
      method: "PUT",
      data: requestBody,
    });
    return response.data;
  } catch (error) {
    console.error("Lỗi khi thay đổi trạng thái khóa:", error);
    throw new Error(t("api:user.toggleLockFailed"));
  }
};

export const changeUserPassword = async (id, requestBody) => {
  try {
    const response = await request(axiosPrivate, {
      url: `/users/${id}/password`,
      method: "PUT",
      data: requestBody,
    });
    return response.data;
  } catch (error) {
    console.error("Lỗi khi đổi mật khẩu:", error);
    throw new Error(t("api:user.changePasswordFailed"));
  }
};
/**
 * Người dùng tự đổi mật khẩu (cần mật khẩu hiện tại). Backend thu hồi mọi phiên đăng nhập sau khi đổi,
 * nên phía gọi phải đăng xuất và đưa người dùng về trang đăng nhập.
 */
export const changeMyPassword = async ({ oldPassword, newPassword }) => {
  try {
    const response = await request(axiosPrivate, {
      url: "/users/reset-password",
      method: "PUT",
      data: { oldPassword, newPassword },
    });
    return response.data;
  } catch (error) {
    // Sai mật khẩu hiện tại, mật khẩu mới trùng cũ, không đúng quy tắc... đều có câu riêng từ backend
    throw new Error(getApiErrorMessage(error, t("api:user.changePasswordFailed")));
  }
};
