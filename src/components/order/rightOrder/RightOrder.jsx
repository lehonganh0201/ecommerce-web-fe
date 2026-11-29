import React, { useEffect, useState } from "react";

import "./RightOrder.scss";
import { useSelector, useDispatch } from "react-redux";
import { formatCurrency } from "@/i18n/format";
import { useTranslation } from "react-i18next";
import { GrFormPrevious } from "react-icons/gr";
import { useNavigate } from "react-router-dom";
import { createdOrder } from "@/apis/order";
import toast from "react-hot-toast";
import { getProductsInCart } from "@/apis/cart";
import { setOrderList, setPrice as setStorePrice, setQuantityOfCart } from "@/store/orderSlice";
import { refreshItems } from "@/utils/product/cartItems";

const sumPrice = (items) => items.reduce((total, item) => total + item.price * item.quantity, 0);

const RightOrder = ({ orderInformation, setOrderInformation }) => {
  const { t } = useTranslation("order");
  const selectedProductsFromStore = useSelector((state) => state.order.orderList || []);
  const [products, setProducts] = useState([]);
  const [price, setPrice] = useState(0);
  const [submitting, setSubmitting] = useState(false);

  const navigate = useNavigate();
  const dispatch = useDispatch();

  useEffect(() => {
    if (selectedProductsFromStore.length === 0) {
      navigate("/cart");
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        // Lấy lại giá, tồn kho, phân loại hiện tại: dữ liệu trong store có thể đã cũ.
        const refreshed = await refreshItems(selectedProductsFromStore.filter((item) => item.variantId));
        if (cancelled) return;
        const purchasable = refreshed
          .filter((item) => item.available)
          .map((item) => ({ ...item, quantity: Math.min(item.quantity, item.stock) }));
        if (purchasable.length < selectedProductsFromStore.length) {
          toast(t("checkout.someUnavailable"), { icon: "⚠️" });
        }
        setProducts(purchasable);
        setPrice(sumPrice(purchasable));
      } catch (error) {
        console.log("Error fetching products for order:", error);
        if (!cancelled) toast.error(t("checkout.loadProductsError"));
      }
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedProductsFromStore]);

  const handleClickQuantity = (product, status) => {
    const updatedProducts = products.map((item) => {
      if (item.variantId !== product.variantId) return item;
      const wanted = status === "increase" ? item.quantity + 1 : item.quantity - 1;
      return { ...item, quantity: Math.min(Math.max(1, wanted), Math.max(1, item.stock)) };
    });
    setProducts(updatedProducts);
    setPrice(sumPrice(updatedProducts));
  };

  useEffect(() => {
    setOrderInformation((prev) => ({
      ...prev,
      orderItems: products.map((product) => ({
        variantId: product.variantId,
        quantity: product.quantity,
      })),
    }));
  }, [products, setOrderInformation]);

  const refreshCartCount = async () => {
    try {
      const response = await getProductsInCart();
      dispatch(setQuantityOfCart(response?.data?.items?.length || 0));
    } catch {
      // Không quan trọng: header sẽ tự cập nhật ở lần tải sau.
    }
  };

  const handleOrder = async () => {
    if (products.length === 0) {
      toast.error(t("checkout.noProductsToOrder"));
      return;
    }
    if (!orderInformation.addressId) {
      toast.error(t("checkout.selectAddress"));
      return;
    }

    setSubmitting(true);
    try {
      const response = await createdOrder(orderInformation);
      toast.success(t("checkout.orderSuccess"));
      // Backend đã bỏ các món vừa đặt khỏi giỏ hàng → cập nhật số trên header.
      await refreshCartCount();
      const paymentUrl = response.data.payment.paymentUrl;
      if (paymentUrl) {
        window.location.href = paymentUrl;
        return;
      }
      // Điều hướng trước rồi mới xoá danh sách, để effect phía trên không đẩy về /cart.
      navigate("/");
      dispatch(setOrderList([]));
      dispatch(setStorePrice(0));
    } catch (error) {
      console.log("Error creating order:", error);
      // VD: "Không đủ hàng trong kho...", "Phân loại này đã ngừng bán."
      toast.error(error?.message || t("checkout.orderFailed"));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="rightOrder">
      <h1>{t("checkout.orderTitle", { count: products.length })}</h1>
      <div className="rightOrder__list">
        {products.length > 0 ? (
          products.map((product, index) => (
            <div
              key={`${product.variantId}-${index}`}
              className="rightOrder__list-item"
            >
              <img
                src={product.imageUrl || product.image || product.images?.[0]?.image || ""}
                alt={product.productName || product.name}
              />
              <div className="rightOrder__list-item-info">
                <p>{product.productName || product.name}</p>
                {product.attributes &&
                  product.attributes.length > 0 &&
                  product.attributes.map((attribute, attrIndex) => (
                    <p
                      key={attrIndex}
                      className="rightOrder__list-item-info-type"
                    >
                      {attribute.type}: {attribute.value}
                    </p>
                  ))}
                <div className="rightOrder__list-item-info-price">
                  <div className="rightOrder__list-item-info-price-quantity">
                    <button
                      className="rightOrder__list-item-info-price-quantity-button"
                      onClick={() => handleClickQuantity(product, "decrease")}
                      disabled={product.quantity <= 1}
                    >
                      -
                    </button>
                    <span>{product.quantity}</span>
                    <button
                      className="rightOrder__list-item-info-price-quantity-button"
                      onClick={() => handleClickQuantity(product, "increase")}
                      disabled={product.quantity >= product.stock}
                    >
                      +
                    </button>
                  </div>
                  <p>{formatCurrency(product.price * product.quantity)}</p>
                </div>
              </div>
            </div>
          ))
        ) : (
          <p>{t("checkout.empty")}</p>
        )}
      </div>
      <div className="rightOrder__total-container">
        <div className="rightOrder__total-container-item">
          <div className="rightOrder__total-container-item-i">
            <p>{t("checkout.subtotal")}</p>
            <p>{formatCurrency(price)}</p>
          </div>
          <div className="rightOrder__total-container-item-i">
            <p>{t("checkout.shippingFee")}</p>
            <p>{formatCurrency(0)}</p>
          </div>
        </div>
      </div>
      <div className="rightOrder__total-container">
        <div className=" total-item">
          <p>{t("checkout.total")}</p>
          <p>{formatCurrency(price)}</p>
        </div>
      </div>
      <div className="rightOrder__button">
        <p
          className="rightOrder__button-back"
          onClick={() => navigate("/cart")}
        >
          <span>
            <GrFormPrevious />
          </span>
          {t("checkout.backToCart")}
        </p>
        <button
          className="rightOrder__button-btn"
          onClick={handleOrder}
          disabled={products.length === 0 || submitting}
        >
          {t("checkout.placeOrder")}
        </button>
      </div>
    </div>
  );
};

export default RightOrder;
