/* eslint-disable*/
import React from "react";
import { useTranslation } from "react-i18next";

import "./NoRegister.scss";
const NoRegister = ({ setIsLogin }) => {
  const { t } = useTranslation("auth");
  return (
    <div data-aos="fade-left" className={`no-register `}>
      <h1>{t("login.title")}</h1>
      <p>{t("panel.loginIntro")}</p>
      <div className="no-register_btn">
        <button onClick={() => setIsLogin(true)}>{t("panel.haveAccount")}</button>
      </div>
    </div>
  );
};

export default NoRegister;
