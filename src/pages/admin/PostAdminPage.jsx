// src/pages/admin/PostAdminPage.jsx
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button, DatePicker, Dropdown, Input, Popconfirm, Select, Table, Tag, Tooltip } from "antd";
import { motion } from "framer-motion";
import { Eye, FileSpreadsheet, MoreHorizontal, Pencil, Plus, Star, Tags } from "lucide-react";
import toast from "react-hot-toast";
import debounce from "lodash/debounce";
import { useTranslation } from "react-i18next";
import LayoutAdmin from "./LayoutAdmin";
import HeaderAdmin from "@/components/admin/HeaderAdmin";
import PostTaxonomyModal from "@/components/admin/postAdmin/PostTaxonomyModal";
import { exportPostsToExcel } from "@/components/admin/postAdmin/postExcel";
import {
  changePostStatus,
  deletePostPermanently,
  getAdminPostCategories,
  getAdminPosts,
  moveToTrash,
  restorePost,
} from "@/apis/post";
import { POST_STATUS, formatDate, formatNumber, getErrorMessage, toApiDateTime } from "@/utils/post/postHelpers";

const TABS = [
  { key: "ALL", labelKey: "common:status.all" },
  { key: "PUBLISHED", labelKey: "status.PUBLISHED" },
  { key: "SCHEDULED", labelKey: "status.SCHEDULED" },
  { key: "DRAFT", labelKey: "status.DRAFT" },
  { key: "ARCHIVED", labelKey: "status.ARCHIVED" },
  { key: "TRASH", labelKey: "admin.tab.trash" },
];

const PostAdminPage = () => {
  const { t } = useTranslation("post");
  const navigate = useNavigate();
  const [tab, setTab] = useState("ALL");
  const [keyword, setKeyword] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [categoryId, setCategoryId] = useState();
  const [featured, setFeatured] = useState();
  const [dateRange, setDateRange] = useState(null);
  const [sort, setSort] = useState({ sortedBy: "lastModifiedAt", sortDirection: "desc" });
  const [pagination, setPagination] = useState({ current: 1, pageSize: 10, total: 0 });
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState([]);
  const [taxonomyOpen, setTaxonomyOpen] = useState(false);

  const loadCategories = useCallback(async () => {
    try {
      const res = await getAdminPostCategories();
      setCategories(res.data);
    } catch (error) {
      console.error(error);
    }
  }, []);

  const fetchPosts = useCallback(
    async (page = pagination.current, pageSize = pagination.pageSize) => {
      setLoading(true);
      try {
        const res = await getAdminPosts({
          page: page - 1,
          size: pageSize,
          keyword,
          status: POST_STATUS[tab] ? tab : undefined,
          deleted: tab === "TRASH",
          categoryId,
          featured,
          fromDate: dateRange?.[0] ? toApiDateTime(dateRange[0].startOf("day")) : undefined,
          toDate: dateRange?.[1] ? toApiDateTime(dateRange[1].endOf("day")) : undefined,
          ...sort,
        });
        setPosts(res.data);
        setPagination({ current: page, pageSize, total: res.meta?.totalElements || 0 });
      } catch (error) {
        toast.error(getErrorMessage(error, t("admin.loadError")));
      } finally {
        setLoading(false);
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [tab, keyword, categoryId, featured, dateRange, sort]
  );

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  useEffect(() => {
    fetchPosts(1);
  }, [fetchPosts]);

  const debouncedSearch = useMemo(() => debounce((value) => setKeyword(value.trim()), 400), []);
  useEffect(() => () => debouncedSearch.cancel(), [debouncedSearch]);

  const runAction = async (action, successMessage) => {
    try {
      await action();
      toast.success(successMessage);
      fetchPosts();
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const actionItems = (post) => {
    const items = [];
    if (post.status !== "PUBLISHED") {
      items.push({ key: "publish", label: t("admin.action.publish") });
    }
    if (post.status === "PUBLISHED" || post.status === "SCHEDULED") {
      items.push({ key: "archive", label: t("admin.action.archive") });
    }
    if (post.status !== "DRAFT") {
      items.push({ key: "draft", label: t("admin.action.draft") });
    }
    items.push({ type: "divider" }, { key: "trash", label: t("admin.action.trash"), danger: true });
    return items;
  };

  const onActionClick = (post, key) => {
    switch (key) {
      case "publish":
        return runAction(() => changePostStatus(post.id, "PUBLISHED"), t("admin.toast.published"));
      case "archive":
        return runAction(() => changePostStatus(post.id, "ARCHIVED"), t("admin.toast.archived"));
      case "draft":
        return runAction(() => changePostStatus(post.id, "DRAFT"), t("admin.toast.drafted"));
      case "trash":
        return runAction(() => moveToTrash(post.id), t("admin.toast.trashed"));
      default:
        return null;
    }
  };

  const columns = [
    {
      title: t("admin.column.post"),
      dataIndex: "title",
      sorter: true,
      render: (title, post) => (
        <div className="flex items-center gap-3 min-w-[280px]">
          <img
            src={post.thumbnailSmallUrl || post.thumbnailUrl || "/vite.svg"}
            alt=""
            className="w-14 h-14 rounded-md object-cover bg-gray-100 flex-shrink-0"
          />
          <div className="min-w-0">
            <button
              type="button"
              className="font-medium text-gray-900 hover:text-orange-600 text-left line-clamp-2"
              onClick={() => tab !== "TRASH" && navigate(`/admin/posts/${post.id}/edit`)}
            >
              {post.isFeatured && <Star size={14} className="inline mr-1 text-amber-500 fill-amber-400" />}
              {title}
            </button>
            <p className="text-xs text-gray-400 truncate">/blog/{post.slug}</p>
          </div>
        </div>
      ),
    },
    {
      title: t("admin.column.category"),
      dataIndex: ["category", "name"],
      render: (name) => name || <span className="text-gray-400">—</span>,
    },
    {
      title: t("admin.column.tags"),
      dataIndex: "tags",
      render: (tags = []) => (
        <div className="flex flex-wrap gap-1 max-w-[180px]">
          {tags.slice(0, 3).map((tag) => (
            <Tag key={tag.id} className="m-0">
              #{tag.name}
            </Tag>
          ))}
          {tags.length > 3 && <span className="text-xs text-gray-400">+{tags.length - 3}</span>}
        </div>
      ),
    },
    {
      title: t("admin.column.status"),
      dataIndex: "status",
      sorter: true,
      render: (status, post) => (
        <div>
          <Tag color={POST_STATUS[status]?.color}>{POST_STATUS[status]?.label || status}</Tag>
          {status === "SCHEDULED" && (
            <p className="text-xs text-blue-600 mt-1">{formatDate(post.publishedAt, true)}</p>
          )}
        </div>
      ),
    },
    {
      title: t("admin.column.publishedAt"),
      dataIndex: "publishedAt",
      sorter: true,
      render: (value, post) => (post.status === "SCHEDULED" ? "—" : formatDate(value, true) || "—"),
    },
    {
      title: t("admin.column.views"),
      dataIndex: "viewCount",
      sorter: true,
      align: "right",
      render: (value) => formatNumber(value),
    },
    {
      title: t("admin.column.lastModified"),
      dataIndex: "lastModifiedAt",
      sorter: true,
      defaultSortOrder: "descend",
      render: (value) => formatDate(value, true),
    },
    {
      title: "",
      key: "actions",
      fixed: "right",
      width: tab === "TRASH" ? 190 : 120,
      render: (_, post) =>
        tab === "TRASH" ? (
          <div className="flex gap-2">
            <Button size="small" onClick={() => runAction(() => restorePost(post.id), t("admin.toast.restored"))}>
              {t("admin.action.restore")}
            </Button>
            <Popconfirm
              title={t("admin.deleteForever.title")}
              description={t("admin.deleteForever.description")}
              okText={t("admin.deleteForever.ok")}
              okButtonProps={{ danger: true }}
              cancelText={t("common:action.cancel")}
              onConfirm={() => runAction(() => deletePostPermanently(post.id), t("admin.toast.deletedForever"))}
            >
              <Button size="small" danger>
                {t("common:action.delete")}
              </Button>
            </Popconfirm>
          </div>
        ) : (
          <div className="flex items-center gap-1">
            <Tooltip title={t("common:action.edit")}>
              <Button size="small" type="text" icon={<Pencil size={15} />} onClick={() => navigate(`/admin/posts/${post.id}/edit`)} />
            </Tooltip>
            <Tooltip title={post.status === "PUBLISHED" ? t("admin.action.viewOnSite") : t("admin.action.notPublished")}>
              <Button
                size="small"
                type="text"
                icon={<Eye size={15} />}
                disabled={post.status !== "PUBLISHED"}
                onClick={() => window.open(`/blog/${post.slug}`, "_blank")}
              />
            </Tooltip>
            <Dropdown
              trigger={["click"]}
              menu={{ items: actionItems(post), onClick: ({ key }) => onActionClick(post, key) }}
            >
              <Button size="small" type="text" icon={<MoreHorizontal size={15} />} />
            </Dropdown>
          </div>
        ),
    },
  ];

  const handleTableChange = (nextPagination, _filters, sorter) => {
    const nextSort = sorter?.order
      ? { sortedBy: sorter.field?.toString() || "lastModifiedAt", sortDirection: sorter.order === "ascend" ? "asc" : "desc" }
      : { sortedBy: "lastModifiedAt", sortDirection: "desc" };
    if (nextSort.sortedBy !== sort.sortedBy || nextSort.sortDirection !== sort.sortDirection) {
      setSort(nextSort);
    } else {
      fetchPosts(nextPagination.current, nextPagination.pageSize);
    }
  };

  return (
    <LayoutAdmin>
      <div className="flex-1 overflow-auto relative z-10">
        <HeaderAdmin title={t("admin.title")} />
        <main className="max-w-7xl mx-auto py-6 px-4 lg:px-8">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div className="flex flex-wrap gap-1 bg-white rounded-lg p-1 shadow-sm border border-gray-200">
                {TABS.map((item) => (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => setTab(item.key)}
                    className={`px-3 py-1.5 rounded-md text-sm transition ${
                      tab === item.key ? "bg-[#ff7f00] text-white" : "text-gray-600 hover:bg-gray-100"
                    }`}
                  >
                    {t(item.labelKey)}
                  </button>
                ))}
              </div>
              <div className="flex gap-2">
                <Button icon={<Tags size={16} />} onClick={() => setTaxonomyOpen(true)}>
                  {t("admin.taxonomyButton")}
                </Button>
                <Button icon={<FileSpreadsheet size={16} />} onClick={() => exportPostsToExcel(posts)}>
                  {t("common:action.exportExcel")}
                </Button>
                <Button
                  type="primary"
                  icon={<Plus size={16} />}
                  style={{ background: "#ff7f00" }}
                  onClick={() => navigate("/admin/posts/new")}
                >
                  {t("admin.newPost")}
                </Button>
              </div>
            </div>

            <div className="flex flex-wrap gap-3 mb-4 bg-white p-4 rounded-lg shadow-sm border border-gray-200">
              <Input.Search
                placeholder={t("admin.filter.searchPlaceholder")}
                allowClear
                style={{ width: 320 }}
                value={searchInput}
                onChange={(e) => {
                  setSearchInput(e.target.value);
                  debouncedSearch(e.target.value);
                }}
              />
              <Select
                allowClear
                placeholder={t("admin.filter.category")}
                style={{ width: 180 }}
                value={categoryId}
                onChange={setCategoryId}
                options={categories.map((category) => ({ value: category.id, label: category.name }))}
              />
              <Select
                allowClear
                placeholder={t("admin.filter.featured")}
                style={{ width: 140 }}
                value={featured}
                onChange={setFeatured}
                options={[
                  { value: true, label: t("admin.filter.featuredOnly") },
                  { value: false, label: t("admin.filter.regularOnly") },
                ]}
              />
              <DatePicker.RangePicker
                value={dateRange}
                onChange={setDateRange}
                format={t("admin.filter.dateFormat")}
                placeholder={[t("admin.filter.fromDate"), t("admin.filter.toDate")]}
              />
            </div>

            <div className="bg-white rounded-lg shadow-sm border border-gray-200">
              <Table
                rowKey="id"
                loading={loading}
                columns={columns}
                dataSource={posts}
                onChange={handleTableChange}
                scroll={{ x: 1100 }}
                pagination={{
                  ...pagination,
                  showSizeChanger: true,
                  pageSizeOptions: [10, 20, 50],
                  showTotal: (total) => t("admin.total", { count: total }),
                }}
                locale={{ emptyText: tab === "TRASH" ? t("admin.emptyTrash") : t("admin.empty") }}
              />
            </div>
          </motion.div>
        </main>
      </div>

      <PostTaxonomyModal open={taxonomyOpen} onClose={() => setTaxonomyOpen(false)} onChanged={loadCategories} />
    </LayoutAdmin>
  );
};

export default PostAdminPage;
