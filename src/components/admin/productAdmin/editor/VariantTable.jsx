import React, { useState } from "react";
import { Button, Input, InputNumber, Switch, Tooltip } from "antd";
import { useTranslation } from "react-i18next";
import { MAX_SKU, priceFormatter, priceParser } from "@/utils/product/variantMatrix";

const CellError = ({ message }) => (message ? <p className="text-[11px] leading-tight text-red-500 mt-1 text-left">{message}</p> : null);

/**
 * Bảng phân loại: mỗi tổ hợp một dòng. Ô của nhóm 1 được gộp dọc (rowSpan) như Shopee.
 * rows: kết quả tableRows(form) — [{ key, values: [{key, value, image}], row }]
 */
const VariantTable = ({ groups, rows, onRowChange, onBulkApply, errors, tr }) => {
  const { t } = useTranslation("adminProduct");
  const [bulk, setBulk] = useState({ price: null, stockQuantity: null });
  const firstGroupSize = rows.length && groups.length > 1 ? rows.length / Math.max(1, countFirstValues(rows)) : 1;

  const apply = () => {
    onBulkApply(bulk);
    setBulk({ price: null, stockQuantity: null });
  };

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2 mb-3 p-3 rounded-lg bg-orange-50 border border-orange-100">
        <span className="text-sm text-gray-700 mr-1">{t("editor.table.bulkLabel")}</span>
        <InputNumber
          value={bulk.price}
          onChange={(price) => setBulk((prev) => ({ ...prev, price }))}
          min={0}
          formatter={priceFormatter}
          parser={priceParser}
          addonAfter="₫"
          placeholder={t("editor.table.price")}
          style={{ width: 180 }}
        />
        <InputNumber
          value={bulk.stockQuantity}
          onChange={(stockQuantity) => setBulk((prev) => ({ ...prev, stockQuantity }))}
          min={0}
          precision={0}
          placeholder={t("editor.table.stock")}
          style={{ width: 130 }}
        />
        <Button
          type="primary"
          style={{ background: "#ff7f00" }}
          disabled={bulk.price === null && bulk.stockQuantity === null}
          onClick={apply}
        >
          {t("editor.table.applyAll")}
        </Button>
        <span className="text-xs text-gray-500">{t("editor.table.bulkHint")}</span>
      </div>

      <div className="overflow-x-auto rounded-lg border border-gray-200">
        <table className="min-w-full text-sm">
          <thead className="bg-gray-50 text-gray-600">
            <tr>
              {groups.map((group) => (
                <th key={group.key} className="px-3 py-2 text-left font-medium whitespace-nowrap">
                  {group.name || t("editor.table.unnamedGroup")}
                </th>
              ))}
              <th className="px-3 py-2 text-left font-medium">
                <span className="text-red-500">*</span> {t("editor.table.price")}
              </th>
              <th className="px-3 py-2 text-left font-medium">
                <span className="text-red-500">*</span> {t("editor.table.stock")}
              </th>
              <th className="px-3 py-2 text-left font-medium">{t("editor.table.sku")}</th>
              <th className="px-3 py-2 text-center font-medium whitespace-nowrap">
                <Tooltip title={t("editor.table.sellHint")}>{t("editor.table.sell")}</Tooltip>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {rows.map(({ key, values, row }, index) => {
              const showFirst = groups.length < 2 || index % firstGroupSize === 0;
              const disabled = !row.enabled;
              return (
                <tr key={key} className={disabled ? "bg-gray-50/80" : "bg-white"}>
                  {values.map((value, groupIndex) => {
                    if (groupIndex === 0 && !showFirst) return null;
                    return (
                      <td
                        key={value.key}
                        rowSpan={groupIndex === 0 && groups.length > 1 ? firstGroupSize : undefined}
                        className={`px-3 py-2 align-middle ${groupIndex === 0 && groups.length > 1 ? "border-r border-gray-100 bg-white" : ""}`}
                      >
                        <div className="flex items-center gap-2 min-w-[90px]">
                          {groupIndex === 0 && value.image && (
                            <img src={value.image} alt="" className="w-9 h-9 rounded object-cover border border-gray-200" />
                          )}
                          <span className={groupIndex === 0 ? "font-medium text-gray-800" : "text-gray-700"}>{value.value}</span>
                        </div>
                      </td>
                    );
                  })}
                  <td className="px-3 py-2 align-top min-w-[160px]">
                    <InputNumber
                      value={row.price}
                      disabled={disabled}
                      onChange={(price) => onRowChange(key, { price })}
                      min={0}
                      formatter={priceFormatter}
                      parser={priceParser}
                      addonAfter="₫"
                      status={!disabled && errors[`row.${key}.price`] ? "error" : undefined}
                      style={{ width: "100%" }}
                    />
                    {!disabled && <CellError message={tr(errors[`row.${key}.price`])} />}
                  </td>
                  <td className="px-3 py-2 align-top min-w-[110px]">
                    <InputNumber
                      value={row.stockQuantity}
                      disabled={disabled}
                      onChange={(stockQuantity) => onRowChange(key, { stockQuantity })}
                      min={0}
                      precision={0}
                      status={!disabled && errors[`row.${key}.stockQuantity`] ? "error" : undefined}
                      style={{ width: "100%" }}
                    />
                    {!disabled && <CellError message={tr(errors[`row.${key}.stockQuantity`])} />}
                  </td>
                  <td className="px-3 py-2 align-top min-w-[160px]">
                    <Input
                      value={row.sku}
                      disabled={disabled}
                      maxLength={MAX_SKU}
                      onChange={(event) => onRowChange(key, { sku: event.target.value })}
                      placeholder={row.id ? undefined : t("editor.table.skuAuto")}
                      status={!disabled && errors[`row.${key}.sku`] ? "error" : undefined}
                    />
                    {!disabled && <CellError message={tr(errors[`row.${key}.sku`])} />}
                  </td>
                  <td className="px-3 py-2 align-top text-center">
                    <Switch size="small" checked={row.enabled} onChange={(enabled) => onRowChange(key, { enabled })} />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <CellError message={tr(errors.rows)} />
    </div>
  );
};

/** Số giá trị nhóm 1 xuất hiện trong bảng (để tính số dòng gộp). */
const countFirstValues = (rows) => new Set(rows.map(({ values }) => values[0]?.key)).size;

export default VariantTable;
