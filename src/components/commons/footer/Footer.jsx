/* eslint-disable */
import React from 'react';
import { useTranslation } from "react-i18next";

import "./Footer.scss";
const Footer = () => {
  const { t } = useTranslation("layout");
  return (
    <div className="footer" data-aos="fade-up">
      <div className="header-desktop__logo">
        <span className="header-desktop-logo_first">Crea</span>
        <span className="header-desktop-logo_second">T</span>
      </div>
      <ul className="footer__list">
        <li className="footer__title">{t("footer.company")}</li>
        <li className="footer__item">{t("footer.address")}</li>
        <li className="footer__item">Email: ...</li>
        <li className="footer__item">Hotline:...</li>
      </ul>
      <ul className="footer__list">
        <li className="footer__title">{t("footer.aboutUs")}</li>
        <li className="footer__item ">{t("footer.introduction")}</li>
        <li className="footer__item hover">{t("menu.contact")}</li>
        <li className="footer__item hover">{t("menu.news")}</li>
        <li className="footer__item hover">{t("menu.storeSystem")}</li>
        <li className="footer__item hover">{t("footer.products")}</li>
      </ul>
      <ul className="footer__list">
        <li className="footer__title">{t("footer.customerService")}</li>
        <li className="footer__item hover">{t("menu.orderLookup")}</li>
        <li className="footer__item hover">{t("footer.shippingPolicy")}</li>
        <li className="footer__item hover">{t("footer.returnPolicy")}</li>
        <li className="footer__item hover">{t("footer.privacy")}</li>
        <li className="footer__item hover">{t("footer.register")}</li>
      </ul>
    </div>
  );
}

export default Footer
