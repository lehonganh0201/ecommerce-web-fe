// src/components/admin/warehouseAdmin/warehouseExcel.js
import * as XLSX from "xlsx";
import { t } from "@/i18n/format";

export const exportWarehousesToExcel = (warehouses) => {
  if (!warehouses || warehouses.length === 0) {
    alert(t("adminWarehouse:excel.noData"));
    return;
  }

  const worksheetData = warehouses.map((warehouse) => ({
    [t("adminWarehouse:excel.id")]: warehouse.id,
    [t("adminWarehouse:excel.name")]: warehouse.name,
    [t("adminWarehouse:excel.phone")]: warehouse.phoneNumber,
    [t("adminWarehouse:excel.fullAddress")]: warehouse.fullAddress,
    [t("adminWarehouse:excel.maxCapacity")]: warehouse.maxCapacity,
    [t("adminWarehouse:excel.currentCapacity")]: warehouse.currentCapacity,
    [t("adminWarehouse:excel.status")]: warehouse.status,
    [t("adminWarehouse:excel.available")]: warehouse.isAvailable ? t("common:action.yes") : t("common:action.no"),
    [t("adminWarehouse:excel.description")]: warehouse.description || "",
  }));

  const worksheet = XLSX.utils.json_to_sheet(worksheetData);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, t("adminWarehouse:excel.sheetName"));

  const colWidths = Object.keys(worksheetData[0]).map(() => ({ wch: 20 }));
  worksheet["!cols"] = colWidths;

  XLSX.writeFile(workbook, `${t("adminWarehouse:excel.fileName")}.xlsx`);
};