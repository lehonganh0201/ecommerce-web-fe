/* eslint-disable */
import React from 'react'
import { useNavigate } from 'react-router-dom';
import { useTranslation } from "react-i18next";

import "./TitleRouter.scss";

const TitleRouter = ({title}) => {
  const { t } = useTranslation("product");
  const navigate = useNavigate();
  return (
    <div data-aos="fade-up" className="title-router">
      <span onClick={() => navigate("/")} className="title__home">
        {t("breadcrumb.home")} {" > "}
      </span>{" "}
      <span className="title_router">{title}</span>
    </div>
  );
}

export default TitleRouter;
