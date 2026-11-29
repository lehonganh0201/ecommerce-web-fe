/* eslint-disable */
import React, { useEffect, useState } from "react";
import { FaRegHeart, FaHeart } from "react-icons/fa";
import { ImHeadphones } from "react-icons/im";
import { FiPackage } from "react-icons/fi";
import { FaTruck } from "react-icons/fa";
import { PiHandCoinsFill } from "react-icons/pi";
import "./RightSession.scss";
import { formatCurrency } from "@/i18n/format";
import { useTranslation } from "react-i18next";
import { addToCart } from "@/apis/cart";
import toast from "react-hot-toast";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { setOrderList, setQuantityOfCart } from "@/store/orderSlice";
import { getVariantsByProductId } from "@/apis/variant";
import { optionLabel } from "@/utils/product/optionLabel";

const ci = (value) => String(value ?? "").trim().toLowerCase();

const RightSession = ({ product, onPreviewImage }) => {
  const { t } = useTranslation("product");
  const [quantity, setQuantity] = useState(1);
  // selected[i] = giá trị đang chọn của nhóm phân loại thứ i (undefined = chưa chọn)
  const [selected, setSelected] = useState([]);
  const [missingSelection, setMissingSelection] = useState(false);
  const [variants, setVariants] = useState([]);
  const [likeProducts, setLikeProducts] = useState(
    JSON.parse(localStorage.getItem("likeProducts")) || []
  );

  useEffect(() => {
    const fetchVariants = async () => {
      const res = await getVariantsByProductId(product.id);
      setVariants(res.data || []);
    };

    setSelected([]);
    setQuantity(1);
    setMissingSelection(false);
    if (product?.id) fetchVariants();
  }, [product?.id]);

  const options = product?.options || [];
  const valueOf = (variant, option) =>
    variant.variantAttributes?.find((attr) => ci(attr.name) === ci(option.name))?.value;
  const matches = (variant, picks) =>
    options.every((option, index) => !picks[index] || ci(valueOf(variant, option)) === ci(picks[index]));

  const allSelected = options.every((_, index) => selected[index]);
  const selectedVariant =
    options.length === 0 ? variants[0] : allSelected ? variants.find((variant) => matches(variant, selected)) : undefined;

  /** Giá trị còn hàng nếu có ít nhất một variant còn kho khớp với lựa chọn hiện tại + giá trị này. */
  const isAvailable = (index, value) => {
    const picks = [...selected];
    picks[index] = value;
    return variants.some((variant) => variant.stockQuantity > 0 && matches(variant, picks));
  };

  const stock = selectedVariant ? selectedVariant.stockQuantity : product?.stock ?? 0;
  const outOfStock = selectedVariant ? selectedVariant.stockQuantity <= 0 : (product?.stock ?? 0) <= 0;

  const selectValue = (index, value) => {
    const next = [...selected];
    next[index] = ci(next[index]) === ci(value.value) ? undefined : value.value;
    setSelected(next);
    setMissingSelection(false);
    setQuantity(1);
    if (index === 0) onPreviewImage?.(next[0] ? value.image || null : null);
  };

  const priceText = () => {
    if (selectedVariant) return formatCurrency(selectedVariant.price);
    const min = product?.minPrice ?? product?.basePrice;
    const max = product?.maxPrice ?? min;
    if (min === undefined || min === null) return "";
    return Number(min) === Number(max) ? formatCurrency(min) : `${formatCurrency(min)} - ${formatCurrency(max)}`;
  };

  const variantAttributesForCart = (variant) =>
    (variant?.variantAttributes || []).map((attr) => ({ type: optionLabel(attr.name), value: attr.value }));

  /** Trả về variant đã chọn, hoặc báo cho người dùng nếu chưa chọn đủ phân loại / hết hàng. */
  const requireVariant = () => {
    if (!selectedVariant) {
      setMissingSelection(true);
      toast.error(t(options.length > 0 && !allSelected ? "detail.selectVariant" : "detail.variantNotFound"));
      return null;
    }
    if (selectedVariant.stockQuantity <= 0) {
      toast.error(t("detail.outOfStock"));
      return null;
    }
    return selectedVariant;
  };

  const dispatch = useDispatch();
  const orderListProducts = useSelector((state) => state.order.orderList || []);
  const quantityOfCart = useSelector((state) => state.order.quantityOfCart);
  const navigate = useNavigate();

  // --- Kiểm tra xem sản phẩm này đã yêu thích chưa ---
  const isLiked = likeProducts.some((item) => item.id === product.id);

  const handleLike = () => {
    let updatedLikeProducts;
    if (isLiked) {
      updatedLikeProducts = likeProducts.filter(
        (item) => item.id !== product.id
      );
      toast(t("detail.removedFromWishlist"), { icon: "ℹ️" });
    } else {
      updatedLikeProducts = [...likeProducts, product];
      toast.success(t("detail.addedToWishlist"));
    }
    setLikeProducts(updatedLikeProducts);
    localStorage.setItem("likeProducts", JSON.stringify(updatedLikeProducts));
  };

  const handleClickAddToCart = async (e, variantOverride) => {
    e?.stopPropagation();

    const selectedVariant = variantOverride || requireVariant();
    if (!selectedVariant) return false;
    const accessToken = localStorage.getItem("accessToken");
    const quantityToAdd = Math.min(Number(quantity) || 1, selectedVariant.stockQuantity);

    try {
      if (accessToken) {
        const data = {
          variantId: selectedVariant.id,
          quantity: quantityToAdd,
        };

        const cart = await addToCart(data);
        // Header đếm số dòng trong giỏ khi đã đăng nhập.
        dispatch(setQuantityOfCart(cart?.data?.items?.length ?? quantityOfCart + 1));
        toast.success(t("detail.addToCartSuccess"));
      } else {
        const productCart = {
          id: product.id,
          productName: product.name,
          imageUrl: selectedVariant.image || product.images?.[0]?.image,
          variantId: selectedVariant.id,
          quantity: quantityToAdd,
          price: selectedVariant.price,
          stock: selectedVariant.stockQuantity,
          attributes: variantAttributesForCart(selectedVariant),
          addedAt: new Date().toISOString(),
        };

        let localCart = JSON.parse(localStorage.getItem("cart")) || [];
        const existingIndex = localCart.findIndex(
          (item) => item.variantId === productCart.variantId
        );

        if (existingIndex > -1) {
          localCart[existingIndex].quantity = Math.min(
            localCart[existingIndex].quantity + productCart.quantity,
            selectedVariant.stockQuantity
          );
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
      return true;
    } catch (error) {
      console.error("Error adding product to cart:", error);
      if (error?.status === 401 || (axios.isAxiosError(error) && error.response?.status === 401)) {
        toast.error(t("error.sessionExpired"));
        navigate("/auth");
      } else {
        toast.error(t("detail.addToCartError"));
      }
      return false;
    }
  };

  const handleClickBuy = async () => {
    const selectedVariant = requireVariant();
    if (!selectedVariant) return;

    // Chỉ set sản phẩm hiện tại, không merge với giỏ hàng
    const newProduct = {
      ...product,
      variantId: selectedVariant.id,
      quantity: Math.min(Number(quantity) || 1, selectedVariant.stockQuantity),
      productName: product.name,
      price: selectedVariant.price,
      imageUrl: selectedVariant.image || product.images?.[0]?.image,
      images: product.images || [],
      attributes: variantAttributesForCart(selectedVariant),
      stock: selectedVariant.stockQuantity,
    };

    dispatch(setOrderList([newProduct]));
    const added = await handleClickAddToCart(undefined, selectedVariant);
    if (added) navigate("/order");
  };

  const benefits = [
    {
      icon: <ImHeadphones />,
      title: t("benefit.nationwideTitle"),
      desc: t("benefit.nationwideDesc"),
    },
    {
      icon: <FiPackage />,
      title: t("benefit.freeShippingTitle"),
      desc: t("benefit.byPolicy"),
    },
    {
      icon: <FaTruck />,
      title: t("benefit.returnTitle"),
      desc: t("benefit.returnDesc"),
    },
    {
      icon: <PiHandCoinsFill />,
      title: t("benefit.supportTitle"),
      desc: t("benefit.byPolicy"),
    },
  ];

  const handleSearchSimilar = () => {
    const productName = product.name || "sản phẩm"; // i18n-ignore: từ khóa tìm kiếm
    const encodedQuery = encodeURIComponent(productName);
    navigate(`/search?searchKeyword=${encodedQuery}`);
  };

  return (
    <div className="right-session">
      <div className="right-session__product-name">
        <h1>{product.name}</h1>
        <div
          className={`right-session__product-name__icons ${
            isLiked ? "liked" : ""
          }`}
          onClick={handleLike}
        >
          {isLiked ? (
            <FaHeart color="#ff4d4f" fontSize="24px" />
          ) : (
            <FaRegHeart color="#555" fontSize="24px" />
          )}
        </div>
      </div>
      <div className="right-session__price">
        <span className={`right-session__price__sale `}>{priceText()}</span>
      </div>
      {options.map((option, index) => (
        <div
          key={option.id ?? option.name}
          className={`right-session__type ${missingSelection && !selected[index] ? "right-session__type--missing" : ""}`}
        >
          <p>{optionLabel(option.name)}</p>
          <div className="right-session__type__buttons">
            {option.values.map((value) => {
              const active = ci(selected[index]) === ci(value.value);
              const available = isAvailable(index, value.value);
              return (
                <button
                  type="button"
                  key={value.id ?? value.value}
                  onClick={() => selectValue(index, value)}
                  disabled={!available && !active}
                  aria-pressed={active}
                  title={available ? undefined : t("detail.outOfStock")}
                  className={`${active ? "active" : ""} ${available ? "" : "unavailable"}`}
                >
                  {index === 0 && value.image && <img src={value.image} alt="" />}
                  {value.value}
                </button>
              );
            })}
          </div>
        </div>
      ))}
      {missingSelection && options.length > 0 && !allSelected && (
        <p className="right-session__type-error">{t("detail.selectVariant")}</p>
      )}
      <div className="right-session__quantity-group">
        <p>{outOfStock ? t("detail.outOfStock") : t("detail.stock", { stock })}</p>
        <p>{t("detail.quantity")}</p>
        <div className="right-session__quantity-group__quantity">
          <div className="right-session__quantity-group__quantity-buttons">
            <button
              type="button"
              disabled={Number(quantity) <= 1}
              onClick={() => setQuantity((value) => Math.max(1, Number(value) - 1))}
            >
              -
            </button>
            <input
              name="quantity"
              inputMode="numeric"
              value={quantity}
              onChange={(e) => {
                const digits = e.target.value.replace(/\D/g, "");
                setQuantity(digits === "" ? "" : Math.max(1, Math.min(Number(digits), Math.max(stock, 1))));
              }}
              onBlur={() => setQuantity((value) => (Number(value) >= 1 ? value : 1))}
            />
            <button
              type="button"
              disabled={Number(quantity) >= stock}
              onClick={() => setQuantity((value) => Math.min(Number(value) + 1, Math.max(stock, 1)))}
            >
              +
            </button>
          </div>
          <div className="search" onClick={handleSearchSimilar}>
            <p>{t("detail.searchSimilar")}</p>
          </div>
        </div>
      </div>
      <div className="right-session__button">
        <button
          className="right-session__button-add"
          disabled={outOfStock}
          onClick={(e) => handleClickAddToCart(e)}
        >
          {t("detail.addToCart")}
        </button>
        <button className="right-session__button-buy" disabled={outOfStock} onClick={handleClickBuy}>
          {t("detail.buyNow")}
        </button>
      </div>
      <div className="right-session__benefits">
        {benefits.map((benefit, index) => (
          <div key={index} className="right-session__benefits__item">
            <div className="right-session__benefits__icon-item">
              {benefit.icon}
            </div>
            <div className="right-session__benefits__content-item">
              <p className="title-item">{benefit.title} :</p>
              <p className="content-item">{benefit.desc}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default RightSession;
