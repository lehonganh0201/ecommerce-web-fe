import { MapPin, Package, Truck, User, X } from "lucide-react";
import React from "react";

import { useState } from "react";
import OrderItemsGallery from "./OrderItemsGallery";
import OrderStatusBadge from "./OrderStatusBadge";
import { useTranslation } from "react-i18next";
import { formatDate } from "@/i18n/format";

const OrderViewModal = ({ order, onClose, token }) => {
  const { t } = useTranslation("adminOrder");
  console.log("order in modal:", order);
  const [activeTab, setActiveTab] = useState("details");
  const formatDateTime = (dateTime) => {
    const date = new Date(dateTime + "Z");
    const utc = date.getTime() + date.getTimezoneOffset() * 60000;
    const vnTime = new Date(utc + 7 * 60 * 60 * 1000);

    return formatDate(vnTime, true);
  };
  if (!order) return null;

  return (
    <div className="fixed inset-0 bg-[#0000009e] bg-opacity-50 flex items-center justify-center z-50 p-4 ">
      <div className="bg-white rounded-lg shadow-lg w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
        <div className="flex justify-between items-center p-4 border-b">
          <h3 className="text-lg font-semibold">{t("view.title", { code: order.orderCode })}</h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <X className="h-5 w-5 cursor-pointer" />
          </button>
        </div>

        <div className="flex border-b">
          <button
            className={`px-4 py-2 font-medium ${
              activeTab === "details"
                ? "text-orange-600 border-l-2 border-r-2 cursor-pointer"
                : "text-gray-500 hover:text-gray-700 cursor-pointer"
            }`}
            onClick={() => setActiveTab("details")}
          >
            {t("view.tabDetails")}
          </button>
          <button
            className={`px-4 py-2 font-medium ${
              activeTab === "items"
                ? "text-orange-600 border-l-2 border-r-2 cursor-pointer"
                : "text-gray-500 cursor-pointer hover:text-gray-700"
            }`}
            onClick={() => setActiveTab("items")}
          >
            {t("view.tabItems", { count: order.orderItems.length })}
          </button>
        </div>

        <div className="overflow-y-auto flex-1">
          {activeTab === "details" ? (
            <div className="p-6">
              <div className="mb-6">
                <h4 className="text-lg font-medium mb-4">{t("view.overview")}</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <div className="flex items-start">
                      <div className="bg-orange-100 p-2 rounded-lg mr-3">
                        <Package className="h-5 w-5 text-orange-600" />
                      </div>
                      <div>
                        <div className="text-sm font-medium">
                          {t("view.orderInfo")}
                        </div>
                        <div className="mt-2 space-y-2 text-sm">
                          <div className="grid grid-cols-2 gap-2">
                            <div className="text-gray-500">{t("view.orderCode")}</div>
                            <div>{order.orderCode}</div>
                          </div>
                          <div className="grid grid-cols-2 gap-2">
                            <div className="text-gray-500">{t("view.orderDate")}</div>
                            <div>{formatDateTime(order.createdAt)}</div>
                          </div>
                          <div className="grid grid-cols-2 gap-2">
                            <div className="text-gray-500">{t("view.status")}</div>
                            <div>
                              <OrderStatusBadge value={order.status} />
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="bg-gray-50 p-4 rounded-lg">
                    <div className="flex items-start">
                      <div className="bg-green-100 p-2 rounded-lg mr-3">
                        <Truck className="h-5 w-5 text-green-600" />
                      </div>
                      <div>
                        <div className="text-sm font-medium">
                          {t("view.shippingInfo")}
                        </div>
                        <div className="mt-2 space-y-2 text-sm">
                          <div className="grid grid-cols-2 gap-2">
                            <div className="text-gray-500">
                              {t("view.shippingMethod")}
                            </div>
                            <div>
                              {order?.shippingMethod || t("view.standardShipping")}
                            </div>
                          </div>
                          <div className="grid grid-cols-2 gap-2">
                            <div className="text-gray-500">{t("view.shippingFee")}</div>
                            <div>{order?.shippingFee || t("view.free")}</div>
                          </div>
                          <div className="grid grid-cols-2 gap-2">
                            <div className="text-gray-500">{t("view.deliveryDate")}</div>
                            <div>{order?.expectedDeliveryDate || "N/A"}</div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="bg-gray-50 p-4 rounded-lg">
                    <div className="flex items-start">
                      <div className="bg-purple-100 p-2 rounded-lg mr-3">
                        <MapPin className="h-5 w-5 text-purple-600" />
                      </div>
                      <div>
                        <div className="text-sm font-medium">
                          {t("view.address")}
                        </div>
                        <div className="mt-2 space-y-2 text-sm">
                          <div className="grid grid-cols-2 gap-2">
                            <div className="text-gray-500">{t("view.recipient")}</div>
                            <div>{order?.fullName || "N/A"}</div>
                          </div>
                          <div className="grid grid-cols-2 gap-2">
                            <div className="text-gray-500">{t("view.phone")}</div>
                            <div>{order?.phoneNumber || "N/A"}</div>
                          </div>
                          <div className="grid grid-cols-2 gap-2">
                            <div className="text-gray-500">{t("view.addressLine")}</div>
                            <div>{order?.addressInfo || "N/A"}</div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="mb-6">
                <h4 className="text-lg font-medium mb-4">
                  {t("view.paymentInfo")}
                </h4>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <div className="text-sm text-gray-500 mb-1">
                        {t("view.paymentMethod")}
                      </div>
                      <div>{order.payment.method || t("view.defaultPayment")}</div>
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="text-lg font-medium mb-4">{t("view.totalTitle")}</h4>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-gray-600">{t("view.total")}</span>
                      <span>
                        {order.totalAmount ||
                          order.orderItems
                            .reduce(
                              (sum, item) =>
                                sum +
                                parseFloat(item.totalPrice.replace("$", "")) *
                                  item.quantity,
                              0
                            )
                            .toFixed(2)}{" "}
                        VND
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">{t("view.shippingFee")}</span>
                      <span>{order.shippingFee || t("view.free")}</span>
                    </div>
                    <div className="border-t pt-2 mt-2 flex justify-between font-semibold">
                      <span>{t("view.grandTotal")}</span>
                      <span>{order.totalAmount}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <OrderItemsGallery
              items={order.orderItems}
              onClose={() => setActiveTab("details")}
              token={token}
            />
          )}
        </div>

        <div className="p-4 border-t flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 cursor-pointer bg-gray-200 rounded-lg text-gray-800 hover:bg-gray-300 duration-200"
          >
            {t("common:action.close")}
          </button>
        </div>
      </div>
    </div>
  );
};

export default OrderViewModal;
