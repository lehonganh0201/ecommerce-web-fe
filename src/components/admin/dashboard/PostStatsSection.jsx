// src/components/admin/dashboard/PostStatsSection.jsx
import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { CalendarClock, Eye, FileText, Send } from "lucide-react";
import dayjs from "dayjs";
import { useTranslation } from "react-i18next";
import { getPostStats } from "@/apis/stats";
import { formatNumber } from "@/utils/post/postHelpers";
import { formatDate } from "@/i18n/format";

// Một chuỗi dữ liệu -> một màu (đã kiểm tra tương phản trên nền trắng), chữ dùng màu xám trung tính
const SERIES_COLOR = "#2a78d6";
const GRID_COLOR = "#ececea";
const AXIS_COLOR = "#898781";
const MAX_FILLED_DAYS = 120;

const Tile = ({ icon: Icon, label, value, note }) => (
  <div className="bg-white p-5 rounded-lg shadow-sm border border-gray-200">
    <p className="flex items-center gap-2 text-sm text-gray-500">
      <Icon size={16} className="text-gray-400" /> {label}
    </p>
    <p className="mt-1 text-3xl font-semibold text-gray-900">{formatNumber(value)}</p>
    {note && <p className="text-xs text-gray-500 mt-1">{note}</p>}
  </div>
);

const ChartTooltip = ({ active, payload, label, unit, labelFormatter }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-gray-200 rounded-md shadow-md px-3 py-2 text-sm">
      <p className="text-gray-500">{labelFormatter ? labelFormatter(label) : label}</p>
      <p className="font-semibold text-gray-900">
        {formatNumber(payload[0].value)} {unit}
      </p>
    </div>
  );
};

/** Điền 0 cho các ngày không có lượt xem để đường biểu đồ không nối tắt qua ngày trống. */
const fillMissingDays = (rows, fromDate, toDate) => {
  const byDate = new Map(rows.map((row) => [row.date, row.views]));
  const start = dayjs(String(fromDate).slice(0, 10));
  const end = dayjs(String(toDate).slice(0, 10));
  const days = end.diff(start, "day");
  if (!start.isValid() || !end.isValid() || days < 0 || days > MAX_FILLED_DAYS) {
    return rows;
  }
  return Array.from({ length: days + 1 }, (_, index) => {
    const date = start.add(index, "day").format("YYYY-MM-DD");
    return { date, views: byDate.get(date) || 0 };
  });
};

/**
 * Thống kê bài viết trên dashboard: số bài theo trạng thái, lượt xem theo ngày,
 * bài được xem nhiều nhất và số bài theo danh mục. Tự tải dữ liệu theo khoảng thời gian được chọn.
 */
const PostStatsSection = ({ dateRange }) => {
  const { t } = useTranslation("dashboard");
  const [stats, setStats] = useState(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setError(false);
    getPostStats(dateRange.fromDate, dateRange.toDate, 5)
      .then((res) => !cancelled && setStats(res.data))
      .catch(() => !cancelled && setError(true));
    return () => {
      cancelled = true;
    };
  }, [dateRange.fromDate, dateRange.toDate]);

  const viewsByDay = useMemo(
    () => (stats ? fillMissingDays(stats.viewsByDay || [], dateRange.fromDate, dateRange.toDate) : []),
    [stats, dateRange.fromDate, dateRange.toDate]
  );

  if (error) {
    return (
      <div className="bg-white p-6 rounded-lg border border-gray-200 text-sm text-gray-500">
        {t("posts.loadError")}
      </div>
    );
  }
  if (!stats) {
    return <div className="h-40 bg-white rounded-lg border border-gray-200 animate-pulse" />;
  }

  const topMax = Math.max(1, ...stats.topPosts.map((post) => post.views));

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <Tile
          icon={FileText}
          label={t("posts.totalPosts")}
          value={stats.totalPosts}
          note={t("posts.totalPostsNote", {
            draft: formatNumber(stats.draftPosts),
            archived: formatNumber(stats.archivedPosts),
            trashed: formatNumber(stats.trashedPosts),
          })}
        />
        <Tile
          icon={Send}
          label={t("posts.published")}
          value={stats.publishedPosts}
          note={t("posts.publishedNote", { count: stats.publishedInRange, value: formatNumber(stats.publishedInRange) })}
        />
        <Tile icon={CalendarClock} label={t("posts.scheduled")} value={stats.scheduledPosts} note={t("posts.scheduledNote")} />
        <Tile
          icon={Eye}
          label={t("posts.viewsInRange")}
          value={stats.viewsInRange}
          note={t("posts.totalViewsNote", { count: stats.totalViews, value: formatNumber(stats.totalViews) })}
        />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">{t("posts.viewsByDayTitle")}</h3>
          <p className="text-sm text-gray-500 mb-4">{t("posts.viewsUpdateNote")}</p>
          {viewsByDay.length === 0 ? (
            <p className="text-sm text-gray-500 py-16 text-center">{t("posts.noViews")}</p>
          ) : (
            <ResponsiveContainer width="100%" height={260}>
              <AreaChart data={viewsByDay} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
                <CartesianGrid stroke={GRID_COLOR} vertical={false} />
                <XAxis
                  dataKey="date"
                  tickFormatter={(value) => dayjs(value).format(t("chart.dayMonthFormat"))}
                  tick={{ fill: AXIS_COLOR, fontSize: 12 }}
                  axisLine={{ stroke: GRID_COLOR }}
                  tickLine={false}
                  minTickGap={24}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fill: AXIS_COLOR, fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                  width={44}
                />
                <Tooltip
                  cursor={{ stroke: AXIS_COLOR, strokeDasharray: "3 3" }}
                  content={<ChartTooltip unit={t("posts.viewsUnit")} labelFormatter={(value) => formatDate(value)} />}
                />
                <Area
                  type="monotone"
                  dataKey="views"
                  stroke={SERIES_COLOR}
                  strokeWidth={2}
                  fill={SERIES_COLOR}
                  fillOpacity={0.12}
                  activeDot={{ r: 5, stroke: "#fff", strokeWidth: 2 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">{t("posts.byCategoryTitle")}</h3>
          {stats.postsByCategory.length === 0 ? (
            <p className="text-sm text-gray-500 py-16 text-center">{t("posts.noPosts")}</p>
          ) : (
            <ResponsiveContainer width="100%" height={Math.max(160, stats.postsByCategory.length * 40)}>
              <BarChart data={stats.postsByCategory} layout="vertical" margin={{ top: 0, right: 24, left: 0, bottom: 0 }}>
                <CartesianGrid stroke={GRID_COLOR} horizontal={false} />
                <XAxis type="number" allowDecimals={false} tick={{ fill: AXIS_COLOR, fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={110}
                  tick={{ fill: "#4b5563", fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip cursor={{ fill: "#f5f5f4" }} content={<ChartTooltip unit={t("posts.postsUnit")} />} />
                <Bar dataKey="count" fill={SERIES_COLOR} barSize={18} radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">{t("posts.topPostsTitle")}</h3>
        {stats.topPosts.length === 0 ? (
          <p className="text-sm text-gray-500">{t("posts.noViews")}</p>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-gray-500 border-b border-gray-100">
                <th className="py-2 w-10">#</th>
                <th className="py-2">{t("posts.colPost")}</th>
                <th className="py-2 w-1/3 hidden md:table-cell" />
                <th className="py-2 text-right w-28">{t("posts.colViews")}</th>
              </tr>
            </thead>
            <tbody>
              {stats.topPosts.map((post, index) => (
                <tr key={post.id} className="border-b border-gray-50 last:border-0">
                  <td className="py-2 text-gray-500">{index + 1}</td>
                  <td className="py-2">
                    <Link to={`/admin/posts/${post.id}/edit`} className="text-gray-900 hover:text-orange-600 line-clamp-1">
                      {post.title}
                    </Link>
                  </td>
                  <td className="py-2 hidden md:table-cell">
                    <div className="h-2 rounded-full bg-gray-100">
                      <div
                        className="h-2 rounded-full"
                        style={{ width: `${(post.views / topMax) * 100}%`, background: SERIES_COLOR }}
                      />
                    </div>
                  </td>
                  <td className="py-2 text-right font-medium text-gray-900">{formatNumber(post.views)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default PostStatsSection;
