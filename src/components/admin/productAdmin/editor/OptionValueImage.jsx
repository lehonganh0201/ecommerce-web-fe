import React, { useRef, useState } from "react";
import { Spin } from "antd";
import { ImagePlus, X } from "lucide-react";
import toast from "react-hot-toast";
import { useTranslation } from "react-i18next";
import { uploadProductMedia } from "@/apis/product";
import { compressImage, getErrorMessage } from "@/utils/post/postHelpers";

/** Ô ảnh nhỏ cho một giá trị phân loại (chỉ dùng ở nhóm 1, giống Shopee). */
const OptionValueImage = ({ value, onChange, disabled }) => {
  const { t } = useTranslation("adminProduct");
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(false);

  const handleFile = async (file) => {
    if (!file) return;
    setUploading(true);
    try {
      const [url] = await uploadProductMedia([await compressImage(file)]);
      onChange(url);
    } catch (err) {
      toast.error(getErrorMessage(err, t("editor.images.uploadFailed")));
    } finally {
      setUploading(false);
    }
  };

  if (value) {
    return (
      <div className="group relative w-9 h-9 flex-shrink-0 rounded border border-gray-200 overflow-hidden">
        <img src={value} alt="" className="w-full h-full object-cover" />
        <button
          type="button"
          onClick={() => onChange(null)}
          className="absolute inset-0 bg-black/50 text-white opacity-0 group-hover:opacity-100 focus:opacity-100 flex items-center justify-center cursor-pointer"
          aria-label={t("editor.images.remove")}
        >
          <X size={14} />
        </button>
      </div>
    );
  }

  return (
    <>
      <button
        type="button"
        disabled={disabled || uploading}
        onClick={() => inputRef.current?.click()}
        title={t("editor.groups.valueImage")}
        aria-label={t("editor.groups.valueImage")}
        className="w-9 h-9 flex-shrink-0 rounded border border-dashed border-gray-300 text-gray-400 flex items-center justify-center hover:border-orange-400 hover:text-orange-500 cursor-pointer disabled:cursor-not-allowed disabled:opacity-40"
      >
        {uploading ? <Spin size="small" /> : <ImagePlus size={16} />}
      </button>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        hidden
        onChange={(event) => {
          handleFile(event.target.files?.[0]);
          event.target.value = "";
        }}
      />
    </>
  );
};

export default OptionValueImage;
