import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Autoplay } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import { FaStar } from "react-icons/fa6";
import { FaRegStar } from "react-icons/fa6";

import "./Comment.scss";
import { getAllProducts } from "@/apis/product";
import { getReviewsByProductId } from "@/apis/review";

const Comment = () => {
  const { t } = useTranslation("product");
  const [products, setProducts] = useState([]);

  // Trang chủ: lấy các sản phẩm bán chạy, mỗi sản phẩm vài đánh giá tốt (4–5 sao) mới nhất.
  useEffect(() => {
    let cancelled = false;
    const fetchReviews = async () => {
      try {
        const response = await getAllProducts({
          sortedBy: "totalSold",
          sortDirection: "desc",
          page: 0,
          size: 10,
          status: "true",
        });
        // getAllProducts trả về phần thân API: { data: [...sản phẩm], meta }
        const productList = Array.isArray(response?.data) ? response.data : [];

        const listReview = await Promise.all(
          productList.map(async (product) => {
            try {
              const res = await getReviewsByProductId({ productId: product.id, page: 0, size: 5, minRating: 4 });
              const comments = (res?.data?.reviews || []).map((review) => ({
                name: review.fullName,
                comment: review.comment,
                rating: Math.min(5, Math.max(0, review.rating || 0)),
                avatar: "/person.png",
              }));
              return {
                product: {
                  name: product.name,
                  images: (product.images || []).map((image) => image.image).filter(Boolean),
                },
                comments,
              };
            } catch {
              return { product: { name: product.name, images: [] }, comments: [] };
            }
          })
        );

        const withReviews = listReview
          .filter((item) => item.comments.length > 0)
          .sort((a, b) => b.comments.length - a.comments.length);
        if (!cancelled) setProducts(withReviews.slice(0, 5));
      } catch (error) {
        console.log(error);
      }
    };

    fetchReviews();
    return () => {
      cancelled = true;
    };
  }, []);

  // Chưa có đánh giá nào thì ẩn hẳn khối, không để một khung trống trên trang chủ.
  if (products.length === 0) return null;

  return (
    <div className="comment">
      <Swiper
        data-aos="fade-up"
        slidesPerView={1}
        loop={true}
        autoplay={{ delay: 20000, disableOnInteraction: false }}
        modules={[Autoplay]}
        className="swiper-reviews__list"
      >
        {products.map((review, index) => (
          <SwiperSlide className="swiper-reviews__item" key={index}>
            <div className="swiper-reviews__item-image">
              {review.product.images[0] && (
                <img
                  src={review.product.images[0]}
                  alt={review.product.name}
                  className="swiper-reviews__item-img"
                />
              )}
              {review.product.images[1] && (
                <img
                  src={review.product.images[1]}
                  alt={review.product.name}
                  className="swiper-reviews__item-img image2"
                />
              )}
            </div>

            <div className="swiper-reviews__item-comment">
              <h1 className="swiper-reviews__item-comment-title">
                {t("comment.title")}
              </h1>

              {/* Swiper for reviews */}
              <Swiper
                slidesPerView={1}
                loop={true}
                autoplay={{ delay: 3000, disableOnInteraction: false }}
                modules={[Autoplay]}
                nested={true}
                className="swiper-comments__list"
              >
                {review.comments.map((comment, index) => (
                  <SwiperSlide className="swiper-comment__item" key={index}>
                    <div className="swiper-comment__item-content">
                      <p className="swiper-comment__item-comment">
                        {comment.comment}
                      </p>
                      <div className="swiper-comment__item-content-rating">
                        <span className="swiper-comment__item-content-rating-star">
                          {Array.from({ length: comment.rating }, (_, i) => (
                            <FaStar key={i} />
                          ))}
                        </span>
                        <span className="swiper-comment__item-content-rating-star">
                          {Array.from(
                            { length: 5 - comment.rating },
                            (_, i) => (
                              <FaRegStar key={i} />
                            )
                          )}
                        </span>
                      </div>
                      <div className="swiper-comment__item-content-avatar">
                        <img
                          src={comment.avatar}
                          alt={comment.name}
                          className="swiper-comment_item-avatar"
                        />
                      </div>
                      <p className="swiper-comment_name">{comment.name}</p>
                      <p className="swiper-comment_job">{t("comment.customer")}</p>
                    </div>
                  </SwiperSlide>
                ))}
              </Swiper>
            </div>
          </SwiperSlide>
        ))}
      </Swiper>
    </div>
  );
};

export default Comment;
