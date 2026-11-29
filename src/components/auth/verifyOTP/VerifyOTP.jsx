import React, { useState, useRef, useEffect } from "react";
import { FaUserLock } from "react-icons/fa";
import { useLocation, useNavigate } from "react-router-dom";
import { Trans, useTranslation } from "react-i18next";
import toast from "react-hot-toast";
import { resendOtp, verifyOTP } from "@/apis/auth";
import { formatTime } from "@/utils/function/validateTime";

/** Mã OTP có hiệu lực 5 phút (otp.expiration.minutes ở backend). */
const OTP_TTL_SECONDS = 300;
/** Backend chỉ cho gửi lại 1 lần mỗi phút cho cùng một email. */
const RESEND_COOLDOWN_SECONDS = 60;
const OTP_LENGTH = 6;

const VerifyOTP = () => {
  const { t } = useTranslation("auth");
  const location = useLocation();
  const navigate = useNavigate();
  const emailFromState = location.state?.email || "";

  const [email, setEmail] = useState(emailFromState);
  const [otp, setOtp] = useState(new Array(OTP_LENGTH).fill(""));
  const [expiresIn, setExpiresIn] = useState(OTP_TTL_SECONDS);
  const [resendIn, setResendIn] = useState(RESEND_COOLDOWN_SECONDS);
  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);
  const inputRefs = useRef([]);

  // Một đồng hồ chung cho cả hạn dùng của mã và thời gian chờ gửi lại
  useEffect(() => {
    const timer = setInterval(() => {
      setExpiresIn((prev) => Math.max(prev - 1, 0));
      setResendIn((prev) => Math.max(prev - 1, 0));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const focusInput = (index) => inputRefs.current[index]?.focus();

  const handleChange = (value, index) => {
    if (!/^[0-9]?$/.test(value)) return;
    const next = [...otp];
    next[index] = value;
    setOtp(next);
    if (value && index < OTP_LENGTH - 1) focusInput(index + 1);
  };

  const handleKeyDown = (e, index) => {
    if (e.key === "Backspace") {
      if (otp[index]) {
        const next = [...otp];
        next[index] = "";
        setOtp(next);
      } else if (index > 0) {
        focusInput(index - 1);
      }
    } else if (e.key === "Enter") {
      handleSubmit();
    }
  };

  // Dán cả mã 6 số từ email vào bất kỳ ô nào
  const handlePaste = (e) => {
    const digits = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, OTP_LENGTH);
    if (!digits) return;
    e.preventDefault();
    const next = new Array(OTP_LENGTH).fill("").map((_, i) => digits[i] || "");
    setOtp(next);
    focusInput(Math.min(digits.length, OTP_LENGTH - 1));
  };

  const requireEmail = () => {
    if (!email.trim()) {
      toast.error(t("otp.emailRequired"));
      return false;
    }
    return true;
  };

  const handleSubmit = async () => {
    if (submitting || !requireEmail()) return;
    const code = otp.join("");
    if (code.length !== OTP_LENGTH) {
      toast.error(t("otp.incomplete"));
      return;
    }
    if (expiresIn <= 0) {
      toast.error(t("otp.expired"));
      return;
    }
    setSubmitting(true);
    try {
      await verifyOTP({ email: email.trim(), otp: code });
      toast.success(t("otp.success"));
      navigate("/auth");
    } catch (error) {
      // Backend trả câu cụ thể: sai mã, hết hạn, nhập sai quá nhiều lần...
      toast.error(error.message || t("otp.invalid"));
      setOtp(new Array(OTP_LENGTH).fill(""));
      focusInput(0);
    } finally {
      setSubmitting(false);
    }
  };

  const handleResend = async () => {
    if (resending || resendIn > 0 || !requireEmail()) return;
    setResending(true);
    try {
      await resendOtp(email.trim());
      toast.success(t("otp.resendSuccess"));
      setExpiresIn(OTP_TTL_SECONDS);
      setResendIn(RESEND_COOLDOWN_SECONDS);
      setOtp(new Array(OTP_LENGTH).fill(""));
      focusInput(0);
    } catch (error) {
      toast.error(error.message);
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="flex mt-[50px] flex-col items-center justify-center min-h-screen bg-gray-50">
      <div className="bg-white p-8 rounded-2xl shadow-lg w-[400px] max-w-[92vw] text-center">
        <div className="flex justify-center mb-4">
          <FaUserLock className="text-[#ff6347] drop-shadow-md" size={80} />
        </div>

        <h2 className="text-xl font-bold text-[#ff6347] mb-2">{t("otp.title")}</h2>

        {emailFromState ? (
          <p className="text-sm text-gray-600 mb-6">
            <Trans
              t={t}
              i18nKey="otp.description"
              values={{ email, time: formatTime(expiresIn) }}
              components={{
                email: <span className="font-medium" />,
                time: <span className="font-semibold text-red-500" />,
              }}
            />
          </p>
        ) : (
          // Vào thẳng trang (ví dụ từ đăng nhập khi tài khoản chưa kích hoạt): cho nhập email
          <label className="block text-left mb-5">
            <span className="text-sm text-gray-700">{t("otp.emailLabel")}</span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={t("otp.emailPlaceholder")}
              className="mt-1 w-full border border-gray-400 rounded-lg px-3 py-2 focus:outline-none focus:border-[#ff6347]"
            />
          </label>
        )}

        <div className="flex justify-center gap-3 mb-6" onPaste={handlePaste}>
          {otp.map((value, index) => (
            <input
              key={index}
              ref={(el) => (inputRefs.current[index] = el)}
              type="text"
              inputMode="numeric"
              autoComplete={index === 0 ? "one-time-code" : "off"}
              aria-label={`OTP ${index + 1}`}
              maxLength="1"
              value={value}
              onChange={(e) => handleChange(e.target.value, index)}
              onKeyDown={(e) => handleKeyDown(e, index)}
              className="w-12 h-12 text-center text-lg border border-gray-400 rounded-xl shadow-sm
                                       focus:outline-none focus:border-[#ff6347] focus:shadow-md"
            />
          ))}
        </div>

        <button
          onClick={handleSubmit}
          disabled={submitting}
          className="w-full bg-[#ff6347] text-white py-2 rounded-lg font-semibold shadow-md
                               hover:bg-[#8c5c3f] hover:shadow-lg transition cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {submitting ? t("otp.verifying") : t("otp.continue")}
        </button>

        <p className="text-sm text-gray-600 mt-4">
          {t("otp.notReceived")}{" "}
          {resendIn > 0 ? (
            <span className="text-gray-400">{t("otp.resendIn", { time: formatTime(resendIn) })}</span>
          ) : (
            <button
              type="button"
              onClick={handleResend}
              disabled={resending}
              className="text-[#ff6347] cursor-pointer hover:underline disabled:opacity-60"
            >
              {resending ? t("otp.sending") : t("otp.resend")}
            </button>
          )}
        </p>
      </div>
    </div>
  );
};

export default VerifyOTP;
