// src/components/admin/userAdmin/userExcel.js
import * as XLSX from "xlsx";
import { t, formatDate, formatCurrency } from "@/i18n/format";

export const exportUsersToExcel = (users) => {
  if (!users || users.length === 0) {
    alert(t("adminUser:excel.noData"));
    return;
  }

  const worksheetData = users.map((user) => ({
    [t("adminUser:excel.id")]: user.id,
    [t("adminUser:excel.username")]: user.username,
    [t("adminUser:excel.email")]: user.email,
    [t("adminUser:excel.phone")]: user.phoneNumber,
    [t("adminUser:excel.firstName")]: user.firstName,
    [t("adminUser:excel.lastName")]: user.lastName,
    [t("adminUser:excel.dateOfBirth")]: user.dateOfBirth ? formatDate(user.dateOfBirth) : "",
    [t("adminUser:excel.gender")]: user.isMale ? t("adminUser:gender.male") : t("adminUser:gender.female"),
    [t("adminUser:excel.role")]: user.roleName,
    [t("adminUser:excel.enabled")]: user.enabled ? t("common:action.yes") : t("common:action.no"),
    [t("adminUser:excel.locked")]: user.locked ? t("common:action.yes") : t("common:action.no"),
    [t("adminUser:excel.balance")]: formatCurrency(user.balance),
  }));

  const worksheet = XLSX.utils.json_to_sheet(worksheetData);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, t("adminUser:excel.sheetName"));

  // Auto-fit columns
  const colWidths = worksheetData[0] ? Object.keys(worksheetData[0]).map(() => ({ wch: 15 })) : [];
  worksheet["!cols"] = colWidths;

  XLSX.writeFile(workbook, `${t("adminUser:excel.fileName")}.xlsx`);
};