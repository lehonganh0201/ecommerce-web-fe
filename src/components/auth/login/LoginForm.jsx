/* eslint-disable */
import React, { useState } from "react";
import { ErrorMessage, Field, Form, Formik } from "formik";
import axios from "axios";
import { toast } from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";

import { FaRegEye, FaEyeSlash } from "react-icons/fa";
import { FcGoogle } from "react-icons/fc";
import { loginValidationSchema } from "@/utils/validation/authValidation";
import ForgotPassword from "../forgotPassword/ForgotPassword";

import "./LoginForm.scss";
import { login } from "@/apis/auth";

const LoginForm = ({ setIsLogin }) => {
  const { t } = useTranslation("auth");
  const [showPassword, setShowPassword] = useState(false);
  const [isFogotPassword, setIsForgotPassword] = useState(false);
  const navigate = useNavigate();

  const initiateValues = {
    usernameOrEmail: "",
    password: "",
  };

  const handleSubmit = async (values) => {
    try {
      const data = {
        usernameOrEmail: values.usernameOrEmail,
        password: values.password,
      };
      const response = await login(data);
      // const user = await getMe();
      // localStorage.setItem("fullName", user.data.fullName);

      console.log(response)
      if (response?.data.role === "ROLE_ADMIN") {
        navigate("/admin/");
      } else {
        navigate("/");
      }
      toast.success(t("login.success"));
    } catch (error) {
      console.error("Full login error:", JSON.stringify(error, null, 2));
      console.error("Is Axios error:", axios.isAxiosError(error));
      console.error("Error response:", error.response);
      console.error("Error response data:", error.response?.data);
      console.error("Error message:", error.message);

      if (axios.isAxiosError(error) && error.response) {
        const { status, data } = error.response;
        switch (status) {
          case 400:
            toast.error(
              data.message || t("error.invalidData")
            );
            break;
          case 401:
            toast.error(t("error.wrongCredentials"));
            break;
          case 403:
            toast.error(t("error.accountLocked"));
            break;
          case 404:
            toast.error(t("error.accountNotExist"));
            break;
          case 429:
            toast.error(t("error.tooManyAttempts"));
            break;
          case 500:
            toast.error(t("error.systemRetry"));
            break;
          default:
            toast.error(t("error.checkConnection"));
        }
      } else if (
        error.response &&
        error.response.data &&
        error.response.data.status === "ERROR"
      ) {
        const errorData = error.response.data.data;
        if (
          typeof errorData === "string" &&
          errorData.includes("400 Bad Request")
        ) {
          toast.error(t("error.invalidData"));
        } else if (
          typeof errorData === "string" &&
          errorData.includes("401 Unauthorized")
        ) {
          toast.error(t("error.wrongCredentials"));
        } else if (typeof errorData === "string" && errorData.includes("403")) {
          toast.error(t("error.accountLocked"));
        } else if (typeof errorData === "string" && errorData.includes("404")) {
          toast.error(t("error.accountNotExist"));
        } else if (typeof errorData === "string" && errorData.includes("429")) {
          toast.error(t("error.tooManyAttempts"));
        } else if (typeof errorData === "string" && errorData.includes("500")) {
          toast.error(t("error.systemRetry"));
        } else {
          toast.error(t("error.unknownServer"));
        }
      } else {
        toast.error(t("error.cannotConnect"));
      }
    }
  };

  const handleLoginWithGoogle = async () => {
    try {
      const response = await loginWithGoogle();
      window.open(response.data);
    } catch (error) {
      console.log(error);
    }
  };
  return (
    <div data-aos="fade-right" className={`login `}>
      <h1>{t("login.title")}</h1>
      <div className="login-form">
        <Formik
          initialValues={initiateValues}
          validationSchema={loginValidationSchema}
          onSubmit={handleSubmit}
        >
          {({ handleSubmit, errors, values }) => (
            <Form onSubmit={handleSubmit}>
              <div className="login-form_item">
                <label className="login-form_title" htmlFor="usernameOrEmail">
                  {t("login.usernameOrEmail")}
                </label>
                <Field
                  className="login-form_input"
                  type="text"
                  name="usernameOrEmail"
                />
                <ErrorMessage
                  name="usernameOrEmail"
                  component="div"
                  style={{ color: "red", fontSize: "12px" }}
                />
              </div>
              <div className="login-form_item password">
                <label className="login-form_title" htmlFor="password">
                  {t("form.password")}
                </label>
                <Field
                  className="login-form_input"
                  type={showPassword ? "text" : "password"}
                  name="password"
                />
                <ErrorMessage
                  name="password"
                  component="div"
                  style={{ color: "red", fontSize: "12px" }}
                />
                {showPassword ? (
                  <FaRegEye
                    className="eye"
                    onClick={() => setShowPassword(false)}
                  />
                ) : (
                  <FaEyeSlash
                    className="eye"
                    onClick={() => setShowPassword(true)}
                  />
                )}
              </div>
              <button type="submit">{t("login.title")}</button>
              <p>
                {t("login.noAccount")}{" "}
                <span onClick={() => setIsLogin(false)}>{t("register.title")}</span>
              </p>
              <p
                className="p_forgotPassword"
                onClick={() => setIsForgotPassword(true)}
              >
                {t("login.forgotPassword")}
              </p>
              {isFogotPassword && (
                <ForgotPassword setIsForgotPassword={setIsForgotPassword} />
              )}
              <p>{t("login.or")}</p>
              <div className="login-gg">
                <button>
                  <FcGoogle />
                  <p>{t("login.withGoogle")}</p>
                </button>
              </div>
            </Form>
          )}
        </Formik>
      </div>
    </div>
  );
};

export default LoginForm;
