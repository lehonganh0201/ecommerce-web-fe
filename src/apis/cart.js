/* eslint-disable*/
import { request } from "@/utils/axios/axios-http";
import { axiosPrivate, axiosPublic } from "@/utils/axios/axiosInstance";
import { t } from "@/i18n/format";

export const addToCart = async (data) => {
  try {
    const { variantId, quantity } = data;
    const response = await request(axiosPrivate, {
      url: "/carts",
      method: "POST",
      data: {
        variantId,
        quantity,
      },
    });

    return response.data;
  } catch (error) {
    throw error;
  }
};

export const getProductsInCart = async () => {
  try {
    const response = await request(axiosPrivate, {
      url: "/carts",
      method: "GET",
    });
    return response.data;
  } catch (error) {
    console.log(error);
    throw new Error(t("shopApi:cart.fetchFailed"));
  }
};

export const deleteAllProductsInCart = async () => {
  try {
    const response = await request(axiosPrivate, {
      url: "/carts",
      method: "DELETE",
    });
    return response.data;
  } catch (error) {
    console.log(error);
    throw new Error(t("shopApi:cart.clearFailed"));
  }
};

// Giữ thông báo lỗi của backend (VD: "Không đủ hàng trong kho...") thay vì câu chung chung.
const withBackendMessage = (error, fallbackKey) => {
  const message = typeof error?.errors === "string" ? error.errors : error?.response?.data?.errors;
  const wrapped = new Error(typeof message === "string" && message ? message : t(fallbackKey));
  wrapped.status = error?.status ?? error?.response?.status;
  return wrapped;
};

export const deleteProductInCart = async (variantId) => {
  try {
    const response = await request(axiosPrivate, {
      url: `/carts/${variantId}`,
      method: "DELETE",
    });
    return response.data;
  } catch (error) {
    console.log(error);
    throw withBackendMessage(error, "shopApi:cart.removeFailed");
  }
};

export const updateProductInCart = async (data) => {
  try {
    const { variantId, quantity } = data;
    const response = await request(axiosPrivate, {
      url: `/carts/${variantId}?quantity=${quantity}`,
      method: "PUT",
    });
    return response.data;
  } catch (error) {
    console.log(error);
    throw withBackendMessage(error, "shopApi:cart.updateFailed");
  }
};
