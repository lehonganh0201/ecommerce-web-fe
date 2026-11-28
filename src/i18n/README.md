# Đa ngôn ngữ (vi / en)

Thư viện: `i18next` + `react-i18next`. Mặc định và dự phòng là tiếng Việt. Lựa chọn của người dùng lưu ở `localStorage["lang"]`.

## Cấu trúc

```
src/i18n/
  index.js            khởi tạo i18next, tự nạp mọi file locales/<lang>/<ns>.json
  format.js           formatNumber, formatCurrency, formatDate, t (dùng ngoài component)
  userLanguage.js     đồng bộ ngôn ngữ giao diện với users.language của tài khoản (đổi ngôn ngữ, sau đăng nhập)
  locales/vi/<ns>.json
  locales/en/<ns>.json
```

Mỗi file JSON là một **namespace**. Thêm namespace: tạo cặp `vi/<ns>.json` + `en/<ns>.json`, không cần đăng ký ở đâu.
`common` là namespace mặc định (nút bấm, trạng thái, thông báo chung). Xem `locales/vi/common.json` trước khi thêm key mới để tránh trùng.

## Cách dùng

Trong component:

```jsx
import { useTranslation } from "react-i18next";

const { t } = useTranslation("product");   // namespace chính của file
t("detail.addToCart")                      // product:detail.addToCart
t("common:action.save")                    // key của namespace khác
t("detail.stock", { count: 3 })            // biến: "Còn {{count}} sản phẩm"
```

Ngoài component (file `.js` thuần: api, schema yup, hằng số):

```js
import { t } from "@/i18n/format";
toast.error(t("order:toast.createFailed"));                 // gọi lúc chạy, KHÔNG gọi lúc nạp module
Yup.string().required(() => t("auth:validation.required"))  // yup nhận message là hàm
```

Hằng số có nhãn (danh sách trạng thái, menu...): dùng getter để nhãn luôn theo ngôn ngữ hiện tại, file dùng hằng số không cần sửa:

```js
const status = (key, color) => ({ color, get label() { return i18n.t(`order:status.${key}`); } });
```

Định dạng số/tiền/ngày theo ngôn ngữ: `formatNumber`, `formatCurrency`, `formatDate` trong `@/i18n/format`
(không viết cứng `toLocaleString("vi-VN")`). Giá luôn là VND.

## Quy ước key

- camelCase, nhóm theo màn hình/khu vực: `list.title`, `form.name`, `toast.createSuccess`, `validation.nameRequired`.
- Câu có biến dùng `{{tên}}`, không ghép chuỗi: `"Còn {{count}} sản phẩm"` thay vì `"Còn " + n + " sản phẩm"`.
- Số nhiều: tiếng Anh dùng `key_one` / `key_other`; tiếng Việt chỉ cần `key_other`.
- Không dịch: comment, `console.*`, dữ liệu từ backend/database (tên sản phẩm, danh mục, bài viết), tên riêng, dữ liệu địa danh.
  Dòng cố ý giữ tiếng Việt thì thêm comment `// i18n-ignore`.
- Thông báo lỗi trả về từ backend đã được dịch theo header `Accept-Language` (axios tự gửi), hiển thị nguyên văn.

## Kiểm tra

```bash
node scripts/check-i18n.mjs              # toàn bộ src
node scripts/check-i18n.mjs src/pages    # chỉ một thư mục
```

Báo lỗi khi: thiếu file/key giữa vi và en, bản en còn chữ Việt, `t("...")` dùng key không tồn tại, còn chữ Việt viết cứng trong code.
