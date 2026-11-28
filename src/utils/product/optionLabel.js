import i18n from "i18next";

// Dữ liệu mẫu dùng tên thuộc tính tiếng Anh (color/size/material) để chatbot lọc được;
// hiển thị cho người dùng thì dịch sang nhãn thân thiện.
const KNOWN = ["color", "size", "material"];

export const optionLabel = (name) => {
  const key = String(name ?? "").trim().toLowerCase();
  return KNOWN.includes(key) ? i18n.t(`product:option.${key}`) : name;
};
