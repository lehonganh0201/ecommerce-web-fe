import React, { useEffect, useState } from "react";

import "./InformationDetail.scss";
import { getVariantsByProductId } from "@/apis/variant";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { formatCurrency } from "@/i18n/format";
import { optionLabel } from "@/utils/product/optionLabel";
import ProductReviews from "../reviews/ProductReviews";

const InformationDetail = ({
  product,
  setIsShowAddComment,
  reviewVersion = 0,
}) => {
  const { t } = useTranslation("product");
  const [typeMenu, setTypeMenu] = useState("info");
  const [variants, setVariants] = useState([]);

  const navigate = useNavigate();
  // LẤY LIST VARIANTS
  useEffect(() => {
    const fetchVariants = async () => {
      try {
        if (!product?.id) return;

        const res = await getVariantsByProductId(product.id);
        setVariants(res.data);
      } catch (err) {
        console.log("Error fetching variants:", err);
      }
    };

    fetchVariants();
  }, [product]);
  // console.log(variants);
  // console.log("review", comments.reviews);

  const handleClickAddComment = () => {
    const accessToken = localStorage.getItem("accessToken");
    if (!accessToken) {
      toast.error(t("error.loginRequired"));
      navigate("/auth");
      return;
    } else {
      setIsShowAddComment(true);
    }
  };

  // Fix: Chỉ hiển thị nút nếu product.canReview === true (người dùng có quyền review)
  // Bỏ logic cũ dựa trên totalReviews, vì nút nên dựa vào quyền review cá nhân
  const shouldShowAddCommentButton = product.canReview === true;

  return (
    <div className="infomation">
      <div data-aos="fade-up" className="infomation-menu">
        <ul className="infomation-menu__list">
          <li
            className={`${typeMenu === "info" ? "active" : ""}`}
            onClick={() => setTypeMenu("info")}
          >
            {t("detail.tabInfo")}
          </li>
          <li
            className={`${typeMenu === "exchangePolicy" ? "active" : ""}`}
            onClick={() => setTypeMenu("exchangePolicy")}
          >
            {t("detail.tabPolicy")}
          </li>
          <li
            className={`${typeMenu === "comment" ? "active" : ""}`}
            onClick={() => setTypeMenu("comment")}
          >
            {t("detail.tabReviews")}
          </li>
        </ul>
      </div>
      {typeMenu === "info" && (
        <div data-aos="fade-up" className="info">
          {product.description}
          {/* HIỂN THỊ THUỘC TÍNH VARIANTS */}
          {(product?.options?.length > 0 || variants?.length > 0) && (
            <div className="product-attributes">
              <table className="attributes-table">
                <tbody>
                  <tr>
                    <td className="attr-name">{t("detail.productCode")}</td>
                    <td className="attr-name">{product.id}</td>
                  </tr>
                  {product?.options?.length > 0
                    ? product.options.map((option) => (
                        <tr key={option.id ?? option.name}>
                          <td className="attr-name">{optionLabel(option.name)}</td>
                          <td className="attr-value">{option.values.map((value) => value.value).join(", ")}</td>
                        </tr>
                      ))
                    : Array.from(
                        new Map((variants[0].variantAttributes || []).map((attr) => [attr.name, attr])).values()
                      ).map((attr) => (
                        <tr key={attr.name}>
                          <td className="attr-name">{optionLabel(attr.name)}</td>
                          <td className="attr-value">{attr.value}</td>
                        </tr>
                      ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {typeMenu === "comment" && (
        <ProductReviews
          productId={product?.id}
          canReview={shouldShowAddCommentButton}
          onWriteReview={handleClickAddComment}
          refreshKey={reviewVersion}
        />
      )}
      {typeMenu === "exchangePolicy" && (
        <div data-aos="fade-up" className="exchangePolicy">
          <div className="policy-item">
            <h4>{t("policy.returnTitle")}</h4>
            <p>{t("policy.returnText")}</p>
          </div>

          <div className="policy-item">
            <h4>{t("policy.warrantyTitle")}</h4>
            <p>{t("policy.warrantyText")}</p>
          </div>

          <div className="policy-item">
            <h4>{t("policy.shippingTitle")}</h4>
            <p>{t("policy.shippingText", { amount: formatCurrency(500000) })}</p>
          </div>

          <div className="policy-item">
            <h4>{t("policy.supportTitle")}</h4>
            <p>{t("policy.supportText")}</p>
          </div>

          <div className="policy-item">
            <h4>{t("policy.promotionTitle")}</h4>
            <p>{t("policy.promotionText")}</p>
          </div>

          <div className="policy-item">
            <h4>{t("policy.noteTitle")}</h4>
            <p>{t("policy.noteText")}</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default InformationDetail;