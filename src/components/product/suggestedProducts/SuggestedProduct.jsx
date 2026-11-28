/* eslint-disable */
import React, { useEffect, useState } from "react";

import "./SuggestedProduct.scss";
import Line from "@/components/commons/line/Line";
import ProductItem from "../discountedProduct/productItem/ProductItem";
import { getAllProducts } from "@/apis/product";
import { useTranslation } from "react-i18next";

const SuggestedProduct = () => {
  const { t } = useTranslation("product");
  const [menu, setMenu] = useState("new");

  const [listProduct, setListProduct] = useState([]);
  useEffect(() => {
    const getProducts = async () => {
      const data = {
        sortedBy: "createdAt",
        sortDirection: "desc",
        page: 0,
        size: 8,
        status: "true",
      };

      if (menu === "discount") {
        data.sortedBy = "basePrice";
        data.sortDirection = "asc";
      }

      if (menu === "new") {
        data.sortedBy = "createdAt";
        data.sortDirection = "desc";
      }

      if (menu === "top") {
        data.sortedBy = "totalSold";
        data.sortDirection = "desc";
      }
      
      try {
        const response = await getAllProducts(data);
        setListProduct(response.data);
      } catch (error) {
        console.log(error);
      }
    };
    getProducts();
  }, [menu]);
  return (
    <div className="suggested-products">
      <Line title={t("suggested.title")} />

      <div data-aos="fade-up" className="suggested-products-menu__list">
        <ul className="suggested-products-menu__list-item">
          <li
            className={`suggested-products-menu__li ${
              menu === "new" ? "active" : ""
            }`}
            onClick={() => setMenu("new")}
          >
            {t("suggested.new")}
          </li>
          <li
            className={`suggested-products-menu__li ${
              menu === "discount" ? "active" : ""
            }`}
            onClick={() => setMenu("discount")}
          >
            {t("suggested.bestPrice")}
          </li>
          <li
            className={`suggested-products-menu__li ${
              menu === "top" ? "active" : ""
            }`}
            onClick={() => setMenu("top")}
          >
            {t("suggested.top")}
          </li>
        </ul>
      </div>

      <div data-aos="fade-up" className="suggested-products__list">
        {listProduct?.map((product) => (
          <ProductItem key={product.id} product={product} />
        ))}
      </div>
    </div>
  );
};

export default SuggestedProduct;
