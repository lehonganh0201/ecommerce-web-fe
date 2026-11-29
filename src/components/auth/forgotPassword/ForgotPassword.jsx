/* eslint-disable */
import React, { useState } from "react";
import toast from "react-hot-toast";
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
      // forgotPassword() ném Error mang câu lỗi backend (email sai định dạng, gửi quá nhiều lần...)
      toast.error(error.message || t("error.checkConnection"));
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
