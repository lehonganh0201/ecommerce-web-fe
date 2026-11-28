// Logic thuần cho trình soạn sản phẩm kiểu Shopee: nhóm phân loại → bảng tổ hợp variant.
// Không phụ thuộc React để dễ kiểm tra và tái sử dụng.

export const MAX_IMAGES = 9;
export const MAX_GROUPS = 2;
export const MAX_VALUES = 20;
export const MAX_NAME = 255;
export const MAX_DESCRIPTION = 5000;
export const MAX_GROUP_NAME = 50;
export const MAX_VALUE = 100;
export const MAX_SKU = 100;
export const SKU_PATTERN = /^[A-Za-z0-9._-]*$/;

let seq = 0;
/** Khoá ổn định cho nhóm / giá trị: đổi tên giá trị không làm mất dữ liệu dòng tương ứng. */
export const uid = (prefix = "k") => `${prefix}${++seq}${Math.random().toString(36).slice(2, 6)}`;

/** Ô nhập giá (VND, không có phần thập phân): 79000 ↔ "79.000". */
export const priceFormatter = (value) =>
  value === undefined || value === null || value === "" ? "" : `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
export const priceParser = (value) => (value ? value.replace(/\D/g, "") : "");

export const normalize = (value) => String(value ?? "").trim().replace(/\s+/g, " ");
const ci = (value) => normalize(value).toLowerCase();

export const emptyRow = (enabled = true) => ({ id: undefined, price: null, stockQuantity: null, sku: "", enabled });

/** Các giá trị đã nhập (bỏ ô trống cuối danh sách). */
export const filledValues = (group) => group.values.filter((value) => normalize(value.value) !== "");

/** Nhóm dùng để sinh bảng: chỉ nhóm có tên hoặc có ít nhất một giá trị. */
export const activeGroups = (groups) => groups.filter((group) => filledValues(group).length > 0);

/** Tích Descartes theo khoá giá trị. Không có nhóm nào → một tổ hợp rỗng (sản phẩm không phân loại). */
export const combinations = (groups) =>
  activeGroups(groups).reduce(
    (acc, group) => acc.flatMap((combo) => filledValues(group).map((value) => [...combo, value.key])),
    [[]],
  );

export const comboKey = (keys) => keys.join("|");
const splitKey = (key) => (key === "" ? [] : key.split("|"));

/**
 * Dựng lại bảng khi nhóm thay đổi (thêm/xoá nhóm hoặc giá trị).
 * - Tổ hợp còn nguyên → giữ dữ liệu.
 * - Tổ hợp mới → lấy giá/kho từ dòng cũ "gần nhất" (cha hoặc con của nó), ví dụ khi thêm nhóm "Dung tích"
 *   thì "Đào" → "Đào / 250ml" và "Đào / 500ml". Id variant cũ chỉ được gán cho một dòng để không bị trùng.
 */
export const reconcileRows = (groups, oldRows, { newRowsEnabled = true } = {}) => {
  const combos = combinations(groups);
  const next = {};
  const claimedIds = new Set();
  const usedSources = new Set();

  for (const combo of combos) {
    const key = comboKey(combo);
    if (oldRows[key]) {
      next[key] = oldRows[key];
      usedSources.add(key);
      if (oldRows[key].id) claimedIds.add(oldRows[key].id);
    }
  }

  for (const combo of combos) {
    const key = comboKey(combo);
    if (next[key]) continue;
    const source = Object.keys(oldRows).find((oldKey) => {
      const parts = splitKey(oldKey);
      return parts.every((part) => combo.includes(part)) || combo.every((part) => parts.includes(part));
    });
    // Khoá "" (sản phẩm không phân loại) là chuỗi rỗng nên phải so với undefined, không dùng !source.
    if (source === undefined) {
      next[key] = emptyRow(newRowsEnabled);
      continue;
    }
    const row = { ...oldRows[source] };
    if (usedSources.has(source) || (row.id && claimedIds.has(row.id))) {
      row.id = undefined;
      row.sku = "";
    } else if (row.id) {
      claimedIds.add(row.id);
    }
    usedSources.add(source);
    next[key] = row;
  }
  return next;
};

/** Chuyển dữ liệu API (ProductResponse + danh sách variant) sang state của trình soạn. */
export const fromProduct = (product, variants) => {
  const groups = (product.options || []).map((option) => ({
    key: `g${option.id}`,
    name: option.name,
    values: (option.values || []).map((value) => ({ key: `v${value.id}`, value: value.value, image: value.image || null })),
  }));

  let rows = {};
  let unmatched = 0;
  for (const variant of variants || []) {
    const keys = [];
    let matched = true;
    for (const group of groups) {
      const attr = (variant.variantAttributes || []).find((a) => ci(a.name) === ci(group.name));
      const value = attr && group.values.find((v) => ci(v.value) === ci(attr.value));
      if (!value) {
        matched = false;
        break;
      }
      keys.push(value.key);
    }
    const key = comboKey(keys);
    if (!matched || rows[key]) {
      unmatched += 1;
      continue;
    }
    rows[key] = {
      id: variant.id,
      price: variant.price ?? null,
      stockQuantity: variant.stockQuantity ?? null,
      sku: variant.sku || "",
      enabled: true,
    };
  }
  // Tổ hợp chưa có variant (dữ liệu cũ không đủ bảng) → để tắt, admin tự bật nếu muốn bán.
  rows = reconcileRows(groups, rows, { newRowsEnabled: false });
  if (groups.length === 0 && !rows[""]?.id) rows[""] = { ...emptyRow(true) };

  return {
    form: {
      name: product.name || "",
      description: product.description || "",
      categoryId: product.categoryId ?? undefined,
      images: (product.images || []).map((image) => ({ key: `i${image.id}`, url: image.image })),
      hasVariants: groups.length > 0,
      groups: groups.map((group) => ({ ...group, values: [...group.values, { key: uid("v"), value: "", image: null }] })),
      rows,
    },
    unmatched,
  };
};

export const newGroup = () => ({ key: uid("g"), name: "", values: [{ key: uid("v"), value: "", image: null }] });

export const emptyForm = () => ({
  name: "",
  description: "",
  categoryId: undefined,
  images: [],
  hasVariants: false,
  groups: [],
  rows: { "": emptyRow(true) },
});

/** Danh sách dòng theo thứ tự hiển thị, kèm giá trị của từng nhóm. */
export const tableRows = (form) => {
  const groups = form.hasVariants ? activeGroups(form.groups) : [];
  return combinations(groups).map((combo) => {
    const key = comboKey(combo);
    const values = combo.map((valueKey, index) => filledValues(groups[index]).find((v) => v.key === valueKey));
    return { key, values, row: form.rows[key] || emptyRow() };
  });
};

const isBlank = (value) => value === null || value === undefined || value === "";

/**
 * Kiểm tra phía client. Trả về map { đường dẫn trường: khoá i18n } (rỗng = hợp lệ).
 * Đường dẫn: name, categoryId, images, description, group.<key>.name, value.<key>, row.<comboKey>.price ...
 */
export const validateForm = (form) => {
  const errors = {};
  const name = normalize(form.name);
  if (!name) errors.name = "editor.error.required";
  else if (name.length > MAX_NAME) errors.name = "editor.error.tooLong";
  if (!form.categoryId) errors.categoryId = "editor.error.required";
  if (form.images.length === 0) errors.images = "editor.error.imagesRequired";
  if (form.images.some((image) => image.uploading)) errors.images = "editor.error.imagesUploading";
  if ((form.description || "").length > MAX_DESCRIPTION) errors.description = "editor.error.tooLong";

  if (form.hasVariants) {
    const groups = form.groups;
    if (groups.length === 0) errors.groups = "editor.error.groupRequired";
    const names = new Set();
    for (const group of groups) {
      const groupName = ci(group.name);
      if (!groupName) errors[`group.${group.key}.name`] = "editor.error.required";
      else if (names.has(groupName)) errors[`group.${group.key}.name`] = "editor.error.duplicateGroup";
      names.add(groupName);
      const values = filledValues(group);
      if (values.length === 0) errors[`group.${group.key}.values`] = "editor.error.valueRequired";
      const seen = new Set();
      for (const value of values) {
        const v = ci(value.value);
        if (v.length > MAX_VALUE) errors[`value.${value.key}`] = "editor.error.tooLong";
        else if (seen.has(v)) errors[`value.${value.key}`] = "editor.error.duplicateValue";
        seen.add(v);
      }
    }
  }

  const rows = tableRows(form);
  const enabled = rows.filter(({ row }) => row.enabled);
  if (enabled.length === 0) errors.rows = "editor.error.noRowEnabled";
  const skus = new Map();
  for (const { key, row } of enabled) {
    if (isBlank(row.price)) errors[`row.${key}.price`] = "editor.error.required";
    else if (Number(row.price) <= 0) errors[`row.${key}.price`] = "editor.error.pricePositive";
    if (isBlank(row.stockQuantity)) errors[`row.${key}.stockQuantity`] = "editor.error.required";
    else if (!Number.isInteger(Number(row.stockQuantity)) || Number(row.stockQuantity) < 0)
      errors[`row.${key}.stockQuantity`] = "editor.error.stockInvalid";
    const sku = normalize(row.sku);
    if (sku) {
      if (!SKU_PATTERN.test(sku) || sku.length > MAX_SKU) errors[`row.${key}.sku`] = "editor.error.skuInvalid";
      const upper = sku.toUpperCase();
      if (skus.has(upper)) {
        errors[`row.${key}.sku`] = "editor.error.skuDuplicate";
        errors[`row.${skus.get(upper)}.sku`] = "editor.error.skuDuplicate";
      }
      skus.set(upper, key);
    }
  }
  return errors;
};

/** Payload cho POST /products/full và PUT /products/{id}/full. */
export const toPayload = (form) => {
  const groups = form.hasVariants ? activeGroups(form.groups) : [];
  return {
    name: normalize(form.name),
    description: (form.description || "").trim(),
    categoryId: form.categoryId,
    images: form.images.map((image) => image.url),
    options: groups.map((group) => ({
      name: normalize(group.name),
      values: filledValues(group).map((value) => ({ value: normalize(value.value), image: value.image || null })),
    })),
    variants: tableRows(form)
      .filter(({ row }) => row.enabled)
      .map(({ values, row }) => ({
        id: row.id || null,
        optionValues: values.map((value) => normalize(value.value)),
        price: Number(row.price),
        stockQuantity: Number(row.stockQuantity),
        sku: normalize(row.sku) || null,
      })),
  };
};
