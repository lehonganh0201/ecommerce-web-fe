import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";

import { formatCurrency } from "@/i18n/format";
import { useTranslation } from "react-i18next";
import "./Cart.scss";
import TitleRouter from "@/components/product/titleRouter/TitleRouter";
import Layout from "@/components/commons/layout/Layout";
import CartItem from "@/components/cart/CartItem";
import { useDispatch } from "react-redux";
import { setOrderList, setPrice, setQuantityOfCart } from "@/store/orderSlice";
import { deleteProductInCart, getProductsInCart, updateProductInCart } from "@/apis/cart";
import { fromServerCartItem, readGuestCart, refreshItems, writeGuestCart } from "@/utils/product/cartItems";

const Cart = () => {
  const { t } = useTranslation("cart");
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const isLogin = Boolean(localStorage.getItem("accessToken"));

  const [listProducts, setListProducts] = useState([]);
  const [selectedIds, setSelectedIds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);

  const syncCount = (items) => {
    // Header đếm số dòng khi đã đăng nhập, tổng số lượng khi là khách (giữ như cũ).
    dispatch(setQuantityOfCart(isLogin ? items.length : items.reduce((sum, item) => sum + item.quantity, 0)));
  };

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        let items;
        if (isLogin) {
          const response = await getProductsInCart();
          items = (response?.data?.items || []).map(fromServerCartItem);
        } else {
          // Giỏ của khách lưu ở trình duyệt: lấy lại giá / tồn kho / phân loại hiện tại.
          items = await refreshItems(readGuestCart());
          writeGuestCart(items);
        }
        if (cancelled) return;
        setListProducts(items);
        syncCount(items);
      } catch (error) {
        console.log("Error fetching products in cart:", error);
        if (!cancelled) toast.error(error?.message || t("toast.loadFailed"));
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const selectable = listProducts.filter((product) => product.available);
  const selectedProducts = useMemo(
    () => listProducts.filter((product) => product.available && selectedIds.includes(product.variantId)),
    [listProducts, selectedIds],
  );
  const totalPrice = selectedProducts.reduce((sum, product) => sum + product.price * product.quantity, 0);
  const allSelected = selectable.length > 0 && selectedProducts.length === selectable.length;

  const toggleSelect = (variantId) =>
    setSelectedIds((prev) => (prev.includes(variantId) ? prev.filter((id) => id !== variantId) : [...prev, variantId]));

  const toggleSelectAll = () => setSelectedIds(allSelected ? [] : selectable.map((product) => product.variantId));

  const applyList = (next) => {
    setListProducts(next);
    if (!isLogin) writeGuestCart(next);
    syncCount(next);
  };

  const changeQuantity = async (variantId, quantity) => {
    const current = listProducts.find((product) => product.variantId === variantId);
    if (!current) return;
    const next = Math.min(Math.max(1, quantity), Math.max(1, current.stock || 0));
    if (quantity > next) toast.error(t("toast.stockLimit", { count: current.stock }));
    if (next === current.quantity) return;

    if (!isLogin) {
      applyList(listProducts.map((product) => (product.variantId === variantId ? { ...product, quantity: next } : product)));
      return;
    }
    setBusyId(variantId);
    try {
      const response = await updateProductInCart({ variantId, quantity: next });
      const updated = (response?.data?.items || []).map(fromServerCartItem);
      applyList(updated.length ? updated : listProducts.map((p) => (p.variantId === variantId ? { ...p, quantity: next } : p)));
    } catch (error) {
      toast.error(error.message);
    } finally {
      setBusyId(null);
    }
  };

  const removeItem = async (variantId) => {
    if (isLogin) {
      setBusyId(variantId);
      try {
        await deleteProductInCart(variantId);
      } catch (error) {
        toast.error(error.message);
        setBusyId(null);
        return;
      }
      setBusyId(null);
    }
    applyList(listProducts.filter((product) => product.variantId !== variantId));
    setSelectedIds((prev) => prev.filter((id) => id !== variantId));
  };

  const handleClickBuy = () => {
    if (selectedProducts.length === 0) {
      toast.error(t("toast.selectProducts"));
      return;
    }
    if (!isLogin) {
      // Đăng nhập xong, giỏ tạm này được gộp vào giỏ của tài khoản.
      toast.error(t("toast.loginToCheckout"));
      navigate("/auth");
      return;
    }
    dispatch(setOrderList(selectedProducts));
    dispatch(setPrice(totalPrice));
    navigate("/order");
  };

  return (
    <div>
      <Layout>
        <div className="card-page">
          <TitleRouter title={t("title")} />
          <div className="card">
            <div className="card-container">
              <h1>{t("heading")}</h1>

              {!isLogin && listProducts.length > 0 && (
                <div className="guest-notice">
                  <p>
                    {t("guest.notice")}
                    <span className="guest-notice__link" onClick={() => navigate("/auth")}>
                      {t("common:action.login")}
                    </span>{" "}
                    {t("guest.noticeSuffix")}
                  </p>
                </div>
              )}

              {listProducts.length > 0 && (
                <label className="card-container__select-all">
                  <input type="checkbox" checked={allSelected} disabled={selectable.length === 0} onChange={toggleSelectAll} />
                  {t("selectAll", { count: selectable.length })}
                </label>
              )}

              <div className="card-container__list">
                {loading ? (
                  <div className="empty-cart">
                    <p>{t("loading")}</p>
                  </div>
                ) : listProducts.length > 0 ? (
                  listProducts.map((product) => (
                    <CartItem
                      key={product.variantId}
                      product={product}
                      selected={selectedIds.includes(product.variantId)}
                      onToggleSelect={toggleSelect}
                      onQuantityChange={changeQuantity}
                      onRemove={removeItem}
                      busy={busyId === product.variantId}
                    />
                  ))
                ) : (
                  <div className="empty-cart">
                    <p>{t("empty")}</p>
                    <button className="empty-cart__button" onClick={() => navigate("/")}>
                      {t("continueShopping")}
                    </button>
                  </div>
                )}
              </div>

              {listProducts.length > 0 && (
                <div className="card-container__total">
                  <p>
                    {t("totalSelected", { count: selectedProducts.length })} <span>{formatCurrency(totalPrice)}</span>
                  </p>
                  <div className="card-container__total-buttons">
                    <button className="btn1" onClick={() => navigate("/")}>
                      {t("continueBuying")}
                    </button>
                    <button className="btn2" onClick={handleClickBuy}>
                      {isLogin ? t("checkoutNow") : t("loginToCheckout")}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </Layout>
    </div>
  );
};

export default Cart;
