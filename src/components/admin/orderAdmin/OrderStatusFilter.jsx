import React from "react";
import { useTranslation } from "react-i18next";

const OrderStatusFilter = ({ statusFilter, onFilterChange }) => {
  const { t } = useTranslation("adminOrder");
  return (
    <div className="w-full sm:w-auto flex flex-wrap gap-2">
      <span className="text-sm font-medium text-gray-700 self-center mr-2">
        {t("filters.statusLabel")}
      </span>
      <button
        onClick={() => onFilterChange("All")}
        className={`px-3 py-1 rounded-md text-sm ${
          statusFilter === "All"
            ? "bg-orange-500 text-white"
            : "bg-gray-100 text-gray-700 hover:bg-gray-200"
        }`}
      >
        {t("common:status.all")}
      </button>
      <button
        onClick={() => onFilterChange("PENDING")}
        className={`px-3 py-1 rounded-md text-sm ${
          statusFilter === "PENDING"
            ? "bg-yellow-500 text-white"
            : "bg-yellow-100 text-yellow-800 hover:bg-yellow-200"
        }`}
      >
        {t("status.PENDING")}
      </button>
      <button
        onClick={() => onFilterChange("PROCESSING")}
        className={`px-3 py-1 rounded-md text-sm ${
          statusFilter === "PROCESSING"
            ? "bg-indigo-600 text-white"
            : "bg-indigo-100 text-indigo-800 hover:bg-indigo-200"
        }`}
      >
        {t("status.PROCESSING")}
      </button>
      <button
        onClick={() => onFilterChange("SHIPPED")}
        className={`px-3 py-1 rounded-md text-sm ${
          statusFilter === "SHIPPED"
            ? "bg-blue-600 text-white"
            : "bg-blue-100 text-blue-800 hover:bg-blue-200"
        }`}
      >
        {t("status.SHIPPED")}
      </button>
      <button
        onClick={() => onFilterChange("DELIVERED")}
        className={`px-3 py-1 rounded-md text-sm ${
          statusFilter === "DELIVERED"
            ? "bg-green-600 text-white"
            : "bg-green-100 text-green-800 hover:bg-green-200"
        }`}
      >
        {t("status.DELIVERED")}
      </button>
      <button
        onClick={() => onFilterChange("PENDING_ASSIGNMENT")}
        className={`px-3 py-1 rounded-md text-sm ${
          statusFilter === "PENDING_ASSIGNMENT"
            ? "bg-purple-600 text-white"
            : "bg-purple-100 text-purple-800 hover:bg-purple-200"
        }`}
      >
        {t("status.PENDING_ASSIGNMENT")}
      </button>
      <button
        onClick={() => onFilterChange("CANCELLED")}
        className={`px-3 py-1 rounded-md text-sm ${
          statusFilter === "CANCELLED"
            ? "bg-red-600 text-white"
            : "bg-red-100 text-red-800 hover:bg-red-200"
        }`}
      >
        {t("status.CANCELED")}
      </button>
    </div>
  );
};

export default OrderStatusFilter;
