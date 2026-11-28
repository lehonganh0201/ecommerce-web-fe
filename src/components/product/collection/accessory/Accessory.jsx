/* eslint-disable*/
import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

import "./Accessory.scss";
import Line from "@/components/commons/line/Line";
import ProductItem from "../../discountedProduct/productItem/ProductItem";
import { getAllProducts } from "@/apis/product";
const Accessory = () => {
  const { t } = useTranslation("product");
  const [menu, setMenu] = useState("male");
  const [listProduct, setListProduct] = useState([]);

  useEffect(() => {
    const fetchProducts = async () => {
      const data = {
        sortedBy: "basePrice",
        sortDirection: "asc",
        page: 0,
        size: 10,
        categoryName: "",
        status: "true",
      };

      if (menu === "male") {
        data.categoryName = "Men's Footwear";
      } else if (menu === "female") {
        data.categoryName = "SUNSHOPPING Bags, Wallets & Belts";
      } else if (menu === "sock") {
        data.categoryName = "Clothing Accessories";
      }

      try {
        const response = await getAllProducts(data);
        setListProduct(response.data);
      } catch (error) {
        console.log(error);
      }
    };

    fetchProducts();
  }, [menu]);

  return (
    <div data-aos="fade-up" className="accessory">
      <div className="accessory-advertise">
        <div className="accessory-advertise__left">
          <p className="accessory-advertise__logo">
            <span>ND</span>
            <span className="second">Style</span>
          </p>
          <p className="accessory-advertise__title">
            <span>BLACK</span>
            <span className="yellow">FRIDAY</span>
            <span>{t("collection.accessory.whatsOn")}</span>
          </p>
        </div>
        <div className="accessory-advertise__right">
          <div className="accessory-advertise__right-item">
            <div className="accessory-advertise__right-item-one one">
              <p className="title">{t("collection.accessory.saleTitle")}</p>
              <p className="description">{t("collection.accessory.saleDesc")}</p>
            </div>
            <div className="accessory-advertise__right-item-one two">
              <p className="title">{t("collection.accessory.clearanceTitle")}</p>
              <p className="description">{t("collection.accessory.clearanceDesc")}</p>
            </div>
          </div>
          <div className="accessory-advertise__right-item">
            <div className="accessory-advertise__right-item-one three">
              <p className="title">{t("collection.accessory.bogoTitle")}</p>
              <p className="description">{t("collection.accessory.bogoDesc")}</p>
            </div>
            <div className="accessory-advertise__right-item-one four">
              <p className="title">{t("collection.accessory.giftTitle")}</p>
              <p className="description">{t("collection.accessory.giftDesc")}</p>
            </div>
          </div>
        </div>
      </div>
      <Line title={t("collection.accessory.title")} />
      <div data-aos="fade-up" className="accessory-products-menu__list">
        <ul className="accessory-products-menu__list-item">
          <li
            className={`accessory-products-menu__li ${
              menu === "male" ? "active" : ""
            }`}
            onClick={() => setMenu("male")}
          >
            {t("collection.accessory.male")}
          </li>
          <li
            className={`accessory-products-menu__li ${
              menu === "female" ? "active" : ""
            }`}
            onClick={() => setMenu("female")}
          >
            {t("collection.accessory.female")}
          </li>
          <li
            className={`accessory-products-menu__li ${
              menu === "sock" ? "active" : ""
            }`}
            onClick={() => setMenu("sock")}
          >
            {t("collection.accessory.sock")}
          </li>
        </ul>
      </div>
      <div data-aos="fade-up" className="accessory-products__list">
        {listProduct?.map((product, index) => (
          <ProductItem key={index} product={product} />
        ))}
      </div>
    </div>
  );
};

export default Accessory;
