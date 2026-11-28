/* eslint-disable */
import React, { useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { useTranslation } from "react-i18next";

import "./ForgotPassword.scss";
import { forgotPassword } from "@/apis/auth";

const ForgotPassword = ({ setIsForgotPassword }) => {
  const { t } = useTranslation("auth");
  const [usernameOrEmail, setUsernameOrEmail] = useState("");

  const handleChange = (e) => {
    setUsernameOrEmail(e.target.value);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const data = {
        email: usernameOrEmail,
      };
      await forgotPassword(data);
      toast.success(t("forgotPassword.success"));
      setUsernameOrEmail("");
      setIsForgotPassword(false);
    } catch (error) {
      if (axios.isAxiosError(error) && error.response) {
        switch (error.response.status) {
          case 500:
            toast.error(t("error.system"));
            break;
          case 404:
            toast.error(t("error.accountNotFound"));
            break;
          default:
            toast.error(t("error.checkConnection"));
        }
      }
      console.log(error);
    }
  };
  return (
    <div className="forgot-password">
      <input
        placeholder={t("forgotPassword.emailPlaceholder")}
        type="text"
        name="usernameOrEmail"
        value={usernameOrEmail}
        onChange={handleChange}
      />
      <button type="submit" onClick={(e) => handleSubmit(e)}>
        {t("forgotPassword.submit")}
      </button>
    </div>
  );
};

export default ForgotPassword;
