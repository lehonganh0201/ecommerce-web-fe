import { t } from "@/i18n/format";

// Ô danh mục cố định trên giao diện: nhãn dịch qua getter để luôn theo ngôn ngữ hiện tại
const categoryTile = (image, key) => ({
  image,
  get title() {
    return t(`product:categoryTile.${key}`);
  },
});

export const listCategory = [
  categoryTile(
    "https://bizweb.dktcdn.net/100/534/571/themes/972900/assets/image_cate_1.png?1741622097223",
    "womenTops"
  ),
  categoryTile(
    "https://bizweb.dktcdn.net/100/534/571/themes/972900/assets/image_cate_2.png?1741622097223",
    "dresses"
  ),
  categoryTile(
    "https://bizweb.dktcdn.net/100/534/571/themes/972900/assets/image_cate_3.png?1741622097223",
    "menTops"
  ),
  categoryTile(
    "https://bizweb.dktcdn.net/100/534/571/themes/972900/assets/image_cate_4.png?1741622097223",
    "shirts"
  ),
  categoryTile(
    "https://bizweb.dktcdn.net/100/534/571/themes/972900/assets/image_cate_5.png?1741622097223",
    "pants"
  ),
  categoryTile(
    "https://bizweb.dktcdn.net/100/534/571/themes/972900/assets/image_cate_6.png?1741622097223",
    "jackets"
  ),
  categoryTile(
    "https://bizweb.dktcdn.net/100/534/571/themes/972900/assets/image_cate_7.png?1741622097223",
    "footwear"
  ),
  categoryTile(
    "https://bizweb.dktcdn.net/100/534/571/themes/972900/assets/image_cate_8.png?1741622097223",
    "accessories"
  ),
];

export const fakeProducts = [
  {
    name: "Áo khoác da lộn nam 2 lớp", // i18n-ignore: dữ liệu sản phẩm mẫu
    image: [
      "https://bizweb.dktcdn.net/thumb/large/100/534/571/products/sp3-2-c140d0a9-b56c-4166-8f5b-3da0c917eba6.jpg?v=1731513403483",
      "https://bizweb.dktcdn.net/thumb/large/100/534/571/products/sp3-5-77cd757d-c5cb-4c38-afa9-ccd0c42b16d5.jpg?v=1731513403483",
    ],
    discount: 7,
    price: 2000000,
    count: 119,
  },
  {
    name: "Áo polo nam phối màu ND008", // i18n-ignore: dữ liệu sản phẩm mẫu
    image: [
      "https://bizweb.dktcdn.net/thumb/large/100/534/571/products/sp8-2-b6da4946-d566-436c-bb78-02b179755959.jpg?v=1731320140383",
      "https://bizweb.dktcdn.net/thumb/large/100/534/571/products/sp8-5-05c1c474-ce3f-4eec-963e-23a6751e0953.jpg?v=1731320140383",
    ],
    discount: 25,
    price: 600000,
    count: 148,
  },
  {
    name: "Váy liền nữ dáng dài, phối màu", // i18n-ignore: dữ liệu sản phẩm mẫu
    image: [
      "https://bizweb.dktcdn.net/thumb/large/100/534/571/products/sp15.jpg?v=1731125521717",
    ],
    discount: 28,
    price: 868000,
    count: 98,
  },
  {
    name: "Áo nỉ nữ phối lá cổ dáng relax", // i18n-ignore: dữ liệu sản phẩm mẫu
    image: [
      "https://bizweb.dktcdn.net/thumb/large/100/534/571/products/sp10-2.jpg?v=1731125371523",
    ],
    discount: 17,
    price: 686000,
    count: 108,
  },
  {
    name: "Áo khoác da lộn nam 2 lớp", // i18n-ignore: dữ liệu sản phẩm mẫu
    image: [
      "https://bizweb.dktcdn.net/thumb/large/100/534/571/products/sp3-2-c140d0a9-b56c-4166-8f5b-3da0c917eba6.jpg?v=1731513403483",
      "https://bizweb.dktcdn.net/thumb/large/100/534/571/products/sp3-5-77cd757d-c5cb-4c38-afa9-ccd0c42b16d5.jpg?v=1731513403483",
    ],
    discount: 7,
    price: 2000000,
    count: 119,
  },
  {
    name: "Áo polo nam phối màu ND008", // i18n-ignore: dữ liệu sản phẩm mẫu
    image: [
      "https://bizweb.dktcdn.net/thumb/large/100/534/571/products/sp8-2-b6da4946-d566-436c-bb78-02b179755959.jpg?v=1731320140383",
      "https://bizweb.dktcdn.net/thumb/large/100/534/571/products/sp8-5-05c1c474-ce3f-4eec-963e-23a6751e0953.jpg?v=1731320140383",
    ],
    discount: 25,
    price: 600000,
    count: 148,
  },
  {
    name: "Váy liền nữ dáng dài, phối màu", // i18n-ignore: dữ liệu sản phẩm mẫu
    image: [
      "https://bizweb.dktcdn.net/thumb/large/100/534/571/products/sp15.jpg?v=1731125521717",
    ],
    discount: 28,
    price: 868000,
    count: 98,
  },
  {
    name: "Áo nỉ nữ phối lá cổ dáng relax", // i18n-ignore: dữ liệu sản phẩm mẫu
    image: [
      "https://bizweb.dktcdn.net/thumb/large/100/534/571/products/sp10-2.jpg?v=1731125371523",
    ],
    discount: 17,
    price: 686000,
    count: 108,
  },
  {
    name: "Áo khoác da lộn nam 2 lớp", // i18n-ignore: dữ liệu sản phẩm mẫu
    image: [
      "https://bizweb.dktcdn.net/thumb/large/100/534/571/products/sp3-2-c140d0a9-b56c-4166-8f5b-3da0c917eba6.jpg?v=1731513403483",
      "https://bizweb.dktcdn.net/thumb/large/100/534/571/products/sp3-5-77cd757d-c5cb-4c38-afa9-ccd0c42b16d5.jpg?v=1731513403483",
    ],
    discount: 7,
    price: 2000000,
    count: 119,
  },
  {
    name: "Áo polo nam phối màu ND008", // i18n-ignore: dữ liệu sản phẩm mẫu
    image: [
      "https://bizweb.dktcdn.net/thumb/large/100/534/571/products/sp8-2-b6da4946-d566-436c-bb78-02b179755959.jpg?v=1731320140383",
      "https://bizweb.dktcdn.net/thumb/large/100/534/571/products/sp8-5-05c1c474-ce3f-4eec-963e-23a6751e0953.jpg?v=1731320140383",
    ],
    discount: 25,
    price: 600000,
    count: 148,
  },
  {
    name: "Váy liền nữ dáng dài, phối màu", // i18n-ignore: dữ liệu sản phẩm mẫu
    image: [
      "https://bizweb.dktcdn.net/thumb/large/100/534/571/products/sp15.jpg?v=1731125521717",
    ],
    discount: 28,
    price: 868000,
    count: 98,
  },
  {
    name: "Áo nỉ nữ phối lá cổ dáng relax", // i18n-ignore: dữ liệu sản phẩm mẫu
    image: [
      "https://bizweb.dktcdn.net/thumb/large/100/534/571/products/sp10-2.jpg?v=1731125371523",
    ],
    discount: 17,
    price: 686000,
    count: 108,
  },
  {
    name: "Áo khoác da lộn nam 2 lớp", // i18n-ignore: dữ liệu sản phẩm mẫu
    image: [
      "https://bizweb.dktcdn.net/thumb/large/100/534/571/products/sp3-2-c140d0a9-b56c-4166-8f5b-3da0c917eba6.jpg?v=1731513403483",
      "https://bizweb.dktcdn.net/thumb/large/100/534/571/products/sp3-5-77cd757d-c5cb-4c38-afa9-ccd0c42b16d5.jpg?v=1731513403483",
    ],
    discount: 7,
    price: 2000000,
    count: 119,
  },
  {
    name: "Áo polo nam phối màu ND008", // i18n-ignore: dữ liệu sản phẩm mẫu
    image: [
      "https://bizweb.dktcdn.net/thumb/large/100/534/571/products/sp8-2-b6da4946-d566-436c-bb78-02b179755959.jpg?v=1731320140383",
      "https://bizweb.dktcdn.net/thumb/large/100/534/571/products/sp8-5-05c1c474-ce3f-4eec-963e-23a6751e0953.jpg?v=1731320140383",
    ],
    discount: 25,
    price: 600000,
    count: 148,
  },
  {
    name: "Váy liền nữ dáng dài, phối màu", // i18n-ignore: dữ liệu sản phẩm mẫu
    image: [
      "https://bizweb.dktcdn.net/thumb/large/100/534/571/products/sp15.jpg?v=1731125521717",
    ],
    discount: 28,
    price: 868000,
    count: 98,
  },
  {
    name: "Áo nỉ nữ phối lá cổ dáng relax", // i18n-ignore: dữ liệu sản phẩm mẫu
    image: [
      "https://bizweb.dktcdn.net/thumb/large/100/534/571/products/sp10-2.jpg?v=1731125371523",
    ],
    discount: 17,
    price: 686000,
    count: 108,
  },
];