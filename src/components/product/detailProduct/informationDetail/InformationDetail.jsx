/* eslint-disable */
import React, { useEffect, useState } from "react";
import { FaStar, FaRegStar, FaRegStarHalfStroke } from "react-icons/fa6";

import "./InformationDetail.scss";
import axios from "axios";
import { getAvgRatingByProductId, getReviewsByProductId } from "@/apis/review";
import { getVariantsByProductId } from "@/apis/variant";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { formatCurrency } from "@/i18n/format";
import { optionLabel } from "@/utils/product/optionLabel";

// const [ratingAvgRes, reviewsRes] = await Promise.all([
//   // getAvgRatingByProductId(product.id),
//   getReviewsByProductId(reviewParams),
// ]);

const InformationDetail = ({
  product,
  setIsShowAddComment,
  isShowAddComment,
}) => {
  const { t } = useTranslation("product");
  const [typeMenu, setTypeMenu] = useState("info");
  const [rate, setRate] = useState(0);
  const [comments, setComments] = useState({
    averageRating: 0,
    reviews: [],
    totalReviews: 0, // Đảm bảo có field này nếu API trả về
  });
  const [variants, setVariants] = useState([]);

  const navigate = useNavigate();
  useEffect(() => {
    const fetchRateAndComments = async () => {
      try {
        const reviewParams = {
          productId: BigInt(product.id),
          page: 0,
          size: 20,
          sort: "createdAt",
          direction: "desc",
        };

        const res = await getReviewsByProductId(reviewParams);
        // setRate(ratingAvgRes.data.averageRating || 0);
        console.log("API response:", res); // Kiểm tra dữ liệu API
        setComments({
          averageRating: res.data?.averageRating || 0,
          reviews: res.data?.reviews || [],
          totalReviews: res.data?.totalReviews || 0,
        });
        setRate(res.data?.averageRating || 0);

        console.log("Fetched comments:", comments);
      } catch (error) {
        if (axios.isAxiosError(error) && error.response) {
          switch (error.response.status) {
            case 500:
              toast.error(t("error.system"));
              break;
            case 404:
              toast.error(t("error.notFound"));
              break;
            default:
              toast.error(t("error.connection"));
          }
        }
      }
    };

    fetchRateAndComments();
  }, [product, isShowAddComment]);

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

  useEffect(() => {
    if (comments && comments.averageRating != null) {
      setRate(comments.averageRating);
    }
  }, [comments]);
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

      {typeMenu === "comment" &&
        (comments.reviews.length === 0 ? (
          <div data-aos="fade-up" className="comment__no">
            {t("detail.noReviews")}
            {shouldShowAddCommentButton && (
              <div className="comment__have__write">
                <button onClick={handleClickAddComment}>{t("detail.writeReview")}</button>
              </div>
            )}
          </div>
        ) : (
          <div data-aos="fade-up" className="comment__have">
            {/* <h1>{product.name}</h1>
            <h1>{product.id}</h1> */}
            <div className="comment__have__rate">
              {/* <div className="comment__have__rate__star">
                <span className="comment__have__rate-number">{rate}</span>
                <span>
                  {Array.from({ length: Math.floor(rate) }, (_, i) => (
                    <FaStar key={i} />
                  ))}
                  {rate % 1 !== 0 && <FaRegStarHalfStroke />}
                  {Array.from({ length: 5 - Math.ceil(rate) }, (_, i) => (
                    <FaRegStar key={i} />
                  ))}
                </span>
              </div> */}
              <div className="comment__have__rate__star">
                <span className="comment__have__rate-number">{rate}</span>
                <span>
                  {/* Sao đầy */}
                  {Array.from({ length: Math.floor(rate) }, (_, i) => (
                    <FaStar key={`full-${i}`} />
                  ))}
                  {/* Sao nửa nếu có */}
                  {rate % 1 !== 0 && <FaRegStarHalfStroke key="half" />}
                  {/* Sao rỗng */}
                  {Array.from({ length: 5 - Math.ceil(rate) }, (_, i) => (
                    <FaRegStar key={`empty-${i}`} />
                  ))}
                </span>
              </div>
              <div className="comment__have__rate-count">
                <span>{comments.totalReviews || comments.reviews.length}</span>{" "}
                {t("detail.reviewCount", { count: comments.totalReviews || comments.reviews.length })}
              </div>
            </div>
            <div className="comment__have__list">
              {comments.reviews.map((comment, index) => (
                <div className="comment__have__item" key={index}>
                  <img
                    src={comment.avatar || "/person.png"}
                    alt={comment.name || ""}
                  />
                  <div className="comment__have__item-content">
                    <p className="name">{comment.fullName}</p>
                    <div className="rating">
                      {Array.from({ length: comment.rating }, (_, i) => (
                        <FaStar key={i} />
                      ))}
                      {Array.from({ length: 5 - comment.rating }, (_, i) => (
                        <FaRegStar key={i} />
                      ))}
                    </div>
                    <p className="content">{comment.comment}</p>
                    {/* Phần hiển thị ảnh đánh giá nếu có */}
                    {comment.image && (
                      <div className="comment__review-image">
                        <img
                          src={comment.image}
                          alt={t("detail.reviewImageAlt")}
                          className="review-image"
                        />
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
            {shouldShowAddCommentButton && (
              <div className="comment__have__write">
                <button onClick={handleClickAddComment}>{t("detail.writeReview")}</button>
              </div>
            )}
          </div>
        ))}
      {/* {typeMenu === "comment" && (
        <>
          {comments.length > 0 ? (
            comments.map((review) => (
              <div key={review.id}>
                <p>{review.comment}</p>
                <p>Rating: {review.rating}</p>
                <p>By: {review.fullName}</p>
              </div>
            ))
          ) : (
            <p>Chưa có đánh giá nào</p>
          )}
        </>
      )} */}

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