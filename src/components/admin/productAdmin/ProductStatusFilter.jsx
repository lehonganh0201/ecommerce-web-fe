import React from "react";
import { useTranslation } from "react-i18next";

const ProductStatusFilter = ({ statusFilter, onFilterChange }) => {
  const { t } = useTranslation("adminProduct");
  return (
    <div className="w-full sm:w-auto flex flex-wrap gap-2">
      <span className="text-sm font-medium text-gray-700 self-center mr-2">
        {t("filters.statusLabel")}
      </span>
      <button
        onClick={() => onFilterChange("All")}
        className={`px-3 py-1 rounded-md text-sm cursor-pointer ${
          statusFilter === "All"
            ? "bg-orange-500 text-white"
            : "bg-orange-50 text-orange-700 hover:bg-orange-100"
        }`}
      >
        {t("filters.all")}
      </button>
      <button
        onClick={() => onFilterChange(true)}
        className={`px-3 py-1 rounded-md text-sm cursor-pointer ${
          statusFilter === true
            ? "bg-green-600 text-white"
            : "bg-green-100 text-green-800 hover:bg-green-200"
        }`}
      >
        {t("filters.visible")}
      </button>
      <button
        onClick={() => onFilterChange(false)}
        className={`px-3 py-1 rounded-md text-sm cursor-pointer ${
          statusFilter === false
            ? "bg-gray-600 text-white"
            : "bg-gray-100 text-gray-800 hover:bg-gray-200"
        }`}
      >
        {t("filters.hidden")}
      </button>
    </div>
  );
};

export default ProductStatusFilter;
