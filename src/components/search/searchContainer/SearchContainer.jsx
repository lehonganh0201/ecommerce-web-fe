/* eslint-disable */
import React, { useEffect, useState } from 'react';
import { useSelector } from "react-redux";
import { Pagination } from "antd";
import ProductItem from "@/components/product/discountedProduct/productItem/ProductItem";
import "./SearchContainer.scss";
import { useTranslation } from "react-i18next";

const SearchContainer = ({ searchKeyword, inputImage }) => {
  const { t } = useTranslation("product");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(8);
  const [displayProducts, setDisplayProducts] = useState([]);

  const products = useSelector((state) => state.search.result);

  useEffect(() => {
    const start = (page - 1) * pageSize;
    const end = start + pageSize;
    setDisplayProducts(products?.slice(start, end));
  }, [page, products]);

  const total = products?.length || 0;

  return (
    <div data-aos="fade-up" className="search-container">
      {inputImage && (
        <div className="search-container__image">
          <img src={inputImage} alt={t("search.similarProducts")} />
        </div>
      )}
      <p className="search-total">{t("search.resultCount", { count: total })}</p>
      <div className="search-container__list">
        {displayProducts?.map((product, index) => (
          <ProductItem key={index} product={product} />
        ))}
      </div>
      {total > pageSize && (
        <Pagination
          align="center"
          defaultCurrent={1}
          total={total}
          pageSize={pageSize}
          onChange={(page) => setPage(page)}
        />
      )}
    </div>
  );
}

export default SearchContainer;