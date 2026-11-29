import { request } from "@/utils/axios/axios-http";
import { axiosPrivate } from "@/utils/axios/axiosInstance";
import { t } from "@/i18n/format";
import { getApiErrorMessage } from "@/utils/apiError";

export const createdOrder = async (data) => {
  try {
    const response = await request(axiosPrivate, {
      method: "POST",
      url: "/orders",
      data: data,
    });
    return response.data;
  } catch (error) {
    console.error("Lỗi ở đặt hàng:", error);
    // Giữ lý do từ backend (hết hàng, ngừng bán...) để báo cho khách.
    const reason = typeof error?.errors === "string" ? error.errors : error?.response?.data?.errors;
    throw new Error(typeof reason === "string" && reason ? reason : t("shopApi:order.createFailed"));
  }
};

/**
 * Đơn hàng của tôi. `status` là trạng thái backend (OrderStatus), có thể nhiều giá trị cách nhau dấu phẩy,
 * ví dụ "PROCESSING,PENDING_ASSIGNMENT". Bỏ trống = tất cả.
 */
export const getOrderByOrderType = async (status, paginationParams = {}) => {
  try {
    const response = await request(axiosPrivate, {
      method: "GET",
      url: "/orders/me",
      params: {
        status: status || undefined,
        ...paginationParams,
      },
    });
    return response.data;
  } catch (error) {
    console.error("Lỗi ở lấy đơn hàng:", error);
    throw new Error(t("shopApi:order.fetchFailed"));
  }
};

/** Khách tự huỷ đơn (chỉ khi chưa giao cho vận chuyển). Đơn đã thanh toán được hoàn tiền vào số dư. */
export const cancelMyOrder = async (orderId) => {
  try {
    await request(axiosPrivate, {
      method: "DELETE",
      url: `/orders/${orderId}`,
    });
  } catch (error) {
    throw new Error(getApiErrorMessage(error, t("shopApi:order.cancelFailed")));
  }
};

export const getReferenceOrder = async (reference) => {
  try {
    const response = await request(axiosPrivate, {
      method: "GET",
      url: `/orders/me?orderCode=${reference}`,
    });
    return response.data;
  } catch (error) {
    console.error("Lỗi ở lấy đơn hàng theo mã tham chiếu:", error);
    throw new Error(t("shopApi:order.fetchByReferenceFailed"));
  }
};

export const getOrders = async (data) => {
  try {
    const {
      page,
      size,
      sortedBy,
      sortDirection,
      status,
      minTotal,
      maxTotal,
      startDate,
      endDate,
    } = data;
    const response = await request(axiosPrivate, {
      method: "GET",
      url: "/orders",
      params: {
        page,
        size,
        sortedBy,
        sortDirection,
        status,
        minTotal,
        maxTotal,
        startDate,
        endDate,
      },
    });
    return response.data;
  } catch (error) {
    console.error("Lỗi ở lấy đơn hàng:", error);
    throw new Error(t("shopApi:order.fetchFailed"));
  }
};

export const updateStatus = async (data) => {
  try {
    const { status, orderId } = data;
    await request(axiosPrivate, {
      method: "PUT",
      url: `/orders/${orderId}?status=${status}`,
    });
  } catch (error) {
    console.error("Lỗi ở cập nhật trạng thái:", error);
    // VD: "Không thể chuyển đơn hàng sang trạng thái này...", "Đơn hàng chưa được thanh toán..."
    throw new Error(getApiErrorMessage(error, t("shopApi:order.updateStatusFailed")));
  }
};

// Nhãn/mô tả trạng thái dịch qua getter để luôn theo ngôn ngữ hiện tại
const orderStatus = (key, color, filterKey) => ({
  get label() {
    return t(`order:status.${key}`);
  },
  get description() {
    return t(`order:statusDescription.${key}`);
  },
  color,
  filterKey,
});

export const ORDER_STATUS_MAP = {
  PENDING: orderStatus("pending", "bg-yellow-500 text-white", "PENDING"), // Màu vàng cho chờ đợi; filterKey dùng cho filter UI
  PROCESSING: orderStatus("processing", "bg-blue-500 text-white", "PROCESSING"), // Màu xanh dương cho xử lý
  SHIPPED: orderStatus("shipped", "bg-green-500 text-white", "SHIPPED"), // Màu xanh lá cho đang giao
  DELIVERED: orderStatus("delivered", "bg-green-700 text-white", "SHIPPED"), // Màu xanh đậm cho hoàn tất; group vào "Đã giao hàng" trong filter
  PENDING_ASSIGNMENT: orderStatus("pendingAssignment", "bg-orange-500 text-white", "PENDING"), // Màu cam cho chờ phân công
  CANCELLED: orderStatus("cancelled", "bg-red-500 text-white", "CANCELED"), // Màu đỏ cho hủy
};

export const getOrderStatusInfo = (status) => {
  return ORDER_STATUS_MAP[status] || {
    label: t("order:status.unknown"),
    description: t("order:statusDescription.unknown"),
    color: "bg-gray-500 text-white",
  };
};