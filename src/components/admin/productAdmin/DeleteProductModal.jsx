import React from "react";
import { X } from "lucide-react";
import { useTranslation } from "react-i18next";

const DeleteProductModal = ({ isOpen, onClose, onConfirm, product, loading = false }) => {
  const { t } = useTranslation("adminProduct");
  if (!isOpen || !product) return null;

  return (
    <div className="fixed inset-0 bg-[#0000009e] bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-lg w-full max-w-md p-6">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold">{t("delete.title")}</h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <X className="h-5 w-5 cursor-pointer" />
          </button>
        </div>

        <div className="mb-6">
          <p className="text-gray-600 mb-2">
            {t("delete.message")}
          </p>
          <p className="text-xs text-gray-500 mb-4">{t("delete.hint")}</p>

          <div className="flex items-center p-3 bg-gray-50 rounded-lg">
            {product.images && product.images.length > 0 && (
              <div className="flex-shrink-0 h-12 w-12 rounded-lg overflow-hidden">
                <img
                  src={product.images[0]?.image || product.images[0]?.imageUrl || ""}
                  alt={product.name}
                  className="h-full w-full object-cover"
                />
              </div>
            )}
            <div className={product.images && product.images.length > 0 ? "ml-3" : ""}>
              <div className="font-medium">{product.name}</div>
              <div className="text-sm text-gray-500">{product.id}</div>
            </div>
          </div>
        </div>

        <div className="flex justify-end space-x-3">
          <button
            onClick={onClose}
            className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 cursor-pointer hover:bg-gray-50"
          >
            {t("common:action.cancel")}
          </button>
          <button
            onClick={() => onConfirm(product.id)}
            disabled={loading}
            className="px-4 py-2 bg-red-500 text-white rounded-lg cursor-pointer hover:bg-red-600 disabled:opacity-60 disabled:cursor-wait"
          >
            {loading ? t("delete.deleting") : t("common:action.delete")}
          </button>
        </div>
      </div>
    </div>
  );
};

export default DeleteProductModal;
