import React, { useEffect, useState } from "react";
import "./Ordered.scss";
import { useTranslation } from "react-i18next";
import { getOrderByOrderType } from "@/apis/order";
import OrderedItem from "@/components/order/orderedItem/OrderedItem";
import { getProductByVariantId } from "@/apis/variant";
import { getProductById } from "@/apis/product";

const Ordered = () => {
  const { t } = useTranslation("profile");
  const [orderType, setOrderType] = useState("");
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [hasNext, setHasNext] = useState(false);
  // Tăng lên để tải lại danh sách (ví dụ sau khi huỷ đơn)
  const [reloadKey, setReloadKey] = useState(0);

  /** Tab -> trạng thái backend (nhiều trạng thái cách nhau dấu phẩy). */
  const TABS = [
    { key: "", label: t("common:status.all") },
    { key: "PENDING", label: t("orders.awaitingPayment") },
    { key: "PROCESSING,PENDING_ASSIGNMENT", label: t("orders.processing") },
    { key: "SHIPPED", label: t("orders.shipping") },
    { key: "DELIVERED", label: t("orders.delivered") },
    { key: "CANCELLED", label: t("orders.canceled") },
  ];

  useEffect(() => {
    const fetchOrders = async () => {
      setLoading(true);
      try {
        const response = await getOrderByOrderType(orderType || null, { page: currentPage, size: 10 });
        const { data: ordersData = [], meta = {} } = response || {};

        setTotalPages(meta.totalPages || 0);
        setHasNext(meta.hasNext || false);

        const updatedOrders = await Promise.all(
          ordersData.map(async (order) => {
            const updatedItems = Array.isArray(order.orderItems)
              ? await Promise.all(
                  order.orderItems.map(async (item) => {
                    // Đơn có ảnh chụp lúc đặt (tên, ảnh, phân loại) thì không cần gọi thêm API.
                    if (item.productName) {
                      return { ...item, imageUrl: item.image };
                    }
                    try {
                      const detail = await getProductByVariantId(item.variantId);
                      const product = await getProductById(detail?.data?.productId);

                      return {
                        ...item,
                        productName: product?.data?.name,
                        imageUrl: detail?.data?.image || product?.data?.images?.[0]?.image || ""
                      };
                    } catch (itemError) {
                      console.error(`Error fetching product for variant ${item.variantId}:`, itemError);
                      return {
                        ...item,
                        productName: t("orders.unknownProduct"),
                        imageUrl: "",
                      };
                    }
                  })
                )
              : []; 

            return {
              ...order,
              items: updatedItems,
            };
          })
        );

        setOrders(updatedOrders);
      } catch (error) {
        console.error("Error fetching orders:", error);
        setOrders([]);
      } finally {
        setLoading(false);
      }
    };

    if (orderType !== undefined) { 
      fetchOrders();
    }
  }, [orderType, currentPage, reloadKey]);

  const handlePageChange = (page) => {
    setCurrentPage(page);
  };

  const renderPagination = () => {
    if (totalPages <= 1) return null;
    return (
      <div className="ordered__pagination flex justify-center gap-2 mt-5">
        <button
          onClick={() => handlePageChange(currentPage - 1)}
          disabled={currentPage === 0}
          className="px-3 py-1 bg-gray-300 rounded disabled:opacity-50"
        >
          {t("common:action.previous")}
        </button>
        <span className="px-3 py-1 bg-gray-200 rounded">
          {currentPage + 1} / {totalPages}
        </span>
        <button
          onClick={() => handlePageChange(currentPage + 1)}
          disabled={!hasNext}
          className="px-3 py-1 bg-gray-300 rounded disabled:opacity-50"
        >
          {t("orders.nextPage")}
        </button>
      </div>
    );
  };

  return (
    <div className="ordered" data-aos="fade-left">
      <div className="ordered__container">
        <h1 className="ordered__container-title">{t("orders.title")}</h1>
        <div className="ordered__container-menu" role="tablist">
          {TABS.map((tab) => (
            <p
              key={tab.key || "all"}
              role="tab"
              aria-selected={orderType === tab.key}
              onClick={() => {
                setOrderType(tab.key);
                setCurrentPage(0);
              }}
              className={`${orderType === tab.key ? "bg-[#7d2111]" : "bg-[#ff6347]"}`}
            >
              {tab.label}
            </p>
          ))}
        </div>
        {loading ? (
          <div className="w-full flex flex-col gap-5 mt-5" aria-busy="true">
            {[0, 1].map((i) => (
              <div key={i} className="shadow-lg rounded-lg p-4 animate-pulse">
                <div className="h-4 bg-gray-200 rounded w-1/4 mb-4" />
                <div className="flex gap-4">
                  <div className="w-[100px] h-[100px] bg-gray-200 rounded-lg" />
                  <div className="flex-1 space-y-3">
                    <div className="h-4 bg-gray-200 rounded w-2/3" />
                    <div className="h-4 bg-gray-200 rounded w-1/3" />
                  </div>
                </div>
              </div>
            ))}
            <span className="sr-only">{t("orders.loading")}</span>
          </div>
        ) : orders.length > 0 ? (
          <>
            <div className="w-full h-auto flex flex-col gap-5 mt-5">
              {orders.map((order) => (
                <OrderedItem item={order} key={order.id} onChanged={() => setReloadKey((k) => k + 1)} />
              ))}
            </div>
            {renderPagination()}
          </>
        ) : (
          <p className="ordered__container-empty">{t("orders.empty")}</p>
        )}
      </div>
    </div>
  );
};

export default Ordered;