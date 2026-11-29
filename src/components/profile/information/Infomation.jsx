/* eslint-disable */
import React, { useEffect, useState } from "react";
import { MdOutlineAccountCircle } from "react-icons/md";
import toast from "react-hot-toast";
import { useTranslation } from "react-i18next";
import "./Information.scss";
import { changeMyPassword, getMe, uploadAvatar } from "@/apis/user";
import { clearSession } from "@/apis/auth";
import { PASSWORD_PATTERN } from "@/utils/validation/authValidation";
import { useNavigate } from "react-router-dom";

const Infomation = () => {
  const { t } = useTranslation("profile");
  const [isEditting, setIsEditing] = useState(false);
  const [showChangePassword, setShowChangePassword] = useState(false);
  const [information, setInformation] = useState({
    username: "",
    firstName: "",
    email: "",
    lastName: "",
  });
  const [passwords, setPasswords] = useState({
    oldPassword: "",
    newPassword: "",
    confirmNewPassword: "",
  });
  const [avatar, setAvatar] = useState(null); 
  const [uploading, setUploading] = useState(false); 
  const [savingPassword, setSavingPassword] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchUserInformation = async () => {
      try {
        const response = await getMe();
        setInformation((prev) => ({
          ...prev,
          username: response.data.username || "",
          firstName: response.data.fullName.split(" ")[0] || "",
          lastName:
            response.data.fullName.split(" ").slice(1).join(" ") || "",
          email: response.data.email || "",
        }));
        if (response.data.avatar) {
          setAvatar(response.data.avatar);
        }
      } catch (error) {
        console.log("Error fetching user information:", error);
        toast.error(t("info.loadError"));
      }
    };
    fetchUserInformation();
  }, []);

  const handleChangeAvatar = async (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 1024 * 1024) {
        toast.error(t("avatar.tooLarge"));
        return;
      }
      if (!file.type.startsWith("image/")) {
        toast.error(t("avatar.invalidType"));
        return;
      }

      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatar(reader.result);
      };
      reader.readAsDataURL(file);

      setUploading(true);
      try {
        const response = await uploadAvatar(file);
        toast.success(t("avatar.uploadSuccess"));
        const updatedUser = await getMe();
        if (updatedUser.data.avatar) {
          setAvatar(updatedUser.data.avatar);
        }
      } catch (error) {
        console.error("Upload error:", error);
        toast.error(t("avatar.uploadError"));
        setAvatar(null);
      } finally {
        setUploading(false);
        e.target.value = "";
      }
    }
  };

  const handleChangeInformation = (e) => {
    const { name, value } = e.target;
    setInformation((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleChangePassword = (e) => {
    const { name, value } = e.target;
    setPasswords((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmitChangePassword = async () => {
    const { oldPassword, newPassword, confirmNewPassword } = passwords;
    if (savingPassword) return;
    if (!oldPassword || !newPassword || !confirmNewPassword) {
      toast.error(t("password.fillAll"));
      return;
    }
    if (newPassword !== confirmNewPassword) {
      toast.error(t("password.mismatch"));
      return;
    }
    if (!PASSWORD_PATTERN.test(newPassword)) {
      toast.error(t("password.pattern"));
      return;
    }
    if (newPassword === oldPassword) {
      toast.error(t("password.sameAsOld"));
      return;
    }
    setSavingPassword(true);
    try {
      await changeMyPassword({ oldPassword, newPassword });
      // Backend đã thu hồi mọi phiên (kể cả phiên này): đăng nhập lại bằng mật khẩu mới
      clearSession();
      toast.success(t("password.successRelogin"), { duration: 4000 });
      navigate("/auth");
    } catch (error) {
      toast.error(error.message || t("password.error"));
    } finally {
      setSavingPassword(false);
    }
  };

  const handleCancelChangePassword = () => {
    setShowChangePassword(false);
    setPasswords({
      oldPassword: "",
      newPassword: "",
      confirmNewPassword: "",
    });
  };

  return (
    <div className="information" data-aos="fade-right">
      <h1 className="information__title">{t("info.title")}</h1>
      <p className="information__description">
        {t("info.description")}
      </p>
      <hr />
      <div className="information__content">
        <div className="information__content__form">
          <div className="information__content__form__item">
            <p>{t("info.username")}</p>
            <input
              type="text"
              value={information.username}
              disabled={!isEditting}
              name="username"
              onChange={(e) => handleChangeInformation(e)}
            />
          </div>
          <div className="information__content__form__item">
            <p>{t("info.firstName")}</p>
            <input
              type="text"
              value={information.firstName}
              name="firstName"
              onChange={(e) => handleChangeInformation(e)}
              disabled={!isEditting}
            />
          </div>
          <div className="information__content__form__item">
            <p>{t("info.lastName")}</p>
            <input
              type="text"
              value={information.lastName}
              name="lastName"
              onChange={(e) => handleChangeInformation(e)}
              disabled={!isEditting}
            />
          </div>
          <div className="information__content__form__item">
            <p>Email</p>
            <input
              type="email"
              value={information.email}
              name="email"
              disabled={!isEditting}
              onChange={(e) => handleChangeInformation(e)}
            />
          </div>
          <div className="information__content__form__btn">
            {showChangePassword ? (
              <div className="information__content__form__password-form">
                <div className="information__content__form__item">
                  <p>{t("password.old")}</p>
                  <input
                    type="password"
                    name="oldPassword"
                    value={passwords.oldPassword}
                    onChange={handleChangePassword}
                    placeholder={t("password.oldPlaceholder")}
                  />
                </div>
                <div className="information__content__form__item">
                  <p>{t("password.new")}</p>
                  <input
                    type="password"
                    name="newPassword"
                    value={passwords.newPassword}
                    onChange={handleChangePassword}
                    placeholder={t("password.newPlaceholder")}
                  />
                </div>
                <div className="information__content__form__item">
                  <p>{t("password.confirm")}</p>
                  <input
                    type="password"
                    name="confirmNewPassword"
                    value={passwords.confirmNewPassword}
                    onChange={handleChangePassword}
                    placeholder={t("password.confirm")}
                  />
                </div>
                <div className="information__content__form__btn__group">
                  <button
                    onClick={handleSubmitChangePassword}
                    disabled={savingPassword}
                    className="information__content__form__btn__group-save"
                  >
                    {savingPassword ? t("password.saving") : t("common:action.save")}
                  </button>
                  <button
                    onClick={handleCancelChangePassword}
                    className="information__content__form__btn__group-cancel"
                  >
                    {t("common:action.cancel")}
                  </button>
                </div>
              </div>
            ) : !isEditting ? (
              <div className="information__content__form__btn__group">
                <button
                  onClick={() => setIsEditing(true)}
                  className="information__content__form__btn-edit"
                >
                  {t("info.edit")}
                </button>
                <button
                  onClick={() => setShowChangePassword(true)}
                  className="information__content__form__btn-change-password"
                >
                  {t("password.change")}
                </button>
              </div>
            ) : (
              <div className="information__content__form__btn__group">
                <button
                  onClick={() => {
                    setIsEditing(false);
                  }}
                  className="information__content__form__btn__group-save"
                >
                  {t("common:action.save")}
                </button>
                <button
                  onClick={() => {
                    setIsEditing(false);
                  }}
                  className="information__content__form__btn__group-cancel"
                >
                  {t("common:action.cancel")}
                </button>
              </div>
            )}
          </div>
        </div>
        <div className="information__content__avatar">
          <div className="information__content__avatar__img">
            {avatar ? (
              <img src={avatar} alt="Avatar" style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: "50%" }} />
            ) : (
              <MdOutlineAccountCircle />
            )}
          </div>
          <label htmlFor="file" className="information__content__avatar__label">
            <input
              type="file"
              id="file"
              accept="image/*"
              style={{ display: "none" }}
              onChange={(e) => handleChangeAvatar(e)}
              disabled={uploading}
            />
            <span>{uploading ? t("avatar.uploading") : t("avatar.choose")}</span>
          </label>
          <p>{t("avatar.hint")}</p>
        </div>
      </div>
    </div>
  );
};

export default Infomation;