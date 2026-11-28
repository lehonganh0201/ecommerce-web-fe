import React, { useState, useEffect } from "react";
import ImageOrderGallery from "./ImageOrderGallery";
import { getProductByVariantId } from "@/apis/variant";
import { getProductByProductId } from "@/apis/product";
import { useTranslation } from "react-i18next";
import { optionLabel } from "@/utils/product/optionLabel";

const OrderItemsGallery = ({ items, token }) => {
  const { t } = useTranslation("adminOrder");
  const [itemsWithImages, setItemsWithImages] = useState([]);


  useEffect(() => {
    async function fetchImages() {
      const newItems = await Promise.all(
        items.map(async (item) => {
          // Tên / ảnh / giá / phân loại lấy từ ảnh chụp lúc đặt hàng; chỉ tồn kho là đọc từ phân loại hiện tại.
          let variant = null;
          let product = null;
          try {
            variant = (await getProductByVariantId(item.variantId)).data;
            product = (await getProductByProductId(variant.productId)).data.data;
          } catch (err) {
            console.log("err:", err);
          }
          const attributes = item.attributes?.length ? item.attributes : variant?.variantAttributes || [];
          return {
            ...item,
            productName: item.productName || product?.name,
            image: item.image || variant?.image || product?.images?.[0]?.image || "",
            imagePrd: product?.images || [],
            stock: variant?.stockQuantity,
            attributes: attributes.map((attr) => ({ name: optionLabel(attr.name), value: attr.value })),
            price: item.unitPrice ?? variant?.price,
          };
        })
      );
      setItemsWithImages(newItems);
    }
    fetchImages();
  }, [items, token]);

  return (
    <div className="p-6">
      <h3 className="text-lg font-semibold mb-4">{t("items.title")}</h3>
      <ImageOrderGallery items={itemsWithImages} token={token} />
      <div className="mt-6">
        <div className="text-sm text-gray-500 mb-2">{t("items.summary")}</div>
        <div className="bg-gray-50 p-4 rounded-lg">
          <div className="grid grid-cols-2 gap-2">
            <div className="text-gray-600">{t("items.itemCount")}</div>
            <div className="text-right font-medium">
              {t("common:unit.items", { count: items.length })}
            </div>
            <div className="text-gray-600">{t("items.total")}</div>
            <div className="text-right font-medium">
              {items
                .reduce(
                  (sum, item) =>
                    sum + parseFloat(item.totalPrice),
                  0
                )
                .toFixed(2)}{" "}
              VND
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderItemsGallery;
