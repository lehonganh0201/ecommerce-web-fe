// src/components/admin/dashboard/ActiveRetentionChart.jsx
import React from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { Users, Zap } from "lucide-react"; 
import { useTranslation } from "react-i18next";
import { formatNumber } from "@/i18n/format";

const ActiveRetentionChart = ({ activeRetention }) => {
  const { t } = useTranslation("dashboard");
  const { period = "N/A", totalUsers = 0, newUsers = 0, activeUsers = 0, lockedUsers = 0, retentionRate = 0 } = activeRetention || {};  // Safe unpack

  const chartData = [
    { name: t("retention.newUsers"), value: newUsers, fill: "#00C49F" },
    { name: t("retention.activeUsers"), value: activeUsers, fill: "#0088FE" },
    { name: t("retention.lockedUsers"), value: lockedUsers, fill: "#FF8042" },
  ];

  // Tính % cho progress bar
  const retentionPercent = Math.round(retentionRate); 

  return (
    <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">{t("retention.title")}</h3>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Users className="h-5 w-5 text-gray-400" />
          <span className="text-sm text-gray-500">
            {t("retention.periodTotal", { period, total: formatNumber(totalUsers) })}
          </span>
        </div>
      </div>

      {/* Retention Rate Progress Bar */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-gray-700">{t("retention.rate")}</span>
          <span className="text-sm font-medium text-green-600">{retentionPercent}%</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div
            className="bg-green-600 h-2 rounded-full transition-all duration-300"
            style={{ width: `${retentionPercent}%` }}
          ></div>
        </div>
      </div>

      {/* User Breakdown Bar Chart */}
      <ResponsiveContainer width="100%" height={200}>
        <BarChart data={chartData} layout="vertical">
          <XAxis type="number" hide />
          <YAxis type="category" dataKey="name" tick={{ fontSize: 12 }} />
          <Tooltip formatter={(value) => [t("chart.users", { count: value }), t("chart.quantity")]} />
          <Legend />
          <Bar dataKey="value" />
        </BarChart>
      </ResponsiveContainer>

      {totalUsers === 0 && (
        <p className="text-center text-gray-500 mt-4">{t("retention.noData")}</p>
      )}
    </div>
  );
};

export default ActiveRetentionChart;