// Chuẩn hoá một dòng giỏ hàng / đơn hàng cho giao diện, dùng chung cho giỏ của tài khoản (API),
// giỏ của khách chưa đăng nhập (localStorage) và trang đặt hàng.
//
// Dạng chuẩn:
// { variantId, productId, productName, imageUrl, attributes: [{ type, value }], price, quantity,
//   stock, available, sku }
import { getProductByVariantId } from "@/apis/variant";
import { getProductById } from "@/apis/product";
import { optionLabel } from "@/utils/product/optionLabel";

export const GUEST_CART_KEY = "cart";

/** [{name, value}] từ API → [{type, value}] mà CartItem / RightOrder đang hiển thị. */
export const displayAttributes = (attributes) =>
  (attributes || []).map((attr) => ({ type: optionLabel(attr.name ?? attr.type), value: attr.value }));

/** Dòng giỏ hàng trả về từ GET /carts (đã có sẵn tên, ảnh, phân loại, tồn kho). */
export const fromServerCartItem = (item) => ({
  variantId: item.variantId,
  productId: item.productId,
  productName: item.productName,
  imageUrl: item.image,
  attributes: displayAttributes(item.attributes),
  price: Number(item.price) || 0,
  quantity: item.quantity,
  stock: item.stockQuantity ?? 0,
  available: item.available !== false,
  sku: item.sku,
});

const coverImage = (product) => product?.images?.[0]?.image || "";

/**
 * Lấy lại giá, tồn kho, phân loại hiện tại cho các dòng chỉ biết variantId + quantity
 * (giỏ của khách chưa đăng nhập, danh sách "Mua ngay"). Dòng có phân loại đã bị xoá thì bỏ đi.
 */
export const refreshItems = async (items) => {
  const variants = await Promise.all(
    items.map((item) =>
      getProductByVariantId(item.variantId)
        .then((res) => res.data)
        .catch(() => null),
    ),
  );
  const productIds = [...new Set(variants.filter(Boolean).map((variant) => variant.productId))];
  const products = new Map(
    await Promise.all(
      productIds.map((id) =>
        getProductById(id)
          .then((res) => [id, res.data])
          .catch(() => [id, null]),
      ),
    ),
  );

  return items
    .map((item, index) => {
      const variant = variants[index];
      if (!variant) return null;
      const product = products.get(variant.productId);
      const stock = variant.stockQuantity ?? 0;
      return {
        ...item,
        variantId: variant.id,
        productId: variant.productId,
        productName: product?.name || item.productName,
        imageUrl: variant.image || coverImage(product) || item.imageUrl,
        attributes: displayAttributes(variant.variantAttributes),
        price: Number(variant.price) || 0,
        quantity: Math.max(1, Number(item.quantity) || 1),
        stock,
        available: variant.isActive !== false && product?.isActive !== false && stock > 0,
        sku: variant.sku,
      };
    })
    .filter(Boolean);
};

export const readGuestCart = () => {
  try {
    return JSON.parse(localStorage.getItem(GUEST_CART_KEY)) || [];
  } catch {
    return [];
  }
};

export const writeGuestCart = (items) =>
  localStorage.setItem(
    GUEST_CART_KEY,
    JSON.stringify(
      items.map(({ variantId, productId, productName, imageUrl, attributes, price, quantity, stock }) => ({
        variantId,
        productId,
        productName,
        imageUrl,
        attributes,
        price,
        quantity,
        stock,
      })),
    ),
  );
