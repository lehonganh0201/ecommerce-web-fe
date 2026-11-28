/* eslint-disable */
import React from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";

import { FaCaretDown } from "react-icons/fa6";
import { FaBars } from "react-icons/fa";
import { IoHeart } from "react-icons/io5";
import { MdAccountCircle } from "react-icons/md";
import { FaShoppingCart } from "react-icons/fa";
import { FaCaretUp } from "react-icons/fa";

import "./Menu.scss";
const Menu = () => {
  const { t } = useTranslation("layout");
  const navigate = useNavigate();
  return (
    <>
      <div className="menu-desktop">
        <ul className="menu-desktop__list">
          <li className="menu-desktop__item">
            <span
              onClick={() => navigate("/")}
              className="menu-desktop__item-span"
            >
              {t("menu.home")}
            </span>
          </li>
          <li className="menu-desktop__item">
            <span
              onClick={() => navigate("/blog")}
              className="menu-desktop__item-span"
            >
              {t("menu.news")}
            </span>
          </li>
          <li className="menu-desktop__item">
            <span
              onClick={() => navigate("/contact")}
              className="menu-desktop__item-span"
            >
              {t("menu.contact")}
            </span>
          </li>
          <li className="menu-desktop__item">
            <span
              onClick={() => navigate("/market-system")}
              className="menu-desktop__item-span"
            >
              {t("menu.storeSystem")}
            </span>
          </li>
          <li className="menu-desktop__item">
            <span
              className="menu-desktop__item-span"
              onClick={() => navigate("/references")}
            >
              {t("menu.orderLookup")}
            </span>
          </li>
        </ul>
      </div>

      <div className="menu-mobile">
        <ul className="menu-mobile__list">
          <li className="menu-mobile__item">
            <FaBars className="menu-mobile_item-icon" />
            <p className="menu-mobile_item-p">{t("menu.menu")}</p>
          </li>
          <li className="menu-mobile__item">
            <IoHeart className="menu-mobile_item-icon" />
            <p className="menu-mobile_item-p">{t("header.favorites")}</p>
          </li>
          <li className="menu-mobile__item">
            <MdAccountCircle className="menu-mobile_item-icon" />
            <p className="menu-mobile_item-p">{t("header.account")}</p>
          </li>
          <li className="menu-mobile__item">
            <FaShoppingCart className="menu-mobile_item-icon" />
            <p className="menu-mobile_item-p">{t("header.cart")}</p>
          </li>
        </ul>
      </div>
    </>
  );
};

export default Menu;
