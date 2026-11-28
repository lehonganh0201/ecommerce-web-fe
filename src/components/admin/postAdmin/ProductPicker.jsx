import React, { useMemo, useState } from "react";
import { Select, Spin } from "antd";
import { X } from "lucide-react";
import debounce from "lodash/debounce";
import { useTranslation } from "react-i18next";
import { getProducts } from "@/apis/product";

const MAX_PRODUCTS = 8;

const toOption = (product) => ({
  value: product.id,
  label: product.name,
  product: {
    id: product.id,
    name: product.name,
    basePrice: product.basePrice,
    image: product.image || product.images?.[0]?.image,
  },
});

/**
 * Chọn sản phẩm gắn vào bài viết (khối "Sản phẩm trong bài"), tối đa 8, giữ thứ tự chọn.
 * value: danh sách { id, name, basePrice, image }
 */
const ProductPicker = ({ value = [], onChange }) => {
  const { t } = useTranslation("post");
  const [options, setOptions] = useState([]);
  const [loading, setLoading] = useState(false);

  const search = useMemo(
    () =>
      debounce(async (keyword) => {
        setLoading(true);
        try {
          const res = await getProducts({ page: 0, size: 10, keyword: keyword || undefined });
          setOptions((res.data || []).map(toOption));
        } catch (error) {
          console.error(error);
        } finally {
          setLoading(false);
        }
      }, 400),
    []
  );

  const selectedIds = value.map((product) => product.id);

  const handleSelect = (id, option) => {
    if (selectedIds.includes(id) || value.length >= MAX_PRODUCTS) return;
    onChange([...value, option.product]);
  };

  return (
    <div>
      <Select
        showSearch
        value={null}
        placeholder={
          value.length >= MAX_PRODUCTS
            ? t("productPicker.maxReached", { max: MAX_PRODUCTS })
            : t("productPicker.searchPlaceholder")
        }
        disabled={value.length >= MAX_PRODUCTS}
        filterOption={false}
        onSearch={search}
        onFocus={() => options.length === 0 && search("")}
        onSelect={handleSelect}
        notFoundContent={loading ? <Spin size="small" /> : t("productPicker.notFound")}
        options={options.filter((option) => !selectedIds.includes(option.value))}
        optionRender={(option) => (
          <div className="flex items-center gap-2">
            <img src={option.data.product.image || "/vite.svg"} alt="" className="w-8 h-8 object-cover rounded" />
            <span className="truncate">{option.data.label}</span>
          </div>
        )}
        style={{ width: "100%" }}
      />
      <ul className="mt-2 space-y-1">
        {value.map((product) => (
          <li key={product.id} className="flex items-center gap-2 text-sm bg-gray-50 rounded-md p-1.5">
            <img src={product.image || "/vite.svg"} alt="" className="w-8 h-8 object-cover rounded" />
            <span className="flex-1 truncate" title={product.name}>
              {product.name}
            </span>
            <button
              type="button"
              className="text-gray-400 hover:text-red-500"
              onClick={() => onChange(value.filter((item) => item.id !== product.id))}
            >
              <X size={14} />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default ProductPicker;
