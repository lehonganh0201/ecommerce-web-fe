// src/apis/warehouse.js
import { request } from "@/utils/axios/axios-http";
import { axiosPrivate } from "@/utils/axios/axiosInstance";
import { t } from "@/i18n/format";

export const getAllWarehouses = async (params = {}) => {
  try {
    const response = await request(axiosPrivate, {
      url: "/warehouses",
      method: "GET",
      params,
    });
    return response.data;
  } catch (error) {
    console.error("Lỗi khi lấy danh sách kho:", error);
    throw new Error(t("api:warehouse.fetchListFailed"));
  }
};

export const getWarehouseById = async (warehouseId) => {
  try {
    const response = await request(axiosPrivate, {
      url: `/warehouses/${warehouseId}`,
      method: "GET",
    });
    return response.data;
  } catch (error) {
    console.error("Lỗi khi lấy thông tin kho:", error);
    throw new Error(t("api:warehouse.fetchFailed"));
  }
};

export const getOrdersInWarehouse = async (warehouseId, params = {}) => {
  try {
    const response = await request(axiosPrivate, {
      url: `/warehouses/${warehouseId}/orders`,
      method: "GET",
      params,
    });
    return response.data;
  } catch (error) {
    console.error("Lỗi khi lấy đơn hàng trong kho:", error);
    throw new Error(t("api:warehouse.fetchOrdersFailed"));
  }
};

export const createWarehouse = async (warehouseData) => {
  try {
    const response = await request(axiosPrivate, {
      url: "/warehouses",
      method: "POST",
      data: warehouseData,
    });
    return response.data;
  } catch (error) {
    console.error("Lỗi khi tạo kho:", error);
    throw new Error(t("api:warehouse.createFailed"));
  }
};

export const updateWarehouse = async (warehouseId, warehouseData) => {
  try {
    const response = await request(axiosPrivate, {
      url: `/warehouses/${warehouseId}`,
      method: "PUT",
      data: warehouseData,
    });
    return response.data;
  } catch (error) {
    console.error("Lỗi khi cập nhật kho:", error);
    throw new Error(t("api:warehouse.updateFailed"));
  }
};

export const deleteWarehouse = async (warehouseId) => {
  try {
    const response = await request(axiosPrivate, {
      url: `/warehouses/${warehouseId}`,
      method: "DELETE",
    });
    return response.data;
  } catch (error) {
    console.error("Lỗi khi xóa kho:", error);
    throw new Error(t("api:warehouse.deleteFailed"));
  }
};