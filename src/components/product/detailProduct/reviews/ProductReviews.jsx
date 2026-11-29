import React, { useCallback, useEffect, useState } from "react";
import { FaStar, FaRegStar, FaRegStarHalfStroke } from "react-icons/fa6";
import { useTranslation } from "react-i18next";
import { getReviewsByProductId } from "@/apis/review";
import { formatDate } from "@/i18n/format";
import { optionLabel } from "@/utils/product/optionLabel";
import "./ProductReviews.scss";

const PAGE_SIZE = 6;

const Stars = ({ value }) => {
  const full = Math.floor(value);
  const half = value - full >= 0.5;
  return (
    <span className="product-reviews__stars" aria-label={`${value}/5`}>
      {Array.from({ length: full }, (_, i) => (
        <FaStar key={`f${i}`} />
      ))}
      {half && <FaRegStarHalfStroke />}
      {Array.from({ length: 5 - full - (half ? 1 : 0) }, (_, i) => (
        <FaRegStar key={`e${i}`} />
      ))}
    </span>
  );
};

/**
 * Đánh giá kiểu Shopee: điểm trung bình, lọc theo số sao / có hình ảnh, phân loại đã mua, "Xem thêm".
 * refreshKey đổi (ví dụ sau khi gửi đánh giá) thì tải lại từ đầu.
 */
const ProductReviews = ({ productId, canReview, onWriteReview, refreshKey }) => {
  const { t } = useTranslation("product");
  const [filter, setFilter] = useState({ rating: null, hasImage: false });
  const [data, setData] = useState({ averageRating: 0, totalReviews: 0, ratingCounts: {}, withImageCount: 0 });
  const [reviews, setReviews] = useState([]);
  const [page, setPage] = useState(0);
  const [hasNext, setHasNext] = useState(false);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);

  const load = useCallback(
    async (nextPage, append) => {
      if (!productId) return;
      setLoading(true);
      setFailed(false);
      try {
        const res = await getReviewsByProductId({
          productId,
          page: nextPage,
          size: PAGE_SIZE,
          sort: "createdAt",
          direction: "desc",
          minRating: filter.rating ?? undefined,
          maxRating: filter.rating ?? undefined,
          hasImage: filter.hasImage || undefined,
        });
        const body = res?.data || {};
        setData({
          averageRating: Number(body.averageRating) || 0,
          totalReviews: body.totalReviews || 0,
          ratingCounts: body.ratingCounts || {},
          withImageCount: body.withImageCount || 0,
        });
        setReviews((prev) => (append ? [...prev, ...(body.reviews || [])] : body.reviews || []));
        setPage(nextPage);
        setHasNext(Boolean(body.hasNext));
      } catch {
        setFailed(true);
      } finally {
        setLoading(false);
      }
    },
    [productId, filter],
  );

  useEffect(() => {
    load(0, false);
  }, [load, refreshKey]);

  const filters = [
    { key: "all", label: t("reviews.filterAll"), active: !filter.rating && !filter.hasImage, value: { rating: null, hasImage: false } },
    ...[5, 4, 3, 2, 1].map((star) => ({
      key: `s${star}`,
      label: t("reviews.filterStar", { star, count: data.ratingCounts?.[star] ?? 0 }),
      active: filter.rating === star,
      value: { rating: star, hasImage: false },
    })),
    {
      key: "img",
      label: t("reviews.filterImage", { count: data.withImageCount }),
      active: filter.hasImage,
      value: { rating: null, hasImage: true },
    },
  ];

  return (
    <div data-aos="fade-up" className="product-reviews">
      <div className="product-reviews__summary">
        <div className="product-reviews__score">
          <p>
            <span className="product-reviews__score-number">{data.averageRating.toFixed(1)}</span>
            <span className="product-reviews__score-max">{t("reviews.outOf5")}</span>
          </p>
          <Stars value={data.averageRating} />
          <p className="product-reviews__score-count">{t("reviews.total", { count: data.totalReviews })}</p>
        </div>
        <div className="product-reviews__filters" role="group" aria-label={t("reviews.filterLabel")}>
          {filters.map((item) => (
            <button
              type="button"
              key={item.key}
              className={item.active ? "active" : ""}
              aria-pressed={item.active}
              onClick={() => setFilter(item.value)}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {canReview && (
        <div className="product-reviews__write">
          <span>{t("reviews.canReviewHint")}</span>
          <button type="button" onClick={onWriteReview}>
            {t("detail.writeReview")}
          </button>
        </div>
      )}

      {failed ? (
        <p className="product-reviews__empty">{t("reviews.loadFailed")}</p>
      ) : reviews.length === 0 && !loading ? (
        <p className="product-reviews__empty">
          {data.totalReviews === 0 ? t("detail.noReviews") : t("reviews.noMatch")}
        </p>
      ) : (
        <ul className="product-reviews__list">
          {reviews.map((review) => (
            <li key={review.id} className="product-reviews__item">
              <img src="/person.png" alt="" className="product-reviews__avatar" />
              <div className="product-reviews__body">
                <p className="product-reviews__name">{review.fullName}</p>
                <Stars value={review.rating} />
                <p className="product-reviews__meta">
                  {formatDate(review.createdAt, true)}
                  {review.variantAttributes?.length > 0 && (
                    <>
                      {" | "}
                      {t("reviews.variant")}{" "}
                      {review.variantAttributes.map((attr) => `${optionLabel(attr.name)}: ${attr.value}`).join(", ")}
                    </>
                  )}
                </p>
                {review.comment && <p className="product-reviews__comment">{review.comment}</p>}
                {review.image && (
                  <a href={review.image} target="_blank" rel="noreferrer" className="product-reviews__image">
                    <img src={review.image} alt={t("detail.reviewImageAlt")} />
                  </a>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}

      {hasNext && (
        <div className="product-reviews__more">
          <button type="button" disabled={loading} onClick={() => load(page + 1, true)}>
            {loading ? t("reviews.loading") : t("reviews.loadMore")}
          </button>
        </div>
      )}
    </div>
  );
};

export default ProductReviews;
