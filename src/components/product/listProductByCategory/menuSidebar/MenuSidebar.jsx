/* eslint-disable */
import React, { useState, useEffect } from "react";
import { FaCaretDown, FaCaretUp } from "react-icons/fa";

import "./MenuSideBar.scss";
import { getCategories } from "@/apis/category";
import { sortBy } from "lodash";
import { useTranslation } from "react-i18next";
import { formatCurrency } from "@/i18n/format";
const MenuSidebar = ({ setPrice }) => {
  const { t } = useTranslation("product");
  const [opens, setOpens] = useState([]);
  const [isOpenPrice, setIsOpenPrice] = useState(true);
  const [category, setCategory] = useState([]);

  const handleClick = (value, isOpen) => {
    if (isOpen) {
      setOpens((prev) => [...prev, value]);
    } else {
      setOpens((prev) => prev.filter((item) => item !== value));
    }
  };

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const data = await getCategories({ 
          sortedBy: "createdAt"
        });
        setCategory(data.data || data);
      } catch (error) {
        console.error("Lỗi fetch categories:", error);
        setCategory([]);
      }
    };
    fetchCategories();
  }, []);

  console.log("category", category);
  return (
    <div className="menuSidebar">
      <div className="menuSidebar__category">
        <h1>{t("filter.categories")}</h1>
        {category.map((item, index) => (
          <div key={index}>
            <div key={item.id} className="menuSidebar__category-item">
              <p>{item.name}</p>
              {opens.includes(item.id) ? (
                <FaCaretUp
                  className="icon-up"
                  onClick={() => handleClick(item.id, false)}
                />
              ) : (
                <FaCaretDown
                  className="icon-down"
                  onClick={() => handleClick(item.id, true)}
                />
              )}
            </div>
          </div>
        ))}
      </div>
      <div className="menuSidebar__price">
        <div className="menuSidebar__price-header">
          <p>{t("filter.priceRange")}</p>
          {isOpenPrice ? (
            <FaCaretDown
              className="icon"
              onClick={() => setIsOpenPrice(false)}
            />
          ) : (
            <FaCaretUp className="icon" onClick={() => setIsOpenPrice(true)} />
          )}
        </div>
        {isOpenPrice && (
          <div>
            <div className="menuSidebar__price-item">
              <input
                type="checkbox"
                onChange={(e) => {
                  if (e.target.checked) {
                    setPrice((prev) => ({
                      ...prev,
                      minPrice: 0,
                      maxPrice: 200000,
                    }));
                  } else {
                    setPrice((prev) => ({
                      ...prev,
                      minPrice: 0,
                      maxPrice: 0,
                    }));
                  }
                }}
              />
              <p>{t("filter.priceUnder", { amount: formatCurrency(200000) })}</p>
            </div>
            <div className="menuSidebar__price-item">
              <input
                type="checkbox"
                onChange={(e) => {
                  if (e.target.checked) {
                    setPrice((prev) => ({
                      ...prev,
                      minPrice: 200000,
                      maxPrice: 500000,
                    }));
                  } else {
                    setPrice((prev) => ({
                      ...prev,
                      minPrice: 0,
                      maxPrice: 0,
                    }));
                  }
                }}
              />
              <p>{t("filter.priceBetween", { min: formatCurrency(200000), max: formatCurrency(500000) })}</p>
            </div>
            <div className="menuSidebar__price-item">
              <input
                type="checkbox"
                onChange={(e) => {
                  if (e.target.checked) {
                    setPrice((prev) => ({
                      ...prev,
                      minPrice: 500000,
                      maxPrice: 700000,
                    }));
                  } else {
                    setPrice((prev) => ({
                      ...prev,
                      minPrice: 0,
                      maxPrice: 0,
                    }));
                  }
                }}
              />
              <p>{t("filter.priceBetween", { min: formatCurrency(500000), max: formatCurrency(700000) })}</p>
            </div>
            <div className="menuSidebar__price-item">
              <input
                type="checkbox"
                onChange={(e) => {
                  if (e.target.checked) {
                    setPrice((prev) => ({
                      ...prev,
                      minPrice: 700000,
                      maxPrice: 1000000,
                    }));
                  } else {
                    setPrice((prev) => ({
                      ...prev,
                      minPrice: 0,
                      maxPrice: 0,
                    }));
                  }
                }}
              />
              <p>{t("filter.priceBetween", { min: formatCurrency(700000), max: formatCurrency(1000000) })}</p>
            </div>
            <div className="menuSidebar__price-item">
              <input
                type="checkbox"
                onChange={(e) => {
                  if (e.target.checked) {
                    setPrice((prev) => ({
                      ...prev,
                      minPrice: 1000000,
                    }));
                  } else {
                    setPrice((prev) => ({
                      ...prev,
                      minPrice: 0,
                      maxPrice: 0,
                    }));
                  }
                }}
              />
              <p>{t("filter.priceOver", { amount: formatCurrency(1000000) })}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MenuSidebar;
