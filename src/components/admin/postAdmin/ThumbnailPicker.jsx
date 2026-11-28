import React, { useRef, useState } from "react";
import { Button, Progress } from "antd";
import { ImagePlus, Images, X } from "lucide-react";
import toast from "react-hot-toast";
import { useTranslation } from "react-i18next";
import MediaLibraryModal from "@/components/postEditor/MediaLibraryModal";
import { uploadPostMedia } from "@/apis/post";
import { compressImage, getErrorMessage } from "@/utils/post/postHelpers";

/**
 * Ảnh đại diện bài viết. value: { id, url } hoặc null.
 * Nếu để trống, backend lấy ảnh đầu tiên trong nội dung làm ảnh đại diện.
 */
const ThumbnailPicker = ({ value, onChange, fallbackUrl }) => {
  const { t } = useTranslation("post");
  const [libraryOpen, setLibraryOpen] = useState(false);
  const [progress, setProgress] = useState(null);
  const inputRef = useRef(null);

  const handleUpload = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    try {
      setProgress(0);
      const res = await uploadPostMedia(await compressImage(file), { type: "IMAGE", onProgress: setProgress });
      onChange({ id: res.data.id, url: res.data.url });
    } catch (error) {
      toast.error(getErrorMessage(error, t("thumbnail.uploadError")));
    } finally {
      setProgress(null);
    }
  };

  const preview = value?.url || fallbackUrl;

  return (
    <div>
      {preview ? (
        <div className="relative group">
          <img src={preview} alt={t("thumbnail.alt")} className="w-full aspect-video object-cover rounded-lg bg-gray-100" />
          {value?.url ? (
            <button
              type="button"
              title={t("thumbnail.remove")}
              className="absolute top-2 right-2 bg-white/90 rounded-full p-1 shadow text-gray-700 hover:text-red-600"
              onClick={() => onChange(null)}
            >
              <X size={14} />
            </button>
          ) : (
            <span className="absolute bottom-2 left-2 text-xs bg-black/60 text-white rounded px-2 py-0.5">
              {t("thumbnail.auto")}
            </span>
          )}
        </div>
      ) : (
        <div className="w-full aspect-video rounded-lg border-2 border-dashed border-gray-200 flex items-center justify-center text-sm text-gray-400 text-center px-4">
          {t("thumbnail.empty")}
        </div>
      )}
      {progress !== null && <Progress percent={progress} size="small" />}
      <div className="flex gap-2 mt-2">
        <Button size="small" icon={<ImagePlus size={14} />} onClick={() => inputRef.current?.click()} disabled={progress !== null}>
          {t("common:action.upload")}
        </Button>
        <Button size="small" icon={<Images size={14} />} onClick={() => setLibraryOpen(true)}>
          {t("thumbnail.library")}
        </Button>
      </div>
      <input ref={inputRef} type="file" accept="image/*" hidden onChange={handleUpload} />
      <MediaLibraryModal
        open={libraryOpen}
        title={t("thumbnail.libraryTitle")}
        onClose={() => setLibraryOpen(false)}
        onSelect={(media) => {
          onChange({ id: media.id, url: media.url });
          setLibraryOpen(false);
        }}
      />
    </div>
  );
};

export default ThumbnailPicker;
