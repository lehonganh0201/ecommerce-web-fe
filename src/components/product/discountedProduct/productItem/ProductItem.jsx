import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { formatCurrency } from "@/i18n/format";
import { useTranslation } from "react-i18next";
import { FaRegHeart, FaHeart } from "react-icons/fa";
import "./ProductItem.scss";
import axios from "axios";
import toast from "react-hot-toast";
import { addToCart } from "@/apis/cart";
import { getVariantsByProductId } from "@/apis/variant";
import { useDispatch, useSelector } from "react-redux";
import { setQuantityOfCart } from "@/store/orderSlice";
import { readGuestCart, writeGuestCart } from "@/utils/product/cartItems";

const LIKE_KEY = "likeProducts";
const readLikes = () => JSON.parse(localStorage.getItem(LIKE_KEY)) || [];

/**
 * Thẻ sản phẩm. Sản phẩm nhiều phân loại thì "Thêm vào giỏ" chuyển sang trang chi tiết để khách chọn
 * (giống Shopee); sản phẩm không phân loại thì thêm luôn phân loại duy nhất.
 * onLikeChange(product, liked): trang Yêu thích dùng để bỏ thẻ ngay khi bỏ thích.
 */
const ProductItem = ({ product, onLikeChange }) => {
  const { t } = useTranslation("product");
  const [indexImage, setIndexImage] = useState(0);
  const navigate = useNavigate();
  const [likeProducts, setLikeProducts] = useState(readLikes);
  const [adding, setAdding] = useState(false);

  const dispatch = useDispatch();
  const quantityOfCart = useSelector((state) => state.order.quantityOfCart);

  const hasOptions = product.options?.length > 0;
  const outOfStock = (product.stock ?? 0) <= 0;
  const price = product.minPrice ?? product.basePrice;

  useEffect(() => {
    // Đồng bộ khi thẻ khác (hoặc tab khác) đổi danh sách yêu thích.
    const sync = () => setLikeProducts(readLikes());
    window.addEventListener("storage", sync);
    window.addEventListener("likeProductsChanged", sync);
    return () => {
      window.removeEventListener("storage", sync);
      window.removeEventListener("likeProductsChanged", sync);
    };
  }, []);

  const isLiked = likeProducts.some((item) => item.id === product.id);

  const handleLike = () => {
    const current = readLikes();
    const liked = current.some((item) => item.id === product.id);
    const updated = liked ? current.filter((item) => item.id !== product.id) : [...current, product];
    localStorage.setItem(LIKE_KEY, JSON.stringify(updated));
    setLikeProducts(updated);
    window.dispatchEvent(new Event("likeProductsChanged"));
    if (liked) toast(t("detail.removedFromWishlist"), { icon: "ℹ️" });
    else toast.success(t("detail.addedToWishlist"));
    onLikeChange?.(product, !liked);
  };

  const handleClickAddToCart = async (e) => {
    e.stopPropagation();
    if (outOfStock || adding) return;

    if (hasOptions) {
      toast(t("item.selectVariantFirst"), { icon: "ℹ️" });
      navigate(`/product/${product.id}`);
      return;
    }

    setAdding(true);
    try {
      const res = await getVariantsByProductId(product.id);
      const variant = (res.data || []).find((v) => v.stockQuantity > 0);
      if (!variant) {
        toast.error(t("item.outOfStock"));
        return;
      }

      if (localStorage.getItem("accessToken")) {
        const cart = await addToCart({ variantId: variant.id, quantity: 1 });
        // Header đếm số dòng trong giỏ khi đã đăng nhập.
        dispatch(setQuantityOfCart(cart?.data?.items?.length ?? quantityOfCart + 1));
      } else {
        const localCart = readGuestCart();
        const existing = localCart.find((item) => item.variantId === variant.id);
        if (existing) {
          existing.quantity = Math.min(existing.quantity + 1, variant.stockQuantity);
        } else {
          localCart.push({
            variantId: variant.id,
            productId: product.id,
            productName: product.name,
            imageUrl: variant.image || product.images?.[0]?.image,
            attributes: [],
            price: variant.price,
            quantity: 1,
            stock: variant.stockQuantity,
          });
        }
        writeGuestCart(localCart);
        dispatch(setQuantityOfCart(localCart.reduce((sum, item) => sum + item.quantity, 0)));
      }
      toast.success(t("detail.addToCartSuccess"));
    } catch (error) {
      console.error("Error adding product to cart:", error);
      if (error?.status === 401 || (axios.isAxiosError(error) && error.response?.status === 401)) {
        toast.error(t("error.sessionExpired"));
        navigate("/auth");
      } else {
        const reason = typeof error?.errors === "string" ? error.errors : null;
        toast.error(reason || t("detail.addToCartError"));
      }
    } finally {
      setAdding(false);
    }
  };

  return (
    <div onClick={() => navigate(`/product/${product.id}`)} className={`product-item ${outOfStock ? "product-item--out" : ""}`}>
      <div className={`product-item_following ${isLiked ? "active" : ""}`} onClick={(e) => e.stopPropagation()}>
        {isLiked ? <FaHeart color="red" onClick={handleLike} /> : <FaRegHeart color="#555" onClick={handleLike} />}
      </div>

      <div className="product-item_img">
        {product.images?.length > indexImage && <img src={product.images[indexImage].image} alt={product.name} />}
        {outOfStock && <span className="product-item_badge">{t("item.outOfStock")}</span>}
      </div>

      <button
        className="product-item_add-to-card"
        onClick={handleClickAddToCart}
        disabled={outOfStock || adding}
      >
        {outOfStock ? t("item.outOfStock") : t("detail.addToCart")}
      </button>

      <div className="product-item_img-list">
        {product.images?.map((image, index) => (
          <div
            onMouseEnter={() => setIndexImage(index)}
            key={index}
            className={`product-item_img-list-item ${index === indexImage ? "active" : ""}`}
          >
            <img src={image.image} alt={product.name} />
          </div>
        ))}
      </div>

      <p className="product-item_name">{product.name}</p>

      <div className="product-item_price">
        <div className="product-meta">
          <span>{t("item.sold", { count: product.totalSold })}</span>
          <span> - </span>
          <span>{t("detail.stock", { stock: product.stock ?? 0 })}</span>
        </div>
        <p className="product-item_price-fake">{formatCurrency(price)}</p>
      </div>
    </div>
  );
};

export default ProductItem;
