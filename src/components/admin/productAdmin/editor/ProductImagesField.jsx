import React, { useRef } from "react";
import { Spin } from "antd";
import { ChevronLeft, ChevronRight, ImagePlus, X } from "lucide-react";
import toast from "react-hot-toast";
import { useTranslation } from "react-i18next";
import { uploadProductMedia } from "@/apis/product";
import { compressImage, getErrorMessage } from "@/utils/post/postHelpers";
import { MAX_IMAGES, uid } from "@/utils/product/variantMatrix";

const ACCEPT = "image/jpeg,image/png,image/webp,image/gif";

/**
 * Ảnh sản phẩm: tải lên ngay khi chọn, ảnh đầu tiên là ảnh bìa, đổi thứ tự bằng mũi tên.
 * value: [{ key, url, uploading?, preview? }]
 * onChange nhận một hàm cập nhật (prev => next) vì upload xong mới biết URL.
 */
const ProductImagesField = ({ value, onChange, error }) => {
  const { t } = useTranslation("adminProduct");
  const inputRef = useRef(null);
  const remaining = MAX_IMAGES - value.length;

  const handleFiles = async (fileList) => {
    const files = Array.from(fileList || []).slice(0, Math.max(remaining, 0));
    if (fileList?.length > files.length) toast.error(t("editor.images.limit", { max: MAX_IMAGES }));
    if (files.length === 0) return;

    const placeholders = files.map((file) => ({ key: uid("i"), url: null, uploading: true, preview: URL.createObjectURL(file) }));
    onChange((prev) => [...prev, ...placeholders]);
    try {
      const compressed = await Promise.all(files.map(compressImage));
      const urls = await uploadProductMedia(compressed);
      onChange((prev) =>
        prev.map((image) => {
          const index = placeholders.findIndex((p) => p.key === image.key);
          return index === -1 ? image : { key: image.key, url: urls[index] };
        }),
      );
    } catch (err) {
      toast.error(getErrorMessage(err, t("editor.images.uploadFailed")));
      onChange((prev) => prev.filter((image) => !placeholders.some((p) => p.key === image.key)));
    } finally {
      placeholders.forEach((p) => URL.revokeObjectURL(p.preview));
    }
  };

  const move = (index, delta) =>
    onChange((prev) => {
      const next = [...prev];
      const target = index + delta;
      if (target < 0 || target >= next.length) return prev;
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });

  const remove = (key) => onChange((prev) => prev.filter((image) => image.key !== key));

  return (
    <div>
      <div className="flex flex-wrap gap-3">
        {value.map((image, index) => (
          <div
            key={image.key}
            className="group relative w-24 h-24 rounded-lg border border-gray-200 overflow-hidden bg-gray-50"
          >
            <img src={image.url || image.preview} alt="" className="w-full h-full object-cover" />
            {image.uploading && (
              <div className="absolute inset-0 bg-white/70 flex items-center justify-center">
                <Spin size="small" />
              </div>
            )}
            {index === 0 && !image.uploading && (
              <span className="absolute bottom-0 inset-x-0 bg-orange-500/90 text-white text-[11px] text-center py-0.5">
                {t("editor.images.cover")}
              </span>
            )}
            {!image.uploading && (
              <div className="absolute inset-x-0 top-0 flex justify-between p-1 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity">
                <div className="flex gap-1">
                  <button
                    type="button"
                    disabled={index === 0}
                    onClick={() => move(index, -1)}
                    className="w-6 h-6 rounded bg-black/55 text-white flex items-center justify-center disabled:opacity-30 cursor-pointer"
                    aria-label={t("editor.images.moveLeft")}
                  >
                    <ChevronLeft size={14} />
                  </button>
                  <button
                    type="button"
                    disabled={index === value.length - 1}
                    onClick={() => move(index, 1)}
                    className="w-6 h-6 rounded bg-black/55 text-white flex items-center justify-center disabled:opacity-30 cursor-pointer"
                    aria-label={t("editor.images.moveRight")}
                  >
                    <ChevronRight size={14} />
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => remove(image.key)}
                  className="w-6 h-6 rounded bg-black/55 text-white flex items-center justify-center cursor-pointer hover:bg-red-600"
                  aria-label={t("editor.images.remove")}
                >
                  <X size={14} />
                </button>
              </div>
            )}
          </div>
        ))}

        {remaining > 0 && (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            onDragOver={(event) => event.preventDefault()}
            onDrop={(event) => {
              event.preventDefault();
              handleFiles(event.dataTransfer.files);
            }}
            className={`w-24 h-24 rounded-lg border-2 border-dashed flex flex-col items-center justify-center gap-1 text-xs cursor-pointer transition-colors ${
              error ? "border-red-400 text-red-500" : "border-gray-300 text-gray-500 hover:border-orange-400 hover:text-orange-500"
            }`}
          >
            <ImagePlus size={22} />
            <span>{t("editor.images.add", { count: value.length, max: MAX_IMAGES })}</span>
          </button>
        )}
      </div>
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPT}
        multiple
        hidden
        onChange={(event) => {
          handleFiles(event.target.files);
          event.target.value = "";
        }}
      />
      <p className="text-xs text-gray-400 mt-2">{t("editor.images.hint")}</p>
    </div>
  );
};

export default ProductImagesField;
