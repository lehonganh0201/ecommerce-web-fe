import React from "react";
import { useTranslation } from "react-i18next";

const UserLockFilter = ({ lockFilter, onFilterChange, lockCounts, totalCount }) => {
  const { t } = useTranslation("adminUser");
  return (
    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2">
      <span className="text-sm font-medium text-gray-700">{t("filters.lockLabel")}</span>
      <div className="flex gap-1">
        <button
          onClick={() => onFilterChange("All")}
          className={`px-3 py-1 rounded-md text-sm cursor-pointer ${
            lockFilter === "All"
              ? "bg-blue-600 text-white"
              : "bg-blue-100 text-blue-800 hover:bg-blue-200"
          }`}
        >
          {t("filters.all", { total: totalCount })}
        </button>
        <button
          onClick={() => onFilterChange("Unlocked")}
          className={`px-3 py-1 rounded-md text-sm cursor-pointer ${
            lockFilter === "Unlocked"
              ? "bg-green-600 text-white"
              : "bg-green-100 text-green-800 hover:bg-green-200"
          }`}
        >
          {t("filters.unlocked", { total: lockCounts.unlocked })}
        </button>
        <button
          onClick={() => onFilterChange("Locked")}
          className={`px-3 py-1 rounded-md text-sm cursor-pointer ${
            lockFilter === "Locked"
              ? "bg-red-600 text-white"
              : "bg-red-100 text-red-800 hover:bg-red-200"
          }`}
        >
          {t("filters.locked", { total: lockCounts.locked })}
        </button>
      </div>
    </div>
  );
};

export default UserLockFilter;