import React, { useEffect, useState } from "react";
import "./FollowingProducts.scss";
import Layout from "@/components/commons/layout/Layout";
import TitleRouter from "@/components/product/titleRouter/TitleRouter";
import ProductItem from "@/components/product/discountedProduct/productItem/ProductItem";
import { Pagination, Spin } from "antd";
import { useTranslation } from "react-i18next";
import { getProductByProductId } from "@/apis/product";

const PAGE_SIZE = 8;
const LIKE_KEY = "likeProducts";

/**
 * Danh sách yêu thích lưu ở trình duyệt. Mỗi lần mở trang thì lấy lại dữ liệu mới từ API
 * (giá, tồn kho, phân loại), bỏ các sản phẩm đã bị xoá hoặc đang ẩn.
 */
const FollowingProducts = () => {
  const { t } = useTranslation("product");
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const saved = JSON.parse(localStorage.getItem(LIKE_KEY)) || [];
      const fresh = await Promise.all(
        saved.map((item) =>
          getProductByProductId(item.id)
            .then((res) => res.data.data)
            .catch((error) => (error?.status === 404 || error?.response?.status === 404 ? null : item)),
        ),
      );
      if (cancelled) return;
      const visible = fresh.filter((product) => product && product.isActive !== false);
      localStorage.setItem(LIKE_KEY, JSON.stringify(visible));
      setProducts(visible);
      setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleLikeChange = (product, liked) => {
    if (liked) return;
    const next = products.filter((item) => item.id !== product.id);
    setProducts(next);
    setCurrentPage((page) => Math.min(page, Math.max(1, Math.ceil(next.length / PAGE_SIZE))));
  };

  const pageItems = products.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  return (
    <Layout>
      <TitleRouter title={t("wishlist.title")} />
      {loading ? (
        <div className="following-products-empty">
          <Spin />
        </div>
      ) : products.length === 0 ? (
        <div className="following-products-empty">{t("wishlist.empty")}</div>
      ) : (
        <div>
          <div className="following-products">
            {pageItems.map((item) => (
              <ProductItem product={item} key={item.id} onLikeChange={handleLikeChange} />
            ))}
          </div>
          {products.length > PAGE_SIZE && (
            <Pagination
              align="center"
              pageSize={PAGE_SIZE}
              total={products.length}
              current={currentPage}
              onChange={setCurrentPage}
              style={{ marginBottom: "20px" }}
            />
          )}
        </div>
      )}
    </Layout>
  );
};

export default FollowingProducts;
