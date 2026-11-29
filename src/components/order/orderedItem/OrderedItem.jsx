import React, { useEffect, useState } from "react";
import { Modal } from "antd";
import toast from "react-hot-toast";
import { formatCurrency, formatDate } from "@/i18n/format";
import { useTranslation } from "react-i18next";
import { cancelMyOrder, getOrderStatusInfo } from "@/apis/order";
import "./OrderedItem.scss";
import { getProductByVariantId } from "@/apis/variant";
import { optionLabel } from "@/utils/product/optionLabel";

/** Khách chỉ huỷ được khi đơn chưa giao cho vận chuyển (khớp CUSTOMER_CANCELLABLE ở backend). */
const CANCELLABLE = ["PENDING", "PENDING_ASSIGNMENT", "PROCESSING"];

/** Vị trí của từng trạng thái trên thanh tiến trình: Đã đặt → Đang xử lý → Đang giao → Đã giao. */
const STEP_OF_STATUS = { PENDING: 0, PENDING_ASSIGNMENT: 1, PROCESSING: 1, SHIPPED: 2, DELIVERED: 3 };

/** Ảnh thay thế khi sản phẩm không có ảnh (nhúng sẵn, không phụ thuộc trang web khác). */
const PLACEHOLDER_IMAGE =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100"><rect width="100" height="100" fill="#f3f4f6"/>' +
      '<path d="M30 68l14-18 10 12 8-9 12 15z" fill="#d1d5db"/><circle cx="38" cy="38" r="7" fill="#d1d5db"/></svg>'
  );

const StatusTimeline = ({ status, t }) => {
  if (status === "CANCELLED") return null;
  const current = STEP_OF_STATUS[status] ?? 0;
  const steps = [
    t("history.timelinePlaced"),
    t("history.timelineProcessing"),
    t("history.timelineShipped"),
    t("history.timelineDelivered"),
  ];
  return (
    <ol className="flex items-center w-full mb-4" aria-label={t("history.timelinePlaced")}>
      {steps.map((label, index) => {
        const done = index <= current;
        return (
          <li key={label} className="flex-1 flex flex-col items-center relative">
            {index > 0 && (
              <span
                className={`absolute top-[9px] right-1/2 w-full h-[3px] ${index <= current ? "bg-[#ff6347]" : "bg-gray-200"}`}
                aria-hidden="true"
              />
            )}
            <span
              className={`relative z-10 w-5 h-5 rounded-full border-2 ${
                done ? "bg-[#ff6347] border-[#ff6347]" : "bg-white border-gray-300"
              }`}
              aria-hidden="true"
            />
            <span className={`mt-1 text-xs ${done ? "text-[#7d2111] font-medium" : "text-gray-400"}`}>{label}</span>
          </li>
        );
      })}
    </ol>
  );
};

const OrderedItem = ({ item, onChanged }) => {
  const { t } = useTranslation("order");
  const statusInfo = getOrderStatusInfo(item?.status);
  const [products, setProducts] = useState({});
  const [loading, setLoading] = useState(true);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  useEffect(() => {
    const fetchProductsForItems = async () => {
      if (!Array.isArray(item?.items) || item.items.length === 0) {
        setLoading(false);
        return;
      }
      try {
        // Đơn cũ không có ảnh chụp lúc đặt thì mới phải tra cứu theo phân loại
        await Promise.all(
          item.items
            .filter((product) => product?.variantId && !product.productName)
            .map(async (product) => {
              try {
                const response = await getProductByVariantId(product.variantId);
                const productData = response?.data || {};
                setProducts((prev) => ({
                  ...prev,
                  [product.variantId]: { productName: productData.productName, imageUrl: productData.imageUrl || "" },
                }));
              } catch {
                setProducts((prev) => ({ ...prev, [product.variantId]: { productName: null, isUnknown: true, imageUrl: "" } }));
              }
            })
        );
      } finally {
        setLoading(false);
      }
    };
    fetchProductsForItems();
  }, [item?.items]);

  const getUnitPrice = (totalPrice, quantity) => (quantity > 0 ? totalPrice / quantity : totalPrice);

  const payment = item?.payment || {};
  const isPaid = payment.status === "PAID";
  const awaitingOnlinePayment =
    payment.status === "PENDING" && (payment.method === "MOMO" || payment.method === "VN_PAY") && item?.status !== "CANCELLED";

  const renderPaymentMethod = () => {
    const methodLabels = {
      COD: t("paymentMethod.cod"),
      MOMO: t("paymentMethod.momo"),
      VN_PAY: t("paymentMethod.vnpay"),
      ON_SITE: t("paymentMethod.balance"),
    };
    const statusLabels = {
      PAID: t("paymentStatus.paid"),
      FAILED: t("paymentStatus.failed"),
      REFUNDED: t("paymentStatus.refunded"),
      PENDING: payment.method === "COD" ? t("paymentStatus.codPending") : t("paymentStatus.unpaid"),
    };
    const paymentLabel = methodLabels[payment.method] || t("paymentMethod.unknown");
    return `${paymentLabel} - ${statusLabels[payment.status] || t("paymentStatus.unpaid")}`;
  };

  const handleCancel = async () => {
    setCancelling(true);
    try {
      await cancelMyOrder(item.id);
      toast.success(t("history.cancelSuccess"));
      setConfirmOpen(false);
      onChanged?.();
    } catch (error) {
      toast.error(error.message);
    } finally {
      setCancelling(false);
    }
  };

  if (loading) {
    return (
      <div className="shadow-lg rounded-lg p-4 mb-4 animate-pulse" aria-busy="true">
        <div className="h-4 bg-gray-200 rounded w-1/3 mb-4" />
        <div className="flex gap-4">
          <div className="w-[100px] h-[100px] bg-gray-200 rounded-lg" />
          <div className="flex-1 space-y-3">
            <div className="h-4 bg-gray-200 rounded w-2/3" />
            <div className="h-4 bg-gray-200 rounded w-1/2" />
          </div>
        </div>
        <span className="sr-only">{t("history.loadingProducts")}</span>
      </div>
    );
  }

  return (
    <div className="shadow-lg rounded-lg p-4 mb-4">
      <div className="flex justify-between items-center mb-4 flex-wrap gap-2">
        <p className="italic">{formatDate(item?.createdAt)}</p>
        <div className="flex items-center gap-4">
          <span className={`status-badge px-2 py-1 rounded text-sm ${statusInfo.color}`}>{statusInfo.label}</span>
          {item?.expectedDeliveryDate && item?.status !== "CANCELLED" && item?.status !== "DELIVERED" && (
            <p className="text-gray-600 text-sm">
              {t("history.expectedDelivery", { date: formatDate(item.expectedDeliveryDate) })}
            </p>
          )}
        </div>
      </div>

      <StatusTimeline status={item?.status} t={t} />

      {awaitingOnlinePayment && (
        <p className="mb-4 text-sm text-amber-700 bg-amber-50 border border-amber-200 rounded px-3 py-2">
          {t("history.awaitingPayment")}
        </p>
      )}

      {Array.isArray(item?.items) && item?.items.length > 0 ? (
        item.items.map((product, index) => {
          const productDetails = products[product?.variantId] || {};
          const displayName =
            product?.productName || (productDetails.isUnknown ? t("history.unknownProduct") : productDetails.productName);
          const displayImage = product?.imageUrl || productDetails.imageUrl;

          return (
            <div className="flex gap-4 items-center mb-4" key={product.id || index}>
              <img
                className="w-[100px] h-[100px] object-cover rounded-lg"
                src={displayImage || PLACEHOLDER_IMAGE}
                alt={displayName || t("history.productAlt")}
                loading="lazy"
              />

              <div className="w-full flex justify-between items-center gap-4">
                <div className="flex flex-col gap-2">
                  <h3 className="font-semibold">{displayName}</h3>
                  {product?.attributes?.length > 0 && (
                    <p className="text-sm text-gray-500">
                      {t("history.variant")}{" "}
                      {product.attributes.map((attr) => `${optionLabel(attr.name)}: ${attr.value}`).join(", ")}
                    </p>
                  )}
                  <p>
                    {t("history.unitPrice")}{" "}
                    <span className="text-[#7d2111]">
                      {formatCurrency(product?.unitPrice ?? getUnitPrice(product?.totalPrice, product?.quantity))}
                    </span>
                  </p>
                  <p>
                    {t("history.quantity")} <span>{product?.quantity || 0}</span>
                  </p>
                  <p className="text-sm text-gray-600">
                    {t("history.itemTotal", { amount: formatCurrency(product?.totalPrice) })}
                  </p>
                </div>
                {/* Mã đơn hàng chỉ hiển thị ở item đầu tiên để tránh lặp */}
                {index === 0 && (
                  <div className="flex flex-col gap-2 method text-right">
                    <p>
                      {t("history.orderCode")} <span className="text-[#7d2111] font-semibold">{item?.orderCode}</span>
                    </p>
                    <p className="text-sm">{renderPaymentMethod()}</p>
                  </div>
                )}
              </div>
            </div>
          );
        })
      ) : (
        <p className="text-gray-500 italic">{t("history.noItems")}</p>
      )}

      <div className="w-full flex justify-between items-center pt-4 border-t flex-wrap gap-3">
        <p className="text-gray-600">{t("history.address", { address: item?.addressInfo || t("history.unknown") })}</p>
        <div className="flex items-center gap-4">
          <div className="italic font-semibold">
            {t("history.orderTotal", { amount: formatCurrency(item?.totalAmount) })}
          </div>
          {CANCELLABLE.includes(item?.status) && (
            <button
              type="button"
              onClick={() => setConfirmOpen(true)}
              className="px-4 py-1.5 rounded border border-red-500 text-red-600 hover:bg-red-50 transition"
            >
              {t("history.cancel")}
            </button>
          )}
        </div>
      </div>

      <Modal
        open={confirmOpen}
        title={t("history.cancelConfirmTitle", { code: item?.orderCode })}
        okText={cancelling ? t("history.cancelling") : t("history.cancelConfirmOk")}
        cancelText={t("history.cancelConfirmKeep")}
        okButtonProps={{ danger: true, loading: cancelling }}
        onOk={handleCancel}
        onCancel={() => !cancelling && setConfirmOpen(false)}
      >
        <p>{t("history.cancelConfirmBody")}</p>
        {isPaid && (
          <p className="mt-2 font-medium">
            {t("history.cancelConfirmRefund", { amount: formatCurrency(payment.amount ?? item?.totalAmount) })}
          </p>
        )}
      </Modal>
    </div>
  );
};

export default OrderedItem;
