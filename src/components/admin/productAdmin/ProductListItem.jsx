import React from "react";
import { Eye, Edit, Trash } from "lucide-react";
import StatusBadge from "./StatusBadge";
import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { formatCurrency } from "@/i18n/format";
import { optionLabel } from "@/utils/product/optionLabel";

const optionSummary = (product) =>
  (product.options || [])
    .map((option) => `${optionLabel(option.name)}: ${option.values.map((value) => value.value).join(", ")}`)
    .join(" · ");

const priceRange = (product) => {
  const min = product.minPrice ?? product.basePrice;
  const max = product.maxPrice ?? min;
  if (min === null || min === undefined) return "—";
  return Number(min) === Number(max) ? formatCurrency(min) : `${formatCurrency(min)} – ${formatCurrency(max)}`;
};

const ProductListItem = ({
  product,
  onView,
  onEdit,
  onDelete,
  onToggleActive,
}) => {
  const { t } = useTranslation("adminProduct");
  return (
    <motion.tr
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      // whileHover={{ scale: 1.02 }}
      className="hover:bg-gray-50"
    >
      <td className="px-4 py-4 whitespace-nowrap">
        <div className="flex items-center">
          <div className="flex-shrink-0 h-10 w-10 rounded-lg overflow-hidden">
            <img
              src={product?.images?.[0]?.image || product?.images?.[0]}
              alt={product.name}
              className="h-full w-full object-cover"
            />
          </div>
          <div className="ml-4 ">
            <div className="font-medium  text-gray-900">{product.name}</div>
            <div className="text-sm text-gray-500">{product.id}</div>
          </div>
        </div>
      </td>
      <td className="px-4 py-4 text-left text-sm text-gray-600">
        {product.options?.length > 0 ? (
          <>
            <div className="font-medium text-gray-800">{t("list.variantCount", { count: product.variantCount ?? 0 })}</div>
            <div className="text-xs text-gray-500 truncate max-w-[220px]" title={optionSummary(product)}>
              {optionSummary(product)}
            </div>
          </>
        ) : (
          <span className="text-gray-400">{t("list.noVariants")}</span>
        )}
      </td>
      <td className="px-4 py-4 whitespace-nowrap text-right text-sm text-gray-800">{priceRange(product)}</td>
      <td className="px-4 py-4 whitespace-nowrap text-right text-sm">
        <span className={product.stock > 0 ? "text-gray-800" : "text-red-500 font-medium"}>
          {product.stock > 0 ? product.stock : t("list.outOfStock")}
        </span>
      </td>
      <td className="px-4 py-4 whitespace-nowrap text-right text-sm text-gray-600">{product.totalSold ?? 0}</td>
      <td className="px-4 py-4 whitespace-nowrap items-center gap-2 flex justify-center">
        <StatusBadge status={product.isActive} />
        <button
          onClick={() => onToggleActive(product)}
          className={`ml-2 px-2 py-1 rounded cursor-pointer ${
            product.isActive
              ? "bg-red-200 text-red-700"
              : "bg-green-200 text-green-700"
          }`}
          title={product.isActive ? t("status.hidden") : t("status.visible")}
        >
          {product.isActive ? t("list.turnOff") : t("list.turnOn")}
        </button>
      </td>
      <td className="px-4 py-4 whitespace-nowrap text-sm font-medium ">
        <div className="flex space-x-2 justify-center">
          <button
            onClick={() => onView(product)}
            className="cursor-pointer text-blue-600 hover:text-blue-900"
            title={t("common:action.viewDetail")}
          >
            <Eye className="h-4 w-4" />
          </button>
          <button
            onClick={() => onEdit(product)}
            className="cursor-pointer text-orange-500 hover:text-orange-700"
            title={t("common:action.edit")}
          >
            <Edit className="h-4 w-4" />
          </button>
          <button
            onClick={() => onDelete(product)}
            className="cursor-pointer text-red-500 hover:text-red-700"
            title={t("common:action.delete")}
          >
            <Trash className="h-4 w-4" />
          </button>
        </div>
      </td>
    </motion.tr>
  );
};

export default ProductListItem;
