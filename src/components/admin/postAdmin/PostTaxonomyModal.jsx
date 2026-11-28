import React, { useEffect, useState } from "react";
import { Button, Input, Modal, Popconfirm, Table, Tabs } from "antd";
import { Pencil, Plus, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import { useTranslation } from "react-i18next";
import {
  createPostCategory,
  deletePostCategory,
  deleteTag,
  getAdminPostCategories,
  searchTags,
  updatePostCategory,
  updateTag,
} from "@/apis/post";
import { getErrorMessage } from "@/utils/post/postHelpers";

const emptyCategory = { id: null, name: "", slug: "", description: "" };

const CategoryTab = ({ onChanged }) => {
  const { t } = useTranslation("post");
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [editing, setEditing] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const res = await getAdminPostCategories();
      setCategories(res.data);
    } catch (error) {
      toast.error(getErrorMessage(error, t("taxonomy.category.loadError")));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const save = async () => {
    if (!editing.name.trim()) {
      toast.error(t("taxonomy.category.nameRequired"));
      return;
    }
    try {
      const payload = { name: editing.name, slug: editing.slug || undefined, description: editing.description };
      if (editing.id) {
        await updatePostCategory(editing.id, payload);
      } else {
        await createPostCategory(payload);
      }
      toast.success(t("taxonomy.category.saveSuccess"));
      setEditing(null);
      await load();
      onChanged?.();
    } catch (error) {
      toast.error(getErrorMessage(error, t("taxonomy.category.saveError")));
    }
  };

  const remove = async (category) => {
    try {
      await deletePostCategory(category.id);
      toast.success(t("taxonomy.category.deleteSuccess"));
      await load();
      onChanged?.();
    } catch (error) {
      toast.error(getErrorMessage(error, t("taxonomy.category.deleteError")));
    }
  };

  return (
    <div>
      {editing ? (
        <div className="space-y-2 mb-4 p-3 bg-orange-50 rounded-lg">
          <Input
            placeholder={t("taxonomy.category.namePlaceholder")}
            value={editing.name}
            onChange={(e) => setEditing({ ...editing, name: e.target.value })}
          />
          <Input
            placeholder={t("taxonomy.category.slugPlaceholder")}
            value={editing.slug}
            onChange={(e) => setEditing({ ...editing, slug: e.target.value })}
          />
          <Input.TextArea
            placeholder={t("taxonomy.category.descriptionPlaceholder")}
            rows={2}
            value={editing.description || ""}
            onChange={(e) => setEditing({ ...editing, description: e.target.value })}
          />
          <div className="flex gap-2 justify-end">
            <Button onClick={() => setEditing(null)}>{t("common:action.cancel")}</Button>
            <Button type="primary" onClick={save} style={{ background: "#ff7f00" }}>
              {t("common:action.save")}
            </Button>
          </div>
        </div>
      ) : (
        <Button icon={<Plus size={14} />} className="mb-3" onClick={() => setEditing(emptyCategory)}>
          {t("taxonomy.category.add")}
        </Button>
      )}
      <Table
        rowKey="id"
        size="small"
        loading={loading}
        dataSource={categories}
        pagination={false}
        columns={[
          { title: t("taxonomy.column.name"), dataIndex: "name" },
          { title: t("taxonomy.column.slug"), dataIndex: "slug", render: (slug) => <code className="text-xs">{slug}</code> },
          { title: t("taxonomy.column.postCount"), dataIndex: "postCount", width: 80, align: "center" },
          {
            title: "",
            width: 90,
            render: (_, category) => (
              <div className="flex gap-1">
                <Button size="small" type="text" icon={<Pencil size={14} />} onClick={() => setEditing({ ...category })} />
                <Popconfirm
                  title={t("taxonomy.category.deleteConfirm")}
                  description={category.postCount > 0 ? t("taxonomy.category.deleteHasPosts") : undefined}
                  okText={t("common:action.delete")}
                  cancelText={t("common:action.cancel")}
                  onConfirm={() => remove(category)}
                >
                  <Button size="small" type="text" danger icon={<Trash2 size={14} />} />
                </Popconfirm>
              </div>
            ),
          },
        ]}
      />
    </div>
  );
};

const TagTab = () => {
  const { t } = useTranslation("post");
  const [tags, setTags] = useState([]);
  const [keyword, setKeyword] = useState("");
  const [loading, setLoading] = useState(false);
  const [editing, setEditing] = useState(null);

  const load = async (search = keyword) => {
    setLoading(true);
    try {
      const res = await searchTags(search, 50);
      setTags(res.data);
    } catch (error) {
      toast.error(getErrorMessage(error, t("taxonomy.tag.loadError")));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load("");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const rename = async () => {
    try {
      await updateTag(editing.id, editing.name);
      toast.success(t("taxonomy.tag.renameSuccess"));
      setEditing(null);
      load();
    } catch (error) {
      toast.error(getErrorMessage(error, t("taxonomy.tag.renameError")));
    }
  };

  const remove = async (tag) => {
    try {
      await deleteTag(tag.id);
      toast.success(t("taxonomy.tag.deleteSuccess"));
      load();
    } catch (error) {
      toast.error(getErrorMessage(error, t("taxonomy.tag.deleteError")));
    }
  };

  return (
    <div>
      <p className="text-sm text-gray-500 mb-3">{t("taxonomy.tag.hint")}</p>
      <Input.Search
        placeholder={t("taxonomy.tag.searchPlaceholder")}
        allowClear
        className="mb-3"
        value={keyword}
        onChange={(e) => setKeyword(e.target.value)}
        onSearch={(value) => load(value)}
      />
      <Table
        rowKey="id"
        size="small"
        loading={loading}
        dataSource={tags}
        pagination={{ pageSize: 10, size: "small" }}
        columns={[
          {
            title: t("taxonomy.column.tagName"),
            dataIndex: "name",
            render: (name, tag) =>
              editing?.id === tag.id ? (
                <Input
                  size="small"
                  autoFocus
                  value={editing.name}
                  onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                  onPressEnter={rename}
                  onBlur={() => setEditing(null)}
                />
              ) : (
                `#${name}`
              ),
          },
          { title: t("taxonomy.column.postCount"), dataIndex: "postCount", width: 80, align: "center" },
          {
            title: "",
            width: 90,
            render: (_, tag) => (
              <div className="flex gap-1">
                <Button size="small" type="text" icon={<Pencil size={14} />} onClick={() => setEditing({ ...tag })} />
                <Popconfirm
                  title={t("taxonomy.tag.deleteConfirm")}
                  description={t("taxonomy.tag.deleteDescription")}
                  okText={t("common:action.delete")}
                  cancelText={t("common:action.cancel")}
                  onConfirm={() => remove(tag)}
                >
                  <Button size="small" type="text" danger icon={<Trash2 size={14} />} />
                </Popconfirm>
              </div>
            ),
          },
        ]}
      />
    </div>
  );
};

/** Quản lý danh mục bài viết và thẻ. */
const PostTaxonomyModal = ({ open, onClose, onChanged }) => {
  const { t } = useTranslation("post");
  return (
    <Modal open={open} onCancel={onClose} footer={null} title={t("taxonomy.title")} width={720} destroyOnHidden>
      <Tabs
        items={[
          { key: "categories", label: t("taxonomy.tabCategories"), children: <CategoryTab onChanged={onChanged} /> },
          { key: "tags", label: t("taxonomy.tabTags"), children: <TagTab /> },
        ]}
      />
    </Modal>
  );
};

export default PostTaxonomyModal;
