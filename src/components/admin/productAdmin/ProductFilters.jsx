import React from "react";
import { Search, Plus, Download } from "lucide-react";
import ProductStatusFilter from "./ProductStatusFilter";
import { useTranslation } from "react-i18next";

const ProductFilters = ({
  searchQuery,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  onExportExcel,
  onAddProduct,
}) => {
  const { t } = useTranslation("adminProduct");
  return (
    <div className="bg-white p-4 rounded-lg shadow-sm mb-6 flex flex-col sm:flex-row gap-3 justify-between items-start sm:items-center">
      <div className="w-full sm:w-auto">
        <div className="relative">
          <input
            type="text"
            placeholder={t("filters.searchPlaceholder")}
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
          />
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
        </div>
      </div>

      <ProductStatusFilter
        statusFilter={statusFilter}
        onFilterChange={onStatusFilterChange}
      />

      <div className="w-full sm:w-auto flex gap-3 flex-wrap">
        <button
          onClick={onExportExcel}
          className="flex items-center px-4 py-2 border border-gray-300 rounded-lg cursor-pointer text-gray-700 hover:bg-green-500 hover:text-white duration-200"
        >
          <Download className="h-4 w-4 mr-2" />
          {t("filters.exportExcel")}
        </button>
        <button
          onClick={onAddProduct}
          className="flex items-center px-4 py-2 bg-orange-500 text-white rounded-lg cursor-pointer hover:bg-orange-600 duration-200"
        >
          <Plus className="h-4 w-4 mr-2" />
          {t("filters.addProduct")}
        </button>
      </div>
    </div>
  );
};

export default ProductFilters;
