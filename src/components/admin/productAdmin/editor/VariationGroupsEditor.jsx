import React, { useEffect, useState } from "react";
import { AutoComplete, Button, Input } from "antd";
import { Plus, Trash2, X } from "lucide-react";
import { useTranslation } from "react-i18next";
import { getDistinctAttributeNames, getDistinctAttributeValuesByName } from "@/apis/attribute";
import OptionValueImage from "./OptionValueImage";
import { MAX_GROUP_NAME, MAX_GROUPS, MAX_VALUE, MAX_VALUES, newGroup, normalize, uid } from "@/utils/product/variantMatrix";
import { optionLabel } from "@/utils/product/optionLabel";

/** Luôn có một ô trống ở cuối để gõ giá trị mới (như Shopee). Ô trống ở giữa được bỏ qua khi lưu. */
const withPlaceholder = (values) => {
  const last = values[values.length - 1];
  if (values.length < MAX_VALUES && (!last || normalize(last.value) !== "")) {
    return [...values, { key: uid("v"), value: "", image: null }];
  }
  return values;
};

const FieldError = ({ message }) => (message ? <p className="text-xs text-red-500 mt-1">{message}</p> : null);

/**
 * Sửa tối đa 2 nhóm phân loại. Nhóm 1 cho phép gắn ảnh cho từng giá trị.
 * groups: [{ key, name, values: [{ key, value, image }] }]
 */
const VariationGroupsEditor = ({ groups, onChange, errors, tr }) => {
  const { t } = useTranslation("adminProduct");
  const [nameOptions, setNameOptions] = useState([]);
  const [valueOptions, setValueOptions] = useState({});

  useEffect(() => {
    getDistinctAttributeNames()
      .then((res) => setNameOptions((res?.data || []).map((name) => ({ value: name, label: optionLabel(name) }))))
      .catch(() => setNameOptions([]));
  }, []);

  const loadValues = (groupName) => {
    const name = normalize(groupName);
    if (!name || valueOptions[name]) return;
    getDistinctAttributeValuesByName(name)
      .then((res) => setValueOptions((prev) => ({ ...prev, [name]: (res?.data || []).map((value) => ({ value })) })))
      .catch(() => setValueOptions((prev) => ({ ...prev, [name]: [] })));
  };

  const updateGroup = (groupKey, patch) =>
    onChange(groups.map((group) => (group.key === groupKey ? { ...group, ...patch } : group)));

  const updateValue = (group, valueKey, patch) =>
    updateGroup(group.key, {
      values: withPlaceholder(group.values.map((value) => (value.key === valueKey ? { ...value, ...patch } : value))),
    });

  const removeValue = (group, valueKey) =>
    updateGroup(group.key, { values: withPlaceholder(group.values.filter((value) => value.key !== valueKey)) });

  const removeGroup = (groupKey) => onChange(groups.filter((group) => group.key !== groupKey));

  return (
    <div className="space-y-4">
      {groups.map((group, groupIndex) => {
        const suggestions = (valueOptions[normalize(group.name)] || []).filter(
          (option) => !group.values.some((value) => normalize(value.value).toLowerCase() === option.value.toLowerCase()),
        );
        return (
          <div key={group.key} className="rounded-lg bg-gray-50 border border-gray-200 p-4 relative">
            <button
              type="button"
              onClick={() => removeGroup(group.key)}
              className="absolute top-3 right-3 text-gray-400 hover:text-red-500 cursor-pointer"
              aria-label={t("editor.groups.removeGroup")}
              title={t("editor.groups.removeGroup")}
            >
              <X size={18} />
            </button>

            <div className="grid grid-cols-1 md:grid-cols-[140px_1fr] gap-3 items-start pr-6">
              <label className="text-sm text-gray-600 md:pt-1.5">{t("editor.groups.groupLabel", { index: groupIndex + 1 })}</label>
              <div className="max-w-sm">
                <AutoComplete
                  value={group.name}
                  options={nameOptions}
                  onChange={(name) => updateGroup(group.key, { name })}
                  onBlur={() => loadValues(group.name)}
                  onSelect={(name) => loadValues(name)}
                  filterOption={(input, option) => option.value.toLowerCase().includes(input.toLowerCase())}
                  style={{ width: "100%" }}
                >
                  <Input
                    maxLength={MAX_GROUP_NAME}
                    showCount
                    placeholder={t("editor.groups.groupPlaceholder")}
                    status={errors[`group.${group.key}.name`] ? "error" : undefined}
                  />
                </AutoComplete>
                <FieldError message={tr(errors[`group.${group.key}.name`])} />
              </div>

              <label className="text-sm text-gray-600 md:pt-1.5">{t("editor.groups.valuesLabel")}</label>
              <div>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-2">
                  {group.values.map((value, valueIndex) => {
                        const isPlaceholder = valueIndex === group.values.length - 1 && normalize(value.value) === "";
                        const error = errors[`value.${value.key}`];
                        return (
                          <div key={value.key}>
                            <div className="flex items-center gap-2">
                              {groupIndex === 0 && (
                                <OptionValueImage
                                  value={value.image}
                                  disabled={isPlaceholder}
                                  onChange={(image) => updateValue(group, value.key, { image })}
                                />
                              )}
                              <AutoComplete
                                value={value.value}
                                options={suggestions}
                                onFocus={() => loadValues(group.name)}
                                onChange={(text) => updateValue(group, value.key, { value: text })}
                                filterOption={(input, option) => option.value.toLowerCase().includes(input.toLowerCase())}
                                style={{ flex: 1, minWidth: 0 }}
                              >
                                <Input
                                  maxLength={MAX_VALUE}
                                  placeholder={
                                    isPlaceholder
                                      ? t(groupIndex === 0 ? "editor.groups.valuePlaceholder1" : "editor.groups.valuePlaceholder2")
                                      : undefined
                                  }
                                  status={error ? "error" : undefined}
                                />
                              </AutoComplete>
                              <button
                                type="button"
                                onClick={() => removeValue(group, value.key)}
                                disabled={isPlaceholder}
                                className="text-gray-400 hover:text-red-500 cursor-pointer disabled:invisible"
                                aria-label={t("editor.groups.removeValue")}
                                title={t("editor.groups.removeValue")}
                              >
                                <Trash2 size={16} />
                              </button>
                            </div>
                            <FieldError message={tr(error)} />
                          </div>
                        );
                      })}
                </div>
                <FieldError message={tr(errors[`group.${group.key}.values`])} />
                {groupIndex === 0 && <p className="text-xs text-gray-400 mt-2">{t("editor.groups.imageHint")}</p>}
              </div>
            </div>
          </div>
        );
      })}

      {groups.length < MAX_GROUPS && (
        <Button
          icon={<Plus size={16} />}
          onClick={() => onChange([...groups, newGroup()])}
          className="!border-dashed"
          block
        >
          {groups.length === 0 ? t("editor.groups.addFirst") : t("editor.groups.addSecond")}
        </Button>
      )}
      <FieldError message={tr(errors.groups)} />
    </div>
  );
};

export default VariationGroupsEditor;
