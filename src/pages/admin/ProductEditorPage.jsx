// src/pages/admin/ProductEditorPage.jsx
// Trình soạn sản phẩm kiểu Shopee: thông tin cơ bản + ảnh + nhóm phân loại + bảng phân loại, lưu một lần.
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Alert, Button, Input, InputNumber, Modal, Select, Spin, Switch } from "antd";
import { ArrowLeft } from "lucide-react";
import toast from "react-hot-toast";
import { useTranslation } from "react-i18next";
import LayoutAdmin from "./LayoutAdmin";
import ProductImagesField from "@/components/admin/productAdmin/editor/ProductImagesField";
import VariationGroupsEditor from "@/components/admin/productAdmin/editor/VariationGroupsEditor";
import VariantTable from "@/components/admin/productAdmin/editor/VariantTable";
import { getCategories } from "@/apis/category";
import { createFullProduct, getProductByProductId, updateFullProduct } from "@/apis/product";
import { getVariantsByProductId } from "@/apis/variant";
import { getErrorMessage } from "@/utils/post/postHelpers";
import {
  MAX_DESCRIPTION,
  MAX_NAME,
  MAX_SKU,
  emptyForm,
  fromProduct,
  newGroup,
  priceFormatter,
  priceParser,
  reconcileRows,
  tableRows,
  toPayload,
  validateForm,
} from "@/utils/product/variantMatrix";

const Card = ({ id, title, description, children, extra }) => (
  <section id={id} className="bg-white rounded-xl border border-gray-200 p-5 scroll-mt-20">
    <div className="flex items-start justify-between gap-3 mb-4">
      <div>
        <h3 className="text-base font-semibold text-gray-800">{title}</h3>
        {description && <p className="text-xs text-gray-500 mt-0.5">{description}</p>}
      </div>
      {extra}
    </div>
    {children}
  </section>
);

const Field = ({ label, required, error, children, hint }) => (
  <div className="grid grid-cols-1 md:grid-cols-[160px_1fr] gap-2 md:gap-4 items-start">
    <label className="text-sm text-gray-700 md:pt-1.5">
      {required && <span className="text-red-500 mr-0.5">*</span>}
      {label}
    </label>
    <div className="min-w-0">
      {children}
      {error ? <p className="text-xs text-red-500 mt-1">{error}</p> : hint ? <p className="text-xs text-gray-400 mt-1">{hint}</p> : null}
    </div>
  </div>
);

const ProductEditorPage = () => {
  const { t } = useTranslation("adminProduct");
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [form, setForm] = useState(emptyForm);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [unmatched, setUnmatched] = useState(0);

  const rows = useMemo(() => tableRows(form), [form]);
  const errors = useMemo(() => validateForm(form), [form]);

  // ---------------------------------------------------------------- tải dữ liệu
  useEffect(() => {
    getCategories({ page: 0, size: 1000, sortDirection: "asc" })
      .then((res) => setCategories(res?.data || []))
      .catch(() => toast.error(t("toast.fetchCategoriesFailed")));
  }, [t]);

  useEffect(() => {
    if (!isEdit) return;
    let cancelled = false;
    (async () => {
      try {
        const [productRes, variantsRes] = await Promise.all([getProductByProductId(id), getVariantsByProductId(id)]);
        if (cancelled) return;
        const loaded = fromProduct(productRes.data.data, variantsRes.data || []);
        setForm(loaded.form);
        setUnmatched(loaded.unmatched);
      } catch (err) {
        toast.error(getErrorMessage(err, t("toast.fetchProductFailed")));
        navigate("/admin/products");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [id, isEdit, navigate, t]);

  // Cảnh báo khi rời trang còn thay đổi chưa lưu.
  useEffect(() => {
    if (!dirty) return undefined;
    const handler = (event) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [dirty]);

  // ---------------------------------------------------------------- cập nhật state
  const update = useCallback((updater) => {
    setForm((prev) => (typeof updater === "function" ? updater(prev) : { ...prev, ...updater }));
    setDirty(true);
  }, []);

  const setGroups = (groups) =>
    update((prev) => ({ ...prev, groups, rows: reconcileRows(prev.hasVariants ? groups : [], prev.rows) }));

  const toggleVariants = (checked) => {
    const apply = () =>
      update((prev) => {
        const groups = checked ? (prev.groups.length ? prev.groups : [newGroup()]) : [];
        const nextRows = reconcileRows(groups, prev.rows);
        // Tắt phân loại: dòng duy nhất còn lại luôn được bán.
        if (!checked) nextRows[""] = { ...nextRows[""], enabled: true };
        return { ...prev, hasVariants: checked, groups, rows: nextRows };
      });
    if (!checked && rows.length > 1) {
      Modal.confirm({
        title: t("editor.groups.disableTitle"),
        content: t("editor.groups.disableContent"),
        okText: t("editor.groups.disableOk"),
        cancelText: t("common:action.cancel"),
        okButtonProps: { danger: true },
        onOk: apply,
      });
    } else {
      apply();
    }
  };

  const setRow = (key, patch) =>
    update((prev) => ({ ...prev, rows: { ...prev.rows, [key]: { ...prev.rows[key], ...patch } } }));

  const bulkApply = ({ price, stockQuantity }) =>
    update((prev) => {
      const next = { ...prev.rows };
      for (const { key, row } of tableRows(prev)) {
        if (!row.enabled) continue;
        next[key] = {
          ...row,
          ...(price !== null && price !== undefined ? { price } : {}),
          ...(stockQuantity !== null && stockQuantity !== undefined ? { stockQuantity } : {}),
        };
      }
      return { ...prev, rows: next };
    });

  // ---------------------------------------------------------------- dẫn xuất
  const visibleErrors = submitted ? errors : {};
  const tr = (key) => (key ? t(key) : null);
  const tableGroups = form.hasVariants ? form.groups.filter((group) => group.values.some((v) => v.value.trim())) : [];
  const singleRow = form.rows[""] || {};

  const summary = useMemo(() => {
    const enabled = rows.filter(({ row }) => row.enabled);
    const prices = enabled.map(({ row }) => Number(row.price)).filter((price) => price > 0);
    const stock = enabled.reduce((sum, { row }) => sum + (Number(row.stockQuantity) || 0), 0);
    return {
      count: enabled.length,
      stock,
      min: prices.length ? Math.min(...prices) : null,
      max: prices.length ? Math.max(...prices) : null,
    };
  }, [rows]);

  // ---------------------------------------------------------------- lưu
  const save = async () => {
    setSubmitted(true);
    if (Object.keys(errors).length > 0) {
      toast.error(t("editor.error.fixBeforeSave"));
      const first = Object.keys(errors)[0];
      const section = first.startsWith("row") || first.startsWith("group") || first.startsWith("value") || first === "rows"
        ? "sales"
        : "basic";
      document.getElementById(`product-editor-${section}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    setSaving(true);
    try {
      const payload = toPayload(form);
      if (isEdit) {
        await updateFullProduct(id, payload);
        toast.success(t("toast.updateSuccess"));
      } else {
        await createFullProduct(payload);
        toast.success(t("toast.createSuccess"));
      }
      setDirty(false);
      navigate("/admin/products");
    } catch (err) {
      toast.error(getErrorMessage(err, t("editor.error.saveFailed")));
    } finally {
      setSaving(false);
    }
  };

  const goBack = () => {
    if (!dirty) {
      navigate("/admin/products");
      return;
    }
    Modal.confirm({
      title: t("editor.leaveTitle"),
      content: t("editor.leaveContent"),
      okText: t("editor.leaveOk"),
      cancelText: t("common:action.cancel"),
      okButtonProps: { danger: true },
      onOk: () => navigate("/admin/products"),
    });
  };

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
        <header className="sticky top-0 z-40 bg-white border-b border-gray-200">
          <div className="flex flex-wrap items-center gap-3 px-4 lg:px-6 py-3">
            <Button type="text" icon={<ArrowLeft size={18} />} onClick={goBack}>
              {t("editor.back")}
            </Button>
            <h1 className="text-base font-semibold text-gray-800">
              {isEdit ? t("editor.editTitle") : t("editor.addTitle")}
            </h1>
            <span className={`text-xs ${dirty ? "text-amber-600" : "text-gray-400"}`}>
              {dirty ? t("editor.unsaved") : isEdit ? t("editor.noChanges") : ""}
            </span>
            <div className="ml-auto flex items-center gap-2">
              <Button onClick={goBack}>{t("common:action.cancel")}</Button>
              <Button type="primary" loading={saving} style={{ background: "#ff7f00" }} onClick={save}>
                {isEdit ? t("editor.saveChanges") : t("editor.create")}
              </Button>
            </div>
          </div>
        </header>

        <div className="max-w-5xl mx-auto px-4 lg:px-6 py-6 space-y-5">
          {unmatched > 0 && (
            <Alert type="warning" showIcon message={t("editor.unmatchedWarning", { count: unmatched })} />
          )}

          <Card id="product-editor-basic" title={t("editor.basicTitle")}>
            <div className="space-y-5">
              <Field label={t("editor.images.label")} required error={tr(visibleErrors.images)}>
                <ProductImagesField
                  value={form.images}
                  onChange={(updater) => update((prev) => ({ ...prev, images: updater(prev.images) }))}
                  error={visibleErrors.images}
                />
              </Field>
              <Field label={t("form.name")} required error={tr(visibleErrors.name)}>
                <Input
                  value={form.name}
                  maxLength={MAX_NAME}
                  showCount
                  placeholder={t("editor.namePlaceholder")}
                  status={visibleErrors.name ? "error" : undefined}
                  onChange={(event) => update({ name: event.target.value })}
                />
              </Field>
              <Field label={t("form.category")} required error={tr(visibleErrors.categoryId)}>
                <Select
                  showSearch
                  value={form.categoryId}
                  placeholder={t("form.selectCategory")}
                  optionFilterProp="label"
                  status={visibleErrors.categoryId ? "error" : undefined}
                  onChange={(categoryId) => update({ categoryId })}
                  options={categories.map((category) => ({ value: category.id, label: category.name }))}
                  style={{ width: "100%", maxWidth: 400 }}
                />
              </Field>
              <Field label={t("form.description")} error={tr(visibleErrors.description)}>
                <Input.TextArea
                  value={form.description}
                  maxLength={MAX_DESCRIPTION}
                  showCount
                  autoSize={{ minRows: 5, maxRows: 14 }}
                  placeholder={t("editor.descriptionPlaceholder")}
                  onChange={(event) => update({ description: event.target.value })}
                />
              </Field>
            </div>
          </Card>

          <Card
            id="product-editor-sales"
            title={t("editor.salesTitle")}
            description={t("editor.salesDescription")}
            extra={
              <label className="flex items-center gap-2 text-sm text-gray-700 whitespace-nowrap">
                {t("editor.groups.toggle")}
                <Switch checked={form.hasVariants} onChange={toggleVariants} />
              </label>
            }
          >
            {form.hasVariants ? (
              <div className="space-y-5">
                <VariationGroupsEditor groups={form.groups} onChange={setGroups} errors={visibleErrors} tr={tr} />
                {rows.length > 0 && tableGroups.length > 0 && (
                  <div>
                    <div className="flex flex-wrap items-baseline justify-between gap-2 mb-2">
                      <h4 className="text-sm font-semibold text-gray-800">{t("editor.table.title")}</h4>
                      <span className="text-xs text-gray-500">
                        {t("editor.table.summary", {
                          count: summary.count,
                          total: rows.length,
                          stock: summary.stock,
                        })}
                        {summary.min !== null &&
                          ` · ${priceFormatter(summary.min)}₫${summary.max !== summary.min ? ` – ${priceFormatter(summary.max)}₫` : ""}`}
                      </span>
                    </div>
                    <VariantTable
                      groups={tableGroups}
                      rows={rows}
                      onRowChange={setRow}
                      onBulkApply={bulkApply}
                      errors={visibleErrors}
                      tr={tr}
                    />
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-5">
                <Field label={t("editor.table.price")} required error={tr(visibleErrors["row..price"])}>
                  <InputNumber
                    value={singleRow.price}
                    min={0}
                    formatter={priceFormatter}
                    parser={priceParser}
                    addonAfter="₫"
                    status={visibleErrors["row..price"] ? "error" : undefined}
                    onChange={(price) => setRow("", { price, enabled: true })}
                    style={{ width: 240 }}
                  />
                </Field>
                <Field label={t("editor.table.stock")} required error={tr(visibleErrors["row..stockQuantity"])}>
                  <InputNumber
                    value={singleRow.stockQuantity}
                    min={0}
                    precision={0}
                    status={visibleErrors["row..stockQuantity"] ? "error" : undefined}
                    onChange={(stockQuantity) => setRow("", { stockQuantity, enabled: true })}
                    style={{ width: 240 }}
                  />
                </Field>
                <Field
                  label={t("editor.table.sku")}
                  error={tr(visibleErrors["row..sku"])}
                  hint={t("editor.table.skuHint")}
                >
                  <Input
                    value={singleRow.sku}
                    maxLength={MAX_SKU}
                    placeholder={singleRow.id ? undefined : t("editor.table.skuAuto")}
                    status={visibleErrors["row..sku"] ? "error" : undefined}
                    onChange={(event) => setRow("", { sku: event.target.value, enabled: true })}
                    style={{ maxWidth: 320 }}
                  />
                </Field>
              </div>
            )}
          </Card>
        </div>
      </div>
    </LayoutAdmin>
  );
};

export default ProductEditorPage;
