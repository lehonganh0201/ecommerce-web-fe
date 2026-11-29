// src/components/admin/dashboard/BestSellerTable.jsx
import React from "react";
import { TrendingUp, ShoppingCart } from "lucide-react";
import { useTranslation } from "react-i18next";
import { formatCurrency } from "@/i18n/format";

const BestSellerTable = ({ bestSellingVariants }) => {
  const { t } = useTranslation("dashboard");
  const { totalRevenue = 0, topVariants = [], topNPercentage = 0, topN = 5 } = bestSellingVariants || {};

  // Parse BigDecimal thành number
  const totalRev = parseFloat(totalRevenue) || 0;

  return (
    <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">{t("bestSeller.title")}</h3>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <ShoppingCart className="h-5 w-5 text-gray-400" />
          <span className="text-sm text-gray-500">Status: DELIVERED | Top {topN}</span>
        </div>
      </div>

      {/* Summary */}
      <div className="mb-6 p-4 bg-green-50 rounded-lg">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-600">{t("bestSeller.topRevenue", { count: topN })}</p>
            <p className="text-xl font-bold text-gray-900">{formatCurrency(totalRev)}</p>
          </div>
          <div className="text-right">
            <p className="text-sm text-gray-600">{t("bestSeller.revenueShare")}</p>
            <p className="text-xl font-bold text-green-600">{topNPercentage.toFixed(1)}%</p>
          </div>
        </div>
      </div>

      {/* Top Variants Table */}
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">SKU Variant</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{t("table.productName")}</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">{t("table.quantitySold")}</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">{t("table.revenue")}</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">{t("table.percentage")}</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {topVariants.map((variant, index) => {
              const variantRev = parseFloat(variant.totalRevenue) || 0;
              return (
                <tr key={index} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{variant.variantSku}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {variant.productName}
                    {variant.variantLabel && <div className="text-xs text-gray-500">{variant.variantLabel}</div>}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 text-right">{variant.totalQuantity.toLocaleString()}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 text-right">{formatCurrency(variantRev)}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 text-right">{variant.percentage.toFixed(1)}%</td>
                </tr>
              );
            })}
            {topVariants.length === 0 && (
              <tr>
                <td colSpan={5} className="px-6 py-4 text-center text-gray-500">{t("bestSeller.noData")}</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default BestSellerTable;