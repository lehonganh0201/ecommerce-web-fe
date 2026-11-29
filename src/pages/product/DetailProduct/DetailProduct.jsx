import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import { useTranslation } from "react-i18next";
import toast from "react-hot-toast";
import InformationDetail from "@/components/product/detailProduct/informationDetail/InformationDetail";
import Layout from "@/components/commons/layout/Layout";
import TitleRouter from "@/components/product/titleRouter/TitleRouter";
import LeftSession from "@/components/product/detailProduct/leftSession/LeftSession";
import RightSession from "@/components/product/detailProduct/rightSession/RightSession";
import { getProductById } from "@/apis/product";
import "./DetailProduct.scss";
import AddComment from "@/components/product/comment/addComments/AddComment";

const DetailProduct = () => {
  const { t } = useTranslation("product");
  const productId = useParams().id;
  const [product, setProduct] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [isShowAddComment, setIsShowAddComment] = useState(false);
  // Ảnh của phân loại đang chọn (nhóm 1), hiển thị đè lên ảnh chính.
  const [previewImage, setPreviewImage] = useState(null);
  // Tăng sau mỗi lần gửi đánh giá để danh sách đánh giá tải lại.
  const [reviewVersion, setReviewVersion] = useState(0);

  // Gửi đánh giá xong: lấy lại sản phẩm (canReview về false, điểm trung bình mới) mà không hiện màn hình chờ.
  const handleReviewSubmitted = async () => {
    setReviewVersion((version) => version + 1);
    try {
      const response = await getProductById(productId);
      setProduct(response.data);
    } catch {
      // Giữ dữ liệu cũ nếu tải lại thất bại.
    }
  };

  useEffect(() => {
    const fetchProduct = async () => {
      if (productId) {
        try {
          setIsLoading(true);
          const response = await getProductById(productId);

          setProduct(response.data);
          setPreviewImage(null);

          setIsLoading(false);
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
      }
    };

    fetchProduct();
  }, [productId]);

  return (
    <>
      {!isLoading ? (
        <>
          <Layout>
            <TitleRouter title={product.name} />
            <div data-aos="fade-up" className="detail-product_info">
              <LeftSession
                product={product}
                previewImage={previewImage}
                onClearPreview={() => setPreviewImage(null)}
              />
              <RightSession product={product} onPreviewImage={setPreviewImage} />
            </div>
            <InformationDetail
              product={product}
              setIsShowAddComment={setIsShowAddComment}
              reviewVersion={reviewVersion}
            />
          </Layout>
          {isShowAddComment && (
            <div className="fixed inset-0 z-10 flex justify-center items-center">
              <div
                className="absolute inset-0 bg-black opacity-30"
                onClick={() => setIsShowAddComment(false)}
              ></div>
              <div className="relative z-20">
                <AddComment
                  setIsShowAddComment={setIsShowAddComment}
                  productId={productId}
                  onReviewSubmitted={handleReviewSubmitted}
                />
              </div>
            </div>
          )}
        </>
      ) : (
        <div className="loadingOverlay">
          <div className="spinner"></div>
        </div>
      )}
    </>
  );
};

export default DetailProduct;
