/* eslint-disable*/
import React from "react";
import { useTranslation } from "react-i18next";

import "./NoLoginForm.scss";
const NoLoginForm = ({ setIsLogin }) => {
  const { t } = useTranslation("auth");
  return (
    <div data-aos="fade-left" className={`no-login `}>
      <h1>{t("register.title")}</h1>
      <p>{t("panel.registerIntro")}</p>
      <div className="no-login_btn">
        <button onClick={() => setIsLogin(false)}>{t("panel.createAccount")}</button>
      </div>
    </div>
  );
};

export default NoLoginForm;
