import React, { useCallback, useEffect, useRef, useState } from "react";
import { Button, Empty, Input, Modal, Popconfirm, Progress, Spin } from "antd";
import { Trash2, Upload } from "lucide-react";
import toast from "react-hot-toast";
import { useTranslation } from "react-i18next";
import { deletePostMedia, getPostMedia, uploadPostMedia } from "@/apis/post";
import { compressImage, formatFileSize, getErrorMessage } from "@/utils/post/postHelpers";

const PAGE_SIZE = 24;

/**
 * Thư viện ảnh đã upload (MinIO): tìm, tải thêm ảnh mới, chọn để chèn vào bài / làm ảnh đại diện,
 * xoá ảnh không còn bài viết nào dùng.
 */
const MediaLibraryModal = ({ open, onClose, onSelect, title }) => {
  const { t } = useTranslation("post");
  const [items, setItems] = useState([]);
  const [page, setPage] = useState(0);
  const [hasNext, setHasNext] = useState(false);
  const [keyword, setKeyword] = useState("");
  const [loading, setLoading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(null);
  const fileInputRef = useRef(null);

  const load = useCallback(async (nextPage, search, append) => {
    setLoading(true);
    try {
      const res = await getPostMedia({ type: "IMAGE", keyword: search, page: nextPage, size: PAGE_SIZE });
      setItems((prev) => (append ? [...prev, ...res.data] : res.data));
      setPage(nextPage);
      setHasNext(Boolean(res.meta?.hasNext));
    } catch (error) {
      toast.error(getErrorMessage(error, t("media.loadError")));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (open) load(0, keyword, false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const handleUpload = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    try {
      setUploadProgress(0);
      const compressed = await compressImage(file);
      const res = await uploadPostMedia(compressed, { type: "IMAGE", onProgress: setUploadProgress });
      setItems((prev) => [res.data, ...prev]);
      toast.success(t("media.uploadSuccess"));
    } catch (error) {
      toast.error(getErrorMessage(error, t("media.uploadError")));
    } finally {
      setUploadProgress(null);
    }
  };

  const handleDelete = async (media) => {
    try {
      await deletePostMedia(media.id);
      setItems((prev) => prev.filter((item) => item.id !== media.id));
      toast.success(t("media.deleteSuccess"));
    } catch (error) {
      toast.error(getErrorMessage(error, t("media.deleteError")));
    }
  };

  return (
    <Modal open={open} onCancel={onClose} title={title ?? t("media.title")} width={960} footer={null} destroyOnHidden>
      <div className="flex flex-wrap items-center gap-3 mb-4">
        <Input.Search
          placeholder={t("media.searchPlaceholder")}
          allowClear
          style={{ maxWidth: 320 }}
          value={keyword}
          onChange={(event) => setKeyword(event.target.value)}
          onSearch={(value) => load(0, value, false)}
        />
        <Button
          type="primary"
          icon={<Upload size={16} />}
          onClick={() => fileInputRef.current?.click()}
          disabled={uploadProgress !== null}
          style={{ background: "#ff7f00" }}
        >
          {t("media.upload")}
        </Button>
        <input ref={fileInputRef} type="file" accept="image/*" hidden onChange={handleUpload} />
        {uploadProgress !== null && <Progress percent={uploadProgress} size="small" style={{ width: 200 }} />}
      </div>

      <Spin spinning={loading && items.length === 0}>
        {items.length === 0 && !loading ? (
          <Empty description={t("media.empty")} />
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 max-h-[60vh] overflow-y-auto pr-1">
            {items.map((media) => (
              <div
                key={media.id}
                className="group relative border rounded-lg overflow-hidden cursor-pointer hover:ring-2 hover:ring-orange-400"
                onClick={() => onSelect(media)}
              >
                <img
                  src={media.smallUrl || media.url}
                  alt={media.originalName}
                  loading="lazy"
                  className="w-full h-32 object-cover bg-gray-100"
                />
                <div className="p-2 text-xs">
                  <p className="truncate font-medium text-gray-700" title={media.originalName}>
                    {media.originalName}
                  </p>
                  <p className="text-gray-400">
                    {media.width && media.height ? `${media.width}×${media.height} · ` : ""}
                    {formatFileSize(media.size)}
                  </p>
                </div>
                <div className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition">
                  <Popconfirm
                    title={t("media.deleteConfirm")}
                    description={t("media.deleteDescription")}
                    okText={t("common:action.delete")}
                    cancelText={t("common:action.cancel")}
                    onConfirm={(event) => {
                      event?.stopPropagation();
                      handleDelete(media);
                    }}
                    onCancel={(event) => event?.stopPropagation()}
                  >
                    <button
                      type="button"
                      className="bg-white/90 rounded p-1 text-red-600 shadow"
                      onClick={(event) => event.stopPropagation()}
                    >
                      <Trash2 size={14} />
                    </button>
                  </Popconfirm>
                </div>
              </div>
            ))}
          </div>
        )}
      </Spin>

      {hasNext && (
        <div className="text-center mt-4">
          <Button loading={loading} onClick={() => load(page + 1, keyword, true)}>
            {t("media.loadMore")}
          </Button>
        </div>
      )}
    </Modal>
  );
};

export default MediaLibraryModal;
