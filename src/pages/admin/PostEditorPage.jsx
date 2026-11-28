// src/pages/admin/PostEditorPage.jsx
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Button, DatePicker, Dropdown, Input, Modal, Select, Space, Spin, Switch, Tag } from "antd";
import { ArrowLeft, ChevronDown, Eye, Settings2 } from "lucide-react";
import dayjs from "dayjs";
import debounce from "lodash/debounce";
import toast from "react-hot-toast";
import { useTranslation } from "react-i18next";
import LayoutAdmin from "./LayoutAdmin";
import PostEditor from "@/components/postEditor/PostEditor";
import PostContentView from "@/components/postEditor/PostContentView";
import ThumbnailPicker from "@/components/admin/postAdmin/ThumbnailPicker";
import ProductPicker from "@/components/admin/postAdmin/ProductPicker";
import SeoPanel from "@/components/admin/postAdmin/SeoPanel";
import PostTaxonomyModal from "@/components/admin/postAdmin/PostTaxonomyModal";
import {
  checkPostSlug,
  createPost,
  getAdminPostCategories,
  getPostForEdit,
  moveToTrash,
  searchTags,
  updatePost,
} from "@/apis/post";
import {
  POST_STATUS,
  formatDate,
  getErrorMessage,
  getErrorStatus,
  toApiDateTime,
  toSlug,
} from "@/utils/post/postHelpers";

const AUTOSAVE_DELAY_MS = 8000;
const BACKUP_PREFIX = "post-editor-backup:";

const EMPTY_FORM = {
  title: "",
  slug: "",
  slugTouched: false,
  summary: "",
  categoryId: undefined,
  tags: [],
  products: [],
  metaTitle: "",
  metaDescription: "",
  isFeatured: false,
  thumbnail: null,
  publishedAt: null,
};

const formFromPost = (post) => ({
  title: post.title || "",
  slug: post.slug || "",
  slugTouched: true,
  summary: post.summary || "",
  categoryId: post.category?.id,
  tags: (post.tags || []).map((tag) => tag.name),
  products: (post.products || []).map((product) => ({
    id: product.id,
    name: product.name,
    basePrice: product.basePrice,
    image: product.image,
  })),
  metaTitle: post.metaTitle || "",
  metaDescription: post.metaDescription || "",
  isFeatured: Boolean(post.isFeatured),
  thumbnail: post.thumbnailMediaId ? { id: post.thumbnailMediaId, url: post.thumbnailUrl } : null,
  publishedAt: post.publishedAt ? dayjs(post.publishedAt) : null,
});

const parseContentJson = (json) => {
  try {
    return json ? JSON.parse(json) : null;
  } catch {
    return null;
  }
};

const Card = ({ title, children, extra }) => (
  <section className="bg-white rounded-xl border border-gray-200 p-4">
    <div className="flex items-center justify-between mb-3">
      <h3 className="text-sm font-semibold text-gray-800">{title}</h3>
      {extra}
    </div>
    {children}
  </section>
);

const PostEditorPage = () => {
  const { t } = useTranslation("post");
  const { id } = useParams();
  const navigate = useNavigate();

  const [form, setForm] = useState(EMPTY_FORM);
  const [server, setServer] = useState({ id: null, status: null, version: null, lastModifiedAt: null, thumbnailUrl: null });
  const [initialContent, setInitialContent] = useState(null);
  const [editorKey, setEditorKey] = useState(0);
  const [loading, setLoading] = useState(Boolean(id));
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [changeCount, setChangeCount] = useState(0);
  const [lastSavedAt, setLastSavedAt] = useState(null);
  const [categories, setCategories] = useState([]);
  const [tagOptions, setTagOptions] = useState([]);
  const [slugStatus, setSlugStatus] = useState(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [taxonomyOpen, setTaxonomyOpen] = useState(false);
  const [showSettings, setShowSettings] = useState(true);

  const contentRef = useRef({ json: null, html: "", text: "", words: 0 });
  const loadedIdRef = useRef(null);
  const savingRef = useRef(false);
  const changeCountRef = useRef(0);

  const backupKey = `${BACKUP_PREFIX}${server.id || id || "new"}`;
  const siteUrl = window.location.origin;

  // ---------- Tải dữ liệu ----------

  const loadCategories = useCallback(async () => {
    try {
      const res = await getAdminPostCategories();
      setCategories(res.data);
    } catch (error) {
      console.error(error);
    }
  }, []);

  const applyServerPost = (post) => {
    setServer({
      id: post.id,
      status: post.status,
      version: post.version,
      lastModifiedAt: post.lastModifiedAt,
      thumbnailUrl: post.thumbnailUrl,
    });
  };

  const offerBackupRestore = (key, serverModifiedAt) => {
    const raw = localStorage.getItem(key);
    if (!raw) return;
    try {
      const backup = JSON.parse(raw);
      if (serverModifiedAt && dayjs(backup.savedAt).isBefore(dayjs(serverModifiedAt))) {
        localStorage.removeItem(key);
        return;
      }
      Modal.confirm({
        title: t("editorPage.backup.title"),
        content: t("editorPage.backup.content", { time: formatDate(backup.savedAt, true) }),
        okText: t("editorPage.backup.ok"),
        cancelText: t("editorPage.backup.cancel"),
        onOk: () => {
          setForm({ ...backup.form, publishedAt: backup.form.publishedAt ? dayjs(backup.form.publishedAt) : null });
          contentRef.current = backup.content;
          setInitialContent(backup.content.json || backup.content.html);
          setEditorKey((key) => key + 1);
          setDirty(true);
        },
        onCancel: () => localStorage.removeItem(key),
      });
    } catch {
      localStorage.removeItem(key);
    }
  };

  const loadPost = useCallback(async (postId) => {
    setLoading(true);
    try {
      const res = await getPostForEdit(postId);
      const post = res.data;
      applyServerPost(post);
      setForm(formFromPost(post));
      contentRef.current = { json: parseContentJson(post.contentJson), html: post.contentHtml || "", text: "", words: 0 };
      setInitialContent(contentRef.current.json || post.contentHtml || "");
      setEditorKey((key) => key + 1);
      setDirty(false);
      setLastSavedAt(post.lastModifiedAt);
      loadedIdRef.current = post.id;
      offerBackupRestore(`${BACKUP_PREFIX}${post.id}`, post.lastModifiedAt);
    } catch (error) {
      toast.error(getErrorMessage(error, t("editorPage.loadError")));
      navigate("/admin/posts");
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  useEffect(() => {
    if (!id) {
      offerBackupRestore(`${BACKUP_PREFIX}new`, null);
      return;
    }
    // Vừa tạo bài mới và chuyển URL sang /edit: không cần tải lại
    if (loadedIdRef.current === Number(id)) return;
    loadPost(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  // ---------- Theo dõi thay đổi ----------

  const markChanged = () => {
    changeCountRef.current += 1;
    setDirty(true);
    setChangeCount(changeCountRef.current);
  };

  const updateForm = (patch) => {
    setForm((prev) => {
      const next = { ...prev, ...patch };
      if ("title" in patch && !prev.slugTouched) {
        next.slug = toSlug(patch.title);
      }
      if ("slug" in patch) {
        next.slug = patch.slug;
      }
      return next;
    });
    markChanged();
  };

  const handleContentChange = (content) => {
    contentRef.current = content;
    markChanged();
  };

  // Sao lưu cục bộ (phòng mất điện, đóng tab nhầm)
  const backupLocally = useMemo(
    () =>
      debounce((key, currentForm) => {
        try {
          localStorage.setItem(
            key,
            JSON.stringify({
              form: { ...currentForm, publishedAt: currentForm.publishedAt?.toISOString?.() || null },
              content: { json: contentRef.current.json, html: contentRef.current.html },
              savedAt: new Date().toISOString(),
            })
          );
        } catch {
          // localStorage đầy: bỏ qua
        }
      }, 1000),
    []
  );

  useEffect(() => {
    if (dirty) backupLocally(backupKey, form);
  }, [changeCount, dirty, backupKey, form, backupLocally]);

  // Cảnh báo khi đóng tab còn thay đổi chưa lưu
  useEffect(() => {
    const handler = (event) => {
      if (!dirty) return;
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [dirty]);

  // Kiểm tra slug còn trống
  const checkSlug = useMemo(
    () =>
      debounce(async (slug, excludeId) => {
        if (!slug) {
          setSlugStatus(null);
          return;
        }
        try {
          const res = await checkPostSlug(slug, excludeId);
          setSlugStatus({ checking: false, available: res.data.available, suggestion: res.data.suggestion });
        } catch {
          setSlugStatus(null);
        }
      }, 500),
    []
  );

  useEffect(() => {
    if (!form.slug) return;
    setSlugStatus({ checking: true });
    checkSlug(form.slug, server.id);
  }, [form.slug, server.id, checkSlug]);

  // Gợi ý thẻ
  const searchTagOptions = useMemo(
    () =>
      debounce(async (keyword) => {
        try {
          const res = await searchTags(keyword, 20);
          setTagOptions(res.data.map((tag) => ({ value: tag.name, label: `#${tag.name} (${tag.postCount})` })));
        } catch {
          setTagOptions([]);
        }
      }, 300),
    []
  );

  // ---------- Lưu ----------

  const hasContent = () => {
    const { words, html } = contentRef.current;
    return words > 0 || /<(img|iframe)/i.test(html || "") || (html || "").replace(/<[^>]+>/g, "").trim().length > 0;
  };

  const save = async ({ status, publishedAt, silent = false, overwrite = false } = {}) => {
    if (savingRef.current) return null;
    if (!form.title.trim()) {
      if (!silent) toast.error(t("editorPage.validation.titleRequired"));
      return null;
    }
    const targetStatus = status || server.status || "DRAFT";
    if ((targetStatus === "PUBLISHED" || targetStatus === "SCHEDULED") && !hasContent()) {
      toast.error(t("editorPage.validation.contentRequired"));
      return null;
    }
    if (uploading && !silent) {
      toast.error(t("editorPage.validation.uploading"));
      return null;
    }

    savingRef.current = true;
    setSaving(true);
    const changeCountAtStart = changeCountRef.current;
    try {
      let version = server.version;
      if (overwrite && server.id) {
        version = (await getPostForEdit(server.id)).data.version;
      }
      const payload = {
        title: form.title.trim(),
        slug: form.slug || undefined,
        summary: form.summary || undefined,
        contentJson: contentRef.current.json ? JSON.stringify(contentRef.current.json) : undefined,
        contentHtml: contentRef.current.html,
        thumbnailMediaId: form.thumbnail?.id,
        categoryId: form.categoryId,
        tags: form.tags,
        productIds: form.products.map((product) => product.id),
        metaTitle: form.metaTitle || undefined,
        metaDescription: form.metaDescription || undefined,
        isFeatured: form.isFeatured,
        status: targetStatus,
        publishedAt: toApiDateTime(publishedAt !== undefined ? publishedAt : form.publishedAt),
        version,
      };
      const res = server.id ? await updatePost(server.id, payload) : await createPost(payload);
      const saved = res.data;

      applyServerPost(saved);
      setForm((prev) => ({
        ...prev,
        slug: saved.slug,
        slugTouched: true,
        publishedAt: saved.publishedAt ? dayjs(saved.publishedAt) : null,
      }));
      setLastSavedAt(saved.lastModifiedAt);
      localStorage.removeItem(backupKey);
      localStorage.removeItem(`${BACKUP_PREFIX}new`);
      // Chỉ xoá cờ "chưa lưu" nếu không có thay đổi mới trong lúc đang lưu
      if (changeCountRef.current === changeCountAtStart) setDirty(false);

      if (!server.id) {
        loadedIdRef.current = saved.id;
        navigate(`/admin/posts/${saved.id}/edit`, { replace: true });
      }
      if (!silent) {
        const messages = {
          PUBLISHED: t("editorPage.toast.published"),
          SCHEDULED: t("editorPage.toast.scheduled", { time: formatDate(saved.publishedAt, true) }),
          DRAFT: t("editorPage.toast.draftSaved"),
          ARCHIVED: t("editorPage.toast.archived"),
        };
        toast.success(status ? messages[saved.status] : t("editorPage.toast.saved"));
      }
      return saved;
    } catch (error) {
      if (getErrorStatus(error) === 409) {
        Modal.confirm({
          title: t("editorPage.conflict.title"),
          content: t("editorPage.conflict.content"),
          okText: t("editorPage.conflict.ok"),
          cancelText: t("editorPage.conflict.cancel"),
          onOk: () => {
            savingRef.current = false;
            return save({ status, publishedAt, silent, overwrite: true });
          },
          onCancel: () => loadPost(server.id),
        });
      } else if (!silent) {
        toast.error(getErrorMessage(error, t("editorPage.saveError")));
      }
      return null;
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  };

  // Tự động lưu: chỉ với bài nháp đã có trên máy chủ (bài đã đăng không tự lưu để tránh lộ nội dung đang sửa dở)
  useEffect(() => {
    if (!dirty || !server.id || server.status !== "DRAFT" || uploading) return undefined;
    const timer = setTimeout(() => save({ silent: true }), AUTOSAVE_DELAY_MS);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [changeCount, dirty, server.id, server.status, uploading]);

  // Ctrl+S để lưu
  useEffect(() => {
    const handler = (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "s") {
        event.preventDefault();
        save();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  });

  const goBack = () => {
    if (!dirty) {
      navigate("/admin/posts");
      return;
    }
    Modal.confirm({
      title: t("editorPage.leave.title"),
      content: t("editorPage.leave.content"),
      okText: t("editorPage.leave.ok"),
      cancelText: t("editorPage.leave.cancel"),
      onOk: () => navigate("/admin/posts"),
    });
  };

  const handleTrash = () =>
    Modal.confirm({
      title: t("editorPage.trash.title"),
      content: t("editorPage.trash.content"),
      okText: t("admin.action.trash"),
      okButtonProps: { danger: true },
      cancelText: t("common:action.cancel"),
      onOk: async () => {
        try {
          await moveToTrash(server.id);
          localStorage.removeItem(backupKey);
          setDirty(false);
          toast.success(t("admin.toast.trashed"));
          navigate("/admin/posts");
        } catch (error) {
          toast.error(getErrorMessage(error));
        }
      },
    });

  // ---------- Nút hành động theo trạng thái ----------

  const isFutureDate = form.publishedAt && dayjs(form.publishedAt).isAfter(dayjs());
  const status = server.status;

  const primaryAction = (() => {
    if (status === "PUBLISHED") return { label: t("common:action.update"), onClick: () => save({ status: "PUBLISHED" }) };
    if (status === "SCHEDULED") return { label: t("editorPage.action.updateSchedule"), onClick: () => save({ status: "PUBLISHED" }) };
    return {
      label: isFutureDate ? t("editorPage.action.schedule") : t("editorPage.action.publish"),
      onClick: () => save({ status: "PUBLISHED" }),
    };
  })();

  const moreItems = [
    status !== "DRAFT" && { key: "draft", label: t("admin.action.draft") },
    status === "SCHEDULED" && { key: "publishNow", label: t("admin.action.publish") },
    status === "PUBLISHED" && { key: "archive", label: t("admin.action.archive") },
    server.id && { type: "divider" },
    server.id && { key: "trash", label: t("admin.action.trash"), danger: true },
  ].filter(Boolean);

  const onMoreClick = ({ key }) => {
    if (key === "draft") save({ status: "DRAFT" });
    if (key === "publishNow") save({ status: "PUBLISHED", publishedAt: null });
    if (key === "archive") save({ status: "ARCHIVED" });
    if (key === "trash") handleTrash();
  };

  const saveStatusText = saving
    ? t("common:status.saving")
    : uploading
      ? t("editorPage.saveStatus.uploading")
      : dirty
        ? t("editorPage.saveStatus.dirty")
        : lastSavedAt
          ? t("editorPage.saveStatus.savedAt", { time: dayjs(lastSavedAt).format(t("editorPage.saveStatus.timeFormat")) })
          : t("editorPage.saveStatus.new");

  if (loading) {
    return (
      <LayoutAdmin>
        <div className="flex-1 flex items-center justify-center relative z-10">
          <Spin size="large" />
        </div>
      </LayoutAdmin>
    );
  }

  return (
    <LayoutAdmin>
      <div className="flex-1 overflow-auto relative z-10 bg-gray-50">
        {/* Thanh hành động */}
        <header className="sticky top-0 z-40 bg-white border-b border-gray-200">
          <div className="flex flex-wrap items-center gap-3 px-4 lg:px-6 py-3">
            <Button type="text" icon={<ArrowLeft size={18} />} onClick={goBack}>
              {t("editorPage.back")}
            </Button>
            {status && <Tag color={POST_STATUS[status]?.color}>{POST_STATUS[status]?.label}</Tag>}
            {status === "SCHEDULED" && (
              <span className="text-xs text-blue-600">{t("editorPage.scheduledAt", { time: formatDate(form.publishedAt, true) })}</span>
            )}
            <span className={`text-xs ${dirty ? "text-amber-600" : "text-gray-400"}`}>{saveStatusText}</span>
            <div className="ml-auto flex items-center gap-2">
              <Button icon={<Settings2 size={16} />} onClick={() => setShowSettings((value) => !value)} className="xl:hidden">
                {t("editorPage.settings")}
              </Button>
              <Button icon={<Eye size={16} />} onClick={() => setPreviewOpen(true)}>
                {t("editorPage.preview")}
              </Button>
              {(!status || status === "DRAFT") && (
                <Button loading={saving} onClick={() => save({ status: "DRAFT" })}>
                  {t("editorPage.action.saveDraft")}
                </Button>
              )}
              <Space.Compact>
                <Button type="primary" loading={saving} style={{ background: "#ff7f00" }} onClick={primaryAction.onClick}>
                  {primaryAction.label}
                </Button>
                {moreItems.length > 0 && (
                  <Dropdown trigger={["click"]} menu={{ items: moreItems, onClick: onMoreClick }}>
                    <Button type="primary" style={{ background: "#ff7f00" }} icon={<ChevronDown size={16} />} />
                  </Dropdown>
                )}
              </Space.Compact>
            </div>
          </div>
        </header>

        <div className="flex flex-col xl:flex-row gap-6 px-4 lg:px-6 py-6">
          {/* Nội dung */}
          <div className="flex-1 min-w-0 max-w-[900px] mx-auto w-full">
            <Input.TextArea
              value={form.title}
              onChange={(event) => updateForm({ title: event.target.value })}
              placeholder={t("editorPage.titlePlaceholder")}
              autoSize={{ minRows: 1, maxRows: 4 }}
              maxLength={255}
              variant="borderless"
              className="!text-3xl !font-bold !text-gray-900 !px-0 mb-4"
            />
            <PostEditor
              key={editorKey}
              initialContent={initialContent}
              onChange={handleContentChange}
              onUploadingChange={setUploading}
            />
          </div>

          {/* Thiết lập */}
          <aside className={`${showSettings ? "block" : "hidden"} xl:block w-full xl:w-[340px] flex-shrink-0 space-y-4`}>
            <Card title={t("editorPage.card.publish")}>
              <label className="text-xs font-medium text-gray-600">{t("editorPage.publish.timeLabel")}</label>
              <DatePicker
                showTime={{ format: "HH:mm" }}
                format={t("editorPage.publish.dateTimeFormat")}
                value={form.publishedAt}
                onChange={(value) => updateForm({ publishedAt: value })}
                placeholder={t("editorPage.publish.timePlaceholder")}
                style={{ width: "100%" }}
              />
              <p className="text-xs text-gray-400 mt-1">{t("editorPage.publish.timeHint")}</p>
              <div className="flex items-center justify-between mt-3">
                <span className="text-sm text-gray-700">{t("editorPage.publish.featured")}</span>
                <Switch checked={form.isFeatured} onChange={(checked) => updateForm({ isFeatured: checked })} />
              </div>
            </Card>

            <Card title={t("editorPage.card.thumbnail")}>
              <ThumbnailPicker
                value={form.thumbnail}
                fallbackUrl={server.thumbnailUrl}
                onChange={(thumbnail) => updateForm({ thumbnail })}
              />
            </Card>

            <Card
              title={t("editorPage.card.taxonomy")}
              extra={
                <button type="button" className="text-xs text-orange-600 hover:underline" onClick={() => setTaxonomyOpen(true)}>
                  {t("editorPage.taxonomy.manage")}
                </button>
              }
            >
              <Select
                allowClear
                placeholder={t("editorPage.taxonomy.categoryPlaceholder")}
                value={form.categoryId}
                onChange={(categoryId) => updateForm({ categoryId })}
                options={categories.map((category) => ({ value: category.id, label: category.name }))}
                style={{ width: "100%" }}
              />
              <Select
                mode="tags"
                className="mt-3"
                placeholder={t("editorPage.taxonomy.tagsPlaceholder")}
                value={form.tags}
                maxCount={10}
                tokenSeparators={[","]}
                onChange={(tags) => updateForm({ tags: tags.map((tag) => tag.trim().replace(/^#+/, "")).filter(Boolean) })}
                onSearch={searchTagOptions}
                onFocus={() => tagOptions.length === 0 && searchTagOptions("")}
                options={tagOptions}
                style={{ width: "100%" }}
              />
            </Card>

            <Card title={t("editorPage.card.summary")}>
              <Input.TextArea
                rows={4}
                value={form.summary}
                maxLength={500}
                showCount
                placeholder={t("editorPage.summaryPlaceholder")}
                onChange={(event) => updateForm({ summary: event.target.value })}
              />
            </Card>

            <Card title={t("editorPage.card.seo")}>
              <SeoPanel
                title={form.title}
                summary={form.summary}
                slug={form.slug}
                metaTitle={form.metaTitle}
                metaDescription={form.metaDescription}
                slugStatus={slugStatus}
                siteUrl={siteUrl}
                onChange={updateForm}
              />
              {status === "PUBLISHED" && (
                <p className="text-xs text-gray-400 mt-2">
                  {t("editorPage.slugRedirectHint")}
                </p>
              )}
            </Card>

            <Card title={t("editorPage.card.products")}>
              <ProductPicker value={form.products} onChange={(products) => updateForm({ products })} />
            </Card>
          </aside>
        </div>
      </div>

      <Modal
        open={previewOpen}
        onCancel={() => setPreviewOpen(false)}
        footer={null}
        width={960}
        title={t("editorPage.previewTitle")}
        destroyOnHidden
      >
        <article className="max-w-3xl mx-auto py-4">
          <h1 className="text-3xl font-bold text-gray-900 mb-3">{form.title || t("editorPage.titlePlaceholder")}</h1>
          {form.summary && <p className="text-lg text-gray-500 mb-6">{form.summary}</p>}
          <PostContentView html={contentRef.current.html} />
        </article>
      </Modal>

      <PostTaxonomyModal open={taxonomyOpen} onClose={() => setTaxonomyOpen(false)} onChanged={loadCategories} />
    </LayoutAdmin>
  );
};

export default PostEditorPage;
