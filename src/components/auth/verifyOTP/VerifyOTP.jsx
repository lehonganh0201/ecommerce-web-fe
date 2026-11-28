
import axios from "axios";
import React, { useState, useRef, useEffect } from "react";
import { FaUserLock } from "react-icons/fa";
import { useLocation, useNavigate } from "react-router-dom";
import { Trans, useTranslation } from "react-i18next";
import { toast } from "react-toastify";
import { verifyOTP } from "@/apis/auth";
import { formatTime } from "@/utils/function/validateTime";

const VerifyOTP = () => {
  const { t } = useTranslation("auth");
  const location = useLocation();
  const { email } = location.state || {};
  const [otp, setOtp] = useState(new Array(6).fill(""));
  const inputRefs = useRef([]);
  const [timeLeft, setTimeLeft] = useState(300);

  const navigate = useNavigate();
  // Timer countdown
  useEffect(() => {
    if (timeLeft <= 0) return;
    const timer = setInterval(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [timeLeft]);

  const handleChange = (value, index) => {
    if (/^[0-9]?$/.test(value)) {
      const newOtp = [...otp];
      newOtp[index] = value;
      setOtp(newOtp);

      if (value && index < 5) {
        inputRefs.current[index + 1].focus();
      }
    }
  };

  const handleKeyDown = (e, index) => {
    if (e.key === "Backspace") {
      if (otp[index]) {
        const newOtp = [...otp];
        newOtp[index] = "";
        setOtp(newOtp);
      } else if (index > 0) {
        inputRefs.current[index - 1].focus();
      }
    }
  };

  const handleSubmit = async () => {
    const data = {
      email,
      otp: otp.join(""),
    };

    try {
      const response = await verifyOTP(data);
      if (response && response.status === 200) {
        toast.success(t("otp.success"));
        navigate("/auth");
      } else {
        toast.error(t("otp.verifyError"));
      }
    } catch (error) {
      if (axios.isAxiosError(error) && error.response) {
        switch (error.response.status) {
          case 500:
            toast.error(t("error.system"));
            break;
          case 400:
            toast.error(t("otp.invalid"));
            break;
          case 404:
            toast.error(t("otp.invalid"));
            break;
          default:
            toast.error(t("error.checkConnection"));
        }
      }
      console.log(error);
    }
  };

  const handleResend = async () => {
    setTimeLeft(300);
    setOtp(new Array(6).fill(""));
    inputRefs.current[0].focus();
  };

  return (
    // <Layout>
    <div className="flex mt-[50px] flex-col items-center justify-center min-h-screen bg-gray-50">
      <div className="bg-white p-8 rounded-2xl shadow-lg w-[400px] text-center">
        {/* Icon */}
        <div className="flex justify-center mb-4">
          <FaUserLock className="text-[#ff6347] drop-shadow-md" size={80} />
        </div>

        {/* Title */}
        <h2 className="text-xl font-bold text-[#ff6347] mb-2">
          {t("otp.title")}
        </h2>
        <p className="text-sm text-gray-600 mb-6">
          <Trans
            t={t}
            i18nKey="otp.description"
            values={{ email, time: formatTime(timeLeft) }}
            components={{
              email: <span className="font-medium" />,
              time: <span className="font-semibold text-red-500" />,
            }}
          />
        </p>

        {/* OTP Input */}
        <div className="flex justify-center gap-3 mb-6">
          {otp.map((value, index) => (
            <input
              key={index}
              ref={(el) => (inputRefs.current[index] = el)}
              type="text"
              maxLength="1"
              value={value}
              onChange={(e) => handleChange(e.target.value, index)}
              onKeyDown={(e) => handleKeyDown(e, index)}
              className="w-12 h-12 text-center text-lg border border-gray-400 rounded-xl shadow-sm 
                                       focus:outline-none focus:border-[#ff6347] focus:shadow-md"
            />
          ))}
        </div>

        {/* Submit Button */}
        <button
          onClick={handleSubmit}
          className="w-full bg-[#ff6347] text-white py-2 rounded-lg font-semibold shadow-md 
                               hover:bg-[#8c5c3f] hover:shadow-lg transition cursor-pointer"
        >
          {t("otp.continue")}
        </button>

        {/* Resend OTP */}
        <p className="text-sm text-gray-600 mt-4">
          {timeLeft > 0 ? (
            <>
              {t("otp.notReceived")}{" "}
              <span className="text-gray-400">
                {t("otp.resendIn", { time: formatTime(timeLeft) })}
              </span>
            </>
          ) : (
            <>
              {t("otp.notReceived")}{" "}
              <span
                onClick={handleResend}
                className="text-[#ff6347] cursor-pointer hover:underline"
              >
                {t("otp.resend")}
              </span>
            </>
          )}
        </p>
      </div>
    </div>
    // </Layout>
  );
};

export default VerifyOTP;
