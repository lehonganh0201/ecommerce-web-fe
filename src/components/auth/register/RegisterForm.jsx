/* eslint-disable */
import React, { useState } from "react";
import { ErrorMessage, Field, Form, Formik } from "formik";
import { toast } from "react-toastify";
import axios from "axios";
import { useTranslation } from "react-i18next";

import { FaRegEye, FaEyeSlash } from "react-icons/fa";
import { registerValidationSchema } from "@/utils/validation/authValidation";
import { FcGoogle } from "react-icons/fc";

import "./RegisterForm.scss";
import { register } from "@/apis/auth";
import { useNavigate } from "react-router-dom";

const RegisterForm = ({ setIsLogin }) => {
  const { t } = useTranslation("auth");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const initiateValues = {
    firstName: "",
    lastName: "",
    email: "",
    userName: "",
    password: "",
    confirmPassword: "",
    phoneNumber: "",
    isMale: true,
    dateOfBirth: "",
  };

  const navigate = useNavigate();

  const handleSubmit = async (values) => {
    const data = {
      username: values.userName,
      password: values.password,
      email: values.email,
      firstName: values.firstName,
      lastName: values.lastName,
      phoneNumber: values.phoneNumber,
      isMale: values.isMale,
      dateOfBirth: values.dateOfBirth,
    };

    try {
      await register(data);
      toast.success(t("register.success"));
      navigate("/verifyOTP", { state: { email: data.email } });
      setIsLogin(true);
    } catch (error) {
      if (axios.isAxiosError(error) && error.response) {
        switch (error.response.status) {
          case 500:
            toast.error(t("error.system"));
            break;
          case 400:
            toast.error(t("error.accountExists"));
            break;
          default:
            toast.error(t("error.checkConnection"));
        }
      }
      console.log(error);
    }
  };

  return (
    <div data-aos="fade-right" className={`register `}>
      <h1>{t("register.title")}</h1>
      <div className="register-form">
        <Formik
          initialValues={initiateValues}
          validationSchema={registerValidationSchema}
          onSubmit={handleSubmit}
        >
          {({ handleSubmit, errors, values }) => (
            <Form onSubmit={handleSubmit}>
              <div className="register-form_item">
                <label className="register-form_title" htmlFor="firstName">
                  {t("form.firstName")}
                </label>
                <Field
                  className="register-form_input"
                  type="text"
                  name="firstName"
                />
                <ErrorMessage
                  name="firstName"
                  component="div"
                  style={{ color: "red", fontSize: "12px" }}
                />
              </div>
              <div className="register-form_item">
                <label className="register-form_title" htmlFor="lastName">
                  {t("form.lastName")}
                </label>
                <Field
                  className="register-form_input"
                  type="text"
                  name="lastName"
                />
                <ErrorMessage
                  name="lastName"
                  component="div"
                  style={{ color: "red", fontSize: "12px" }}
                />
              </div>
              <div className="register-form_item">
                <label className="register-form_title" htmlFor="email">
                  Email
                </label>
                <Field
                  className="register-form_input"
                  type="email"
                  name="email"
                />
                <ErrorMessage
                  name="email"
                  component="div"
                  style={{ color: "red", fontSize: "12px" }}
                />
              </div>
              <div className="register-form_item">
                <label className="register-form_title" htmlFor="phoneNumber">
                  {t("form.phoneNumber")}
                </label>
                <Field
                  className="register-form_input"
                  type="text"
                  name="phoneNumber"
                />
                <ErrorMessage
                  name="phoneNumber"
                  component="div"
                  style={{ color: "red", fontSize: "12px" }}
                />
              </div>
              <div className="register-form_item">
                <label className="register-form_title" htmlFor="email">
                  {t("form.gender")}
                </label>
                <Field
                  as="select"
                  className="register-form_input"
                  name="isMale"
                >
                  <option value={true}>{t("form.male")}</option>
                  <option value={false}>{t("form.female")}</option>
                </Field>
                <ErrorMessage
                  name="isMale"
                  component="div"
                  style={{ color: "red", fontSize: "12px" }}
                />
              </div>
              <div className="register-form_item">
                <label className="register-form_title" htmlFor="dateOfBirth">
                  {t("form.dateOfBirth")}
                </label>
                <Field
                  className="register-form_input"
                  type="date"
                  name="dateOfBirth"
                />
                <ErrorMessage
                  name="dateOfBirth"
                  component="div"
                  style={{ color: "red", fontSize: "12px" }}
                />
              </div>
              <div className="register-form_item">
                <label className="register-form_title" htmlFor="userName">
                  {t("form.username")}
                </label>
                <Field
                  className="register-form_input"
                  type="text"
                  name="userName"
                />
                <ErrorMessage
                  name="userName"
                  component="div"
                  style={{ color: "red", fontSize: "12px" }}
                />
              </div>
              <div className="register-form_item password">
                <label className="register-form_title" htmlFor="password">
                  {t("form.password")}
                </label>
                <Field
                  className="register-form_input"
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
              <div className="register-form_item password">
                <label
                  className="register-form_title"
                  htmlFor="confirmPassword"
                >
                  {t("form.confirmPassword")}
                </label>
                <Field
                  className="register-form_input"
                  type={showConfirmPassword ? "text" : "password"}
                  name="confirmPassword"
                />
                <ErrorMessage
                  name="confirmPassword"
                  component="div"
                  style={{ color: "red", fontSize: "12px" }}
                />
                {showConfirmPassword ? (
                  <FaRegEye
                    className="eye"
                    onClick={() => showConfirmPassword(false)}
                  />
                ) : (
                  <FaEyeSlash
                    className="eye"
                    onClick={() => setShowConfirmPassword(true)}
                  />
                )}
              </div>

              <button type="submit">{t("register.title")}</button>
              <p>
                {t("register.haveAccount")}{" "}
                <span onClick={() => setIsLogin(true)}>{t("login.title")}</span>
              </p>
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

export default RegisterForm;
