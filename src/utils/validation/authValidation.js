/* eslint-disable*/
import * as Yup from "yup";
import { t } from "@/i18n/format";

export const registerValidationSchema = Yup.object().shape({
  firstName: Yup.string().required(() => t("auth:validation.firstNameRequired")),
  lastName: Yup.string().required(() => t("auth:validation.lastNameRequired")),
  email: Yup.string()
    .email(() => t("auth:validation.emailInvalid"))
    .required(() => t("auth:validation.emailRequired"))
    .max(100, () => t("auth:validation.emailMax")),
  phoneNumber: Yup.string()
    .required(() => t("auth:validation.phoneRequired"))
    .matches(
      /^(0[0-9]{9})$/,
      () => t("auth:validation.phoneInvalid")
    ),
  isMale: Yup.boolean()
    .required(() => t("auth:validation.genderRequired"))
    .typeError(() => t("auth:validation.genderSelect")),
  dateOfBirth: Yup.date()
    .required(() => t("auth:validation.dateOfBirthRequired"))
    .max(new Date(), () => t("auth:validation.dateOfBirthMax")),
  userName: Yup.string()
    .required(() => t("auth:validation.usernameRequired"))
    .min(5, () => t("auth:validation.usernameMin"))
    .max(20, () => t("auth:validation.usernameMax")),
  password: Yup.string()
    .required(() => t("auth:validation.passwordRequired"))
    .min(6, () => t("auth:validation.passwordMin"))
    .matches(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*[\W_]).{6,}$/,
      () => t("auth:validation.passwordPattern")
    ),
  confirmPassword: Yup.string()
    .required(() => t("auth:validation.confirmPasswordRequired"))
    .oneOf([Yup.ref("password"), null], () => t("auth:validation.passwordMismatch")),
});

export const loginValidationSchema = Yup.object().shape({
  usernameOrEmail: Yup.string()
    .required(() => t("auth:validation.usernameOrEmailRequired"))
    .test(
      "username-or-email",
      () => t("auth:validation.usernameOrEmailInvalid"),
      (value) => {
        if (!value) return false;
        const usernameRegex = /^[a-zA-Z0-9._-]{5,20}$/;
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return usernameRegex.test(value) || emailRegex.test(value);
      }
    ),
  password: Yup.string()
    .required(() => t("auth:validation.passwordRequired"))
    .min(6, () => t("auth:validation.passwordMin"))
    .matches(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*[\W_]).{6,}$/,
      () => t("auth:validation.passwordPattern")
    ),
});
