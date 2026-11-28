/* eslint-disable */
import React, { useEffect, useState } from "react";
import { fakeProducts } from "@/utils/const/Constant";

import "./ProductsContainer.scss";
import ProductItem from "../../discountedProduct/productItem/ProductItem";
import { Pagination } from "antd";
import { getProducts } from "@/apis/product";
import { useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";

const ProductsContainer = ({ price }) => {
  const { t } = useTranslation("product");
  const { id } = useParams();
  const [pageSize, setPageSize] = useState(12);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalProducts, setTotalProducts] = useState(0);
  const [products, setProducts] = useState([]);
  const [sortedBy, setSortedBy] = useState("createdAt"); 
  const [sortDirection, setSortDirection] = useState("desc"); 

  const handleChangePage = (page) => {
    setCurrentPage(page);
  };

  const handleSortChange = (e) => {
    const value = e.target.value;
    switch (value) {
      case "A - Z":
        setSortedBy("name");
        setSortDirection("asc");
        break;
      case "Z - A":
        setSortedBy("name");
        setSortDirection("desc");
        break;
      case "priceAsc":
        setSortedBy("basePrice");
        setSortDirection("asc");
        break;
      case "priceDesc":
        setSortedBy("basePrice");
        setSortDirection("desc");
        break;
      case "newest":
        setSortedBy("createdAt");
        setSortDirection("desc");
        break;
      case "oldest":
        setSortedBy("createdAt");
        setSortDirection("asc");
        break;
      default:
        setSortedBy("createdAt");
        setSortDirection("desc");
    }
  };

  useEffect(() => {
    const fetchProductByCategory = async () => {
      try {
        const minPriceValue = (price?.minPrice ?? 0) !== 0 ? price.minPrice : "";
        const maxPriceValue = (price?.maxPrice ?? 0) !== 0 ? price.maxPrice : "";

        const data = {
          sortedBy,
          sortDirection,
          page: currentPage - 1,
          size: pageSize,
          categoryId: id,
          status: true,
          minPrice: minPriceValue,
          maxPrice: maxPriceValue,
        };

        console.log("Data passed to API:", data); 
        console.log("Type minPrice:", typeof minPriceValue, minPriceValue); 

        const response = await getProducts(data);
        setProducts(response.data?.content || response.data || []);
        setTotalProducts(response.data?.totalElements || 0);
      } catch (error) {
        console.log("Fetch error:", error);
        setProducts([]);
      }
    };
    fetchProductByCategory();
  }, [pageSize, currentPage, price, sortedBy, sortDirection, id]);

  return (
    <div className="productsContainer">
      <div className="productsContainer__header">
        <h1>{t("list.allProducts")}</h1>
        <div className="productsContainer__header-search">
          <p>{t("list.sortBy")}</p>
          <select onChange={handleSortChange}>
            <option value="default">{t("list.sortDefault")}</option>
            <option value="A - Z">A - Z</option>
            <option value="Z - A">Z - A</option>
            <option value="priceAsc">{t("list.sortPriceAsc")}</option>
            <option value="priceDesc">{t("list.sortPriceDesc")}</option>
            <option value="newest">{t("list.sortNewest")}</option>
            <option value="oldest">{t("list.sortOldest")}</option>
          </select>
        </div>
      </div>
      <div className="productsContainer__list">
        {products?.length === 0 ? (
          <p>{t("list.empty")}</p>
        ) : (
          products.map((product, index) => (
            <ProductItem key={product.id || index} product={product} />
          ))
        )}
      </div>
      <Pagination
        align="center"
        pageSize={pageSize}
        total={totalProducts}
        current={currentPage}
        onChange={handleChangePage}
        style={{ marginBottom: "20px" }}
      />
    </div>
  );
};

export default ProductsContainer;