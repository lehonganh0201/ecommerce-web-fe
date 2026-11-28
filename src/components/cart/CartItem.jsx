import React, { useEffect, useState } from "react";
import { MdCancel } from "react-icons/md";
import { FaCaretDown } from "react-icons/fa6";
import { formatCurrency } from "@/i18n/format";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";

import "./CartItem.scss";

/**
 * Một dòng trong giỏ hàng. product đã được chuẩn hoá (utils/product/cartItems.js):
 * { variantId, productId, productName, imageUrl, attributes: [{type, value}], price, quantity, stock, available }
 * Mọi thay đổi số lượng / xoá đều đi qua onQuantityChange / onRemove để trang giỏ hàng gọi API.
 */
const CartItem = ({ product, selected, onToggleSelect, onQuantityChange, onRemove, busy }) => {
  const { t } = useTranslation("cart");
  const navigate = useNavigate();
  const [draft, setDraft] = useState(String(product.quantity));
  const maxQuantity = Math.max(1, product.stock || 0);
  const unavailable = !product.available;

  useEffect(() => setDraft(String(product.quantity)), [product.quantity]);

  const commitDraft = () => {
    const value = Math.min(Math.max(1, parseInt(draft, 10) || 1), maxQuantity);
    setDraft(String(value));
    if (value !== product.quantity) onQuantityChange(product.variantId, value);
  };

  const handleSearchSimilar = () => {
    navigate(`/search?searchKeyword=${encodeURIComponent(product.productName || "")}`);
  };

  return (
    <div className={`card-item ${unavailable ? "card-item--unavailable" : ""}`}>
      <div className="card-item__left">
        <input
          type="checkbox"
          checked={selected && !unavailable}
          disabled={unavailable}
          onChange={() => onToggleSelect(product.variantId)}
          aria-label={product.productName}
        />

        <img
          src={product.imageUrl || "/images/default-product.png"}
          alt={product.productName || ""}
          onClick={() => product.productId && navigate(`/product/${product.productId}`)}
          style={{ cursor: product.productId ? "pointer" : undefined }}
        />
        <div className="card-item__left-info">
          <h3>{product.productName}</h3>

          {product.attributes?.length > 0 && (
            <p className="card-item__variant">
              {t("item.variant")} {product.attributes.map((attribute) => attribute.value).join(", ")}
            </p>
          )}
          {unavailable ? (
            <p className="card-item__warning">{product.stock > 0 ? t("item.unavailable") : t("item.outOfStock")}</p>
          ) : (
            product.stock <= 5 && <p className="card-item__stock">{t("item.stockLeft", { count: product.stock })}</p>
          )}
          <p className="price">
            <span className="sale">{formatCurrency(product.price)}</span>
          </p>
          <div className="quantity">
            <button
              type="button"
              disabled={busy || product.quantity <= 1}
              onClick={() => onQuantityChange(product.variantId, product.quantity - 1)}
            >
              -
            </button>
            <input
              type="number"
              value={draft}
              min="1"
              max={maxQuantity}
              disabled={busy || unavailable}
              onChange={(e) => setDraft(e.target.value)}
              onBlur={commitDraft}
              onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
            />
            <button
              type="button"
              disabled={busy || unavailable || product.quantity >= maxQuantity}
              onClick={() => onQuantityChange(product.variantId, product.quantity + 1)}
            >
              +
            </button>
          </div>
          <p className="price__res">{formatCurrency(product.quantity * product.price)}</p>
        </div>
      </div>

      <div className="card-item__right">
        <p className="price">{formatCurrency(product.quantity * product.price)}</p>
        <div className="card-item__right-search">
          <MdCancel
            className="icon-cancel"
            role="button"
            aria-label={t("item.remove")}
            onClick={() => !busy && onRemove(product.variantId)}
          />
          <div className="search" onClick={handleSearchSimilar}>
            <p>{t("item.searchSimilar")}</p>
            <FaCaretDown className="icon-down" />
          </div>
        </div>
      </div>
    </div>
  );
};

export default CartItem;
