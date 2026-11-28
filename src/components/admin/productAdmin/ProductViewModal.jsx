import React, { useEffect, useState } from "react";
import { Spin } from "antd";
import { X } from "lucide-react";
import { toast } from "react-hot-toast";
import { useTranslation } from "react-i18next";
import StatusBadge from "./StatusBadge";
import { getProductByProductId } from "@/apis/product";
import { getVariantsByProductId } from "@/apis/variant";
import { formatCurrency, formatDate } from "@/i18n/format";
import { getErrorMessage } from "@/utils/post/postHelpers";
import { optionLabel } from "@/utils/product/optionLabel";

const Info = ({ label, children }) => (
  <div>
    <div className="text-xs text-gray-500">{label}</div>
    <div className="font-medium text-gray-800">{children}</div>
  </div>
);

/** Xem nhanh sản phẩm (chỉ đọc). Mọi chỉnh sửa, kể cả phân loại, làm ở trang soạn sản phẩm. */
const ProductViewModal = ({ product, onClose, onEdit }) => {
  const { t } = useTranslation("adminProduct");
  const [detail, setDetail] = useState(null);
  const [variants, setVariants] = useState([]);

  useEffect(() => {
    let cancelled = false;
    Promise.all([getProductByProductId(product.id), getVariantsByProductId(product.id)])
      .then(([productRes, variantsRes]) => {
        if (cancelled) return;
        setDetail(productRes.data.data);
        setVariants(variantsRes.data || []);
      })
      .catch((err) => {
        if (!cancelled) toast.error(getErrorMessage(err, t("toast.fetchProductFailed")));
      });
    return () => {
      cancelled = true;
    };
  }, [product.id, t]);

  const options = detail?.options || [];
  const valueImage = (variant) => {
    if (variant.image) return variant.image;
    const first = options[0];
    const attr = first && variant.variantAttributes?.find((a) => a.name.toLowerCase() === first.name.toLowerCase());
    return attr && first.values.find((v) => v.value.toLowerCase() === attr.value.toLowerCase())?.image;
  };
  const valueOf = (variant, option) =>
    variant.variantAttributes?.find((a) => a.name.toLowerCase() === option.name.toLowerCase())?.value || "—";

  const priceText = () => {
    if (!detail) return "";
    const min = detail.minPrice ?? detail.basePrice;
    const max = detail.maxPrice ?? min;
    return Number(min) === Number(max) ? formatCurrency(min) : `${formatCurrency(min)} – ${formatCurrency(max)}`;
  };

  return (
    <div className="fixed inset-0 bg-[#0000009e] flex items-center justify-center p-4 overflow-auto z-50" onClick={onClose}>
      <div
        className="bg-white rounded-lg shadow-lg w-full max-w-4xl max-h-[90vh] overflow-y-auto"
        onClick={(event) => event.stopPropagation()}
        role="dialog"
        aria-modal="true"
      >
        <div className="sticky top-0 bg-white border-b border-gray-100 px-6 py-4 flex justify-between items-center z-10">
          <h3 className="text-lg font-semibold text-gray-800 truncate">{t("view.title", { name: product.name })}</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 cursor-pointer" aria-label={t("common:action.close")}>
            <X className="h-5 w-5" />
          </button>
        </div>

        {!detail ? (
          <div className="py-16 flex justify-center">
            <Spin />
          </div>
        ) : (
          <div className="p-6 space-y-6">
            <div className="flex flex-col md:flex-row gap-6">
              <div className="w-full md:w-1/3 grid grid-cols-3 gap-2 content-start">
                {(detail.images || []).map((img, index) => (
                  <div key={img.id} className={`relative bg-gray-100 rounded-lg overflow-hidden aspect-square ${index === 0 ? "col-span-3" : ""}`}>
                    <img src={img.image} alt={`${detail.name} - ${index + 1}`} className="w-full h-full object-cover" />
                  </div>
                ))}
              </div>
              <div className="w-full md:w-2/3 space-y-4">
                <h2 className="text-xl font-semibold text-gray-900">{detail.name}</h2>
                <div className="grid grid-cols-2 gap-4">
                  <Info label={t("view.id")}>{detail.id}</Info>
                  <Info label={t("view.category")}>{detail.categoryName}</Info>
                  <Info label={t("view.price")}>{priceText()}</Info>
                  <Info label={t("view.stockLabel")}>{t("view.stockValue", { count: detail.stock || 0 })}</Info>
                  <Info label={t("list.sold")}>{detail.totalSold ?? 0}</Info>
                  <Info label={t("view.createdAt")}>{formatDate(detail.createdAt, true)}</Info>
                  <div>
                    <div className="text-xs text-gray-500 mb-1">{t("view.status")}</div>
                    <StatusBadge status={detail.isActive} />
                  </div>
                </div>
                {detail.description && (
                  <div>
                    <div className="text-xs text-gray-500 mb-1">{t("view.description")}</div>
                    <p className="text-gray-700 text-sm whitespace-pre-line">{detail.description}</p>
                  </div>
                )}
              </div>
            </div>

            <div>
              <div className="flex items-baseline justify-between mb-2">
                <h4 className="text-sm font-semibold text-gray-800">{t("view.variants")}</h4>
                {options.length > 0 && (
                  <span className="text-xs text-gray-500">
                    {options.map((option) => `${optionLabel(option.name)} (${option.values.length})`).join(" × ")}
                  </span>
                )}
              </div>
              {variants.length === 0 ? (
                <p className="text-sm text-gray-500 bg-gray-50 rounded-lg p-4">{t("view.noVariants")}</p>
              ) : (
                <div className="overflow-x-auto rounded-lg border border-gray-200">
                  <table className="min-w-full text-sm">
                    <thead className="bg-gray-50 text-gray-600">
                      <tr>
                        <th className="px-3 py-2 text-left font-medium">{t("view.colImage")}</th>
                        {options.map((option) => (
                          <th key={option.id} className="px-3 py-2 text-left font-medium">{optionLabel(option.name)}</th>
                        ))}
                        <th className="px-3 py-2 text-left font-medium">SKU</th>
                        <th className="px-3 py-2 text-right font-medium">{t("view.colPrice")}</th>
                        <th className="px-3 py-2 text-right font-medium">{t("view.colStock")}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {variants.map((variant) => {
                        const image = valueImage(variant);
                        return (
                          <tr key={variant.id}>
                            <td className="px-3 py-2">
                              {image ? (
                                <img src={image} alt="" className="w-10 h-10 object-cover rounded" />
                              ) : (
                                <span className="text-gray-300 text-xs">{t("view.noImage")}</span>
                              )}
                            </td>
                            {options.map((option) => (
                              <td key={option.id} className="px-3 py-2 text-gray-800">{valueOf(variant, option)}</td>
                            ))}
                            <td className="px-3 py-2 text-gray-500 font-mono text-xs">{variant.sku}</td>
                            <td className="px-3 py-2 text-right">{formatCurrency(variant.price)}</td>
                            <td className={`px-3 py-2 text-right ${variant.stockQuantity > 0 ? "" : "text-red-500 font-medium"}`}>
                              {variant.stockQuantity}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        <div className="sticky bottom-0 bg-white border-t border-gray-100 px-6 py-3 flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 cursor-pointer hover:bg-gray-100 duration-200"
          >
            {t("common:action.close")}
          </button>
          <button
            onClick={() => onEdit(product)}
            className="px-4 py-2 bg-orange-500 rounded-lg text-white cursor-pointer hover:bg-orange-600 duration-200"
          >
            {t("view.editProduct")}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductViewModal;
