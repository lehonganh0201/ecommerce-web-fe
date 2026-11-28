/* eslint-disable */
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { formatCurrency } from "@/i18n/format";
import { useTranslation } from "react-i18next";
import { FaRegHeart, FaHeart } from "react-icons/fa";
import "./ProductItem.scss";
import { getProductById } from "@/apis/product";
import axios from "axios";
import { toast } from "react-toastify";
import { addToCart } from "@/apis/cart";
import { useDispatch, useSelector } from "react-redux";
import { setQuantityOfCart } from "@/store/orderSlice";
import { color } from "framer-motion";

const ProductItem = ({ product }) => {
  const { t } = useTranslation("product");
  const [indexImage, setIndexImage] = useState(0);
  const navigate = useNavigate();
  const [isFetching, setIsFetching] = useState(false);
  const [likeProducts, setLikeProducts] = useState(
    JSON.parse(localStorage.getItem("likeProducts")) || []
  );

  const dispatch = useDispatch();
  const quantityOfCart = useSelector((state) => state.order.quantityOfCart);

  useEffect(() => {
    setLikeProducts(JSON.parse(localStorage.getItem("likeProducts")) || []);
  }, [isFetching]);

  const isLiked = (product) => {
    return likeProducts.some((item) => item.id === product.id);
  };

  const handleLike = (product) => {
    setIsFetching(!isFetching);
    const isLike = isLiked(product);

    if (isLike) {
      const updatedLikeProducts = likeProducts.filter(
        (item) => item.id !== product.id
      );
      localStorage.setItem("likeProducts", JSON.stringify(updatedLikeProducts));
      toast.info(t("detail.removedFromWishlist"));
    } else {
      const updatedLikeProducts = [...likeProducts, product];
      localStorage.setItem("likeProducts", JSON.stringify(updatedLikeProducts));
      toast.success(t("detail.addedToWishlist"));
    }
  };

  const handleClickAddToCart = async (e) => {
    e.stopPropagation();

    const accessToken = localStorage.getItem("accessToken");
    const quantityToAdd = 1;
    const selectedVariant = product.variants?.[0] || product;

    if (!selectedVariant) {
      toast.error(t("detail.variantNotFound"));
      return;
    }

    try {
      if (accessToken) {
        const data = {
          variantId: selectedVariant.id || selectedVariant._id,
          quantity: quantityToAdd,
        };

        await addToCart(data);
        dispatch(setQuantityOfCart(quantityOfCart + quantityToAdd));
        toast.success(t("detail.addToCartSuccess"));
      } else {
        const productCart = {
          id: product.id,
          productName: product.name,
          imageUrl:
            selectedVariant.imageUrl ||
            selectedVariant.images?.[0]?.image ||
            product.images?.[0]?.image,
          variantId: selectedVariant.id || selectedVariant._id,
          quantity: quantityToAdd,
          price: selectedVariant.price || product.basePrice,
          stock: selectedVariant.stock || selectedVariant.stockQuantity,
          addedAt: new Date().toISOString(),
        };

        let localCart = JSON.parse(localStorage.getItem("cart")) || [];
        const existingIndex = localCart.findIndex(
          (item) => item.variantId === productCart.variantId
        );

        if (existingIndex > -1) {
          localCart[existingIndex].quantity += productCart.quantity;
        } else {
          localCart.push(productCart);
        }

        localStorage.setItem("cart", JSON.stringify(localCart));
        const totalQuantity = localCart.reduce(
          (sum, item) => sum + item.quantity,
          0
        );
        dispatch(setQuantityOfCart(totalQuantity));

        toast.success(t("detail.addToCartSuccess"));
      }
    } catch (error) {
      console.error("Error adding product to cart:", error);
      if (axios.isAxiosError(error) && error.response?.status === 401) {
        toast.error(t("error.sessionExpired"));
        navigate("/auth");
      } else {
        toast.error(t("detail.addToCartError"));
      }
    }
  };

  console.log("Test detial product 123131 321 2131  : ", product);

  return (
    <div
      onClick={() => navigate(`/product/${product.id}`)}
      className="product-item"
    >
      <div
        className={`product-item_following ${isLiked(product) ? "active" : ""}`}
        onClick={(e) => e.stopPropagation()}
      >
        {isLiked(product) ? (
          <FaHeart color="red" onClick={() => handleLike(product)} />
        ) : (
          <FaRegHeart color="#555" onClick={() => handleLike(product)} />
        )}
      </div>

      <div className="product-item_img">
        {product.images?.length > indexImage && (
          <img src={product.images[indexImage].image} alt={product.name} />
        )}
      </div>

      <button
        className="product-item_add-to-card"
        onClick={(e) => handleClickAddToCart(e)}
      >
        {t("detail.addToCart")}
      </button>

      <div className="product-item_img-list">
        {product.images?.map((image, index) => (
          <div
            onMouseEnter={() => setIndexImage(index)}
            key={index}
            className={`product-item_img-list-item ${
              index === indexImage ? "active" : ""
            }`}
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
          <span>{t("detail.stock", { stock: product.stock })}</span>
        </div>
        <p className="product-item_price-fake">
          {formatCurrency(product.basePrice)}
        </p>
      </div>

      {/* <div className="product-info">
        <p className="product-title">{product.name}</p>

        <div className="product-meta">
          <span>Đã bán: {product.totalSold}</span>
          <span> - </span>
          <span>Tồn kho: {product.stock}</span>
        </div>

        <div className="product-price">{formatNumber(product.basePrice)} đ</div>
      </div> */}
    </div>
  );
};

export default ProductItem;
