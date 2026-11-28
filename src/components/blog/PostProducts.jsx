import React from "react";
import { Link } from "react-router-dom";
import { ShoppingBag } from "lucide-react";
import { useTranslation } from "react-i18next";
import { formatCurrency } from "@/i18n/format";

/** Khối "Sản phẩm trong bài": các sản phẩm admin gắn vào bài viết, dẫn tới trang chi tiết sản phẩm. */
const PostProducts = ({ products = [] }) => {
  const { t } = useTranslation("blog");
  if (products.length === 0) return null;

  return (
    <section className="mt-10">
      <h2 className="flex items-center gap-2 text-xl font-bold text-gray-800 mb-4">
        <ShoppingBag size={20} className="text-[#ff6347]" /> {t("detail.products")}
      </h2>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {products.map((product) => (
          <Link
            key={product.id}
            to={`/product/${product.id}`}
            className="group bg-white rounded-lg border border-gray-100 overflow-hidden hover:shadow-md transition"
          >
            <div className="aspect-square bg-gray-50 overflow-hidden">
              {product.image && (
                <img
                  src={product.image}
                  alt={product.name}
                  loading="lazy"
                  className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                />
              )}
            </div>
            <div className="p-3">
              <p className="text-sm font-medium text-gray-800 line-clamp-2 min-h-[2.5rem]">{product.name}</p>
              <p className="text-[#ff6347] font-semibold mt-1">{formatCurrency(product.basePrice)}</p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
};

export default PostProducts;
