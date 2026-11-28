// src/components/admin/dashboard/RevenueChart.jsx
import React from "react";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend, CartesianGrid } from "recharts";
import { DollarSign, TrendingUp } from "lucide-react";
import { useTranslation } from "react-i18next";
import { formatCurrency, formatNumber } from "@/i18n/format";

const RevenueChart = ({ revenueByTime }) => {
  const { t } = useTranslation("dashboard");
  const { totalRevenue = 0, monthlyRevenues = [], currentMonthKpi = {} } = revenueByTime || {};

  // Parse BigDecimal thành number
  const totalRev = parseFloat(totalRevenue) || 0;
  const currentRev = parseFloat(currentMonthKpi.revenue) || 0;
  const currentOrders = currentMonthKpi.orderCount || 0;
  const currentPeriod = currentMonthKpi.period || "N/A";

  // Data cho LineChart (monthly revenue)
  const chartData = monthlyRevenues.map(month => ({
    period: month.period || "N/A",
    revenue: parseFloat(month.revenue) || 0,
    orderCount: month.orderCount || 0,
  }));

  const customTooltipFormatter = (value, name, props) => {
    if (props.dataKey === 'revenue' || name === t("table.revenue")) {
      return [formatCurrency(value), t("table.revenue")];
    } else if (props.dataKey === 'orderCount' || name === t("table.orders")) {
      return [formatNumber(value), t("table.orders")];
    }
    return [value, name];
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">{t("revenue.title")}</h3>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <DollarSign className="h-5 w-5 text-gray-400" />
          <span className="text-sm text-gray-500">Status: DELIVERED</span>
        </div>
      </div>

      {/* Summary KPI */}
      <div className="mb-6 p-4 bg-blue-50 rounded-lg">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <p className="text-sm text-gray-600">{t("revenue.total")}</p>
            <p className="text-xl font-bold text-gray-900">{formatCurrency(totalRev)}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600">{t("revenue.currentMonth", { period: currentPeriod })}</p>
            <p className="text-xl font-bold text-green-600">{t("revenue.currentValue", { amount: formatCurrency(currentRev), count: currentOrders })}</p>
          </div>
        </div>
      </div>

      {/* Monthly Revenue Line Chart */}
      <ResponsiveContainer width="100%" height={250}>
        <LineChart data={chartData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="period" />
          
          <YAxis 
            yAxisId="left" 
            tickFormatter={(value) => formatCurrency(value)}
            stroke="#0088FE"
          />
          
          <YAxis 
            yAxisId="right" 
            orientation="right" 
            stroke="#FF8042"
            tickFormatter={(value) => formatNumber(value)}
          />
          
          <Tooltip 
            formatter={customTooltipFormatter}
            labelFormatter={(label) => t("revenue.monthLabel", { label })}
          />
          <Legend />
          <Line type="monotone" dataKey="revenue" stroke="#0088FE" name={t("table.revenue")} yAxisId="left" />
          <Line type="monotone" dataKey="orderCount" stroke="#FF8042" name={t("table.orders")} yAxisId="right" />
        </LineChart>
      </ResponsiveContainer>

      {chartData.length === 0 && (
        <p className="text-center text-gray-500 mt-4">{t("revenue.noData")}</p>
      )}
    </div>
  );
};

export default RevenueChart;