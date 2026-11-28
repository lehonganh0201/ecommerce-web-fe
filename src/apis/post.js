import { request } from "@/utils/axios/axios-http";
import { axiosPrivate, axiosPublic } from "@/utils/axios/axiosInstance";

/**
 * API bài viết (blog).
 * - Công khai: /posts, /posts/slug/:slug, /post-categories, /tags/popular
 * - Quản trị (ADMIN): /posts/manage/**, /posts/media/**, /post-categories/manage, /tags/manage
 * Tất cả hàm trả về body của response ({ success, data, meta, message }).
 */

const clean = (params = {}) =>
  Object.fromEntries(
    Object.entries(params).filter(([, value]) => value !== undefined && value !== null && value !== "")
  );

// ===================== Công khai =====================

export const getPublishedPosts = async (params = {}) => {
  const response = await request(axiosPublic, {
    method: "GET",
    url: "/posts",
    params: clean(params),
  });
  return response.data;
};

export const getPostBySlug = async (slug) => {
  const response = await request(axiosPublic, {
    method: "GET",
    url: `/posts/slug/${encodeURIComponent(slug)}`,
  });
  return response.data;
};

export const getRelatedPosts = async (postId, limit = 3) => {
  const response = await request(axiosPublic, {
    method: "GET",
    url: `/posts/${postId}/related`,
    params: { limit },
  });
  return response.data;
};

export const getPostCategories = async () => {
  const response = await request(axiosPublic, { method: "GET", url: "/post-categories" });
  return response.data;
};

export const getPopularTags = async (limit = 10) => {
  const response = await request(axiosPublic, {
    method: "GET",
    url: "/tags/popular",
    params: { limit },
  });
  return response.data;
};

// ===================== Quản trị: bài viết =====================

export const getAdminPosts = async (params = {}) => {
  const response = await request(axiosPrivate, {
    method: "GET",
    url: "/posts/manage",
    params: clean(params),
  });
  return response.data;
};

export const getPostForEdit = async (postId) => {
  const response = await request(axiosPrivate, { method: "GET", url: `/posts/manage/${postId}` });
  return response.data;
};

export const createPost = async (data) => {
  const response = await request(axiosPrivate, { method: "POST", url: "/posts/manage", data });
  return response.data;
};

export const updatePost = async (postId, data) => {
  const response = await request(axiosPrivate, { method: "PUT", url: `/posts/manage/${postId}`, data });
  return response.data;
};

/** status: PUBLISHED | SCHEDULED | DRAFT | ARCHIVED; publishedAt: "YYYY-MM-DDTHH:mm:ss" (giờ địa phương) */
export const changePostStatus = async (postId, status, publishedAt) => {
  const response = await request(axiosPrivate, {
    method: "PUT",
    url: `/posts/manage/${postId}/status`,
    data: clean({ status, publishedAt }),
  });
  return response.data;
};

export const moveToTrash = async (postId) => {
  const response = await request(axiosPrivate, { method: "DELETE", url: `/posts/manage/${postId}` });
  return response.data;
};

export const restorePost = async (postId) => {
  const response = await request(axiosPrivate, { method: "PUT", url: `/posts/manage/${postId}/restore` });
  return response.data;
};

export const deletePostPermanently = async (postId) => {
  const response = await request(axiosPrivate, {
    method: "DELETE",
    url: `/posts/manage/${postId}/permanent`,
  });
  return response.data;
};

export const checkPostSlug = async (slug, excludeId) => {
  const response = await request(axiosPrivate, {
    method: "GET",
    url: "/posts/manage/check-slug",
    params: clean({ slug, excludeId }),
  });
  return response.data;
};

// ===================== Quản trị: media (MinIO) =====================

/**
 * Upload ảnh/file. type = "IMAGE" khi chỉ chấp nhận ảnh.
 * onProgress nhận phần trăm 0-100.
 */
export const uploadPostMedia = async (file, { type, onProgress } = {}) => {
  const formData = new FormData();
  formData.append("file", file);
  if (type) formData.append("type", type);
  const response = await request(axiosPrivate, {
    method: "POST",
    url: "/posts/media",
    data: formData,
    headers: { "Content-Type": "multipart/form-data" },
    onUploadProgress: (event) => {
      if (onProgress && event.total) {
        onProgress(Math.round((event.loaded * 100) / event.total));
      }
    },
  });
  return response.data;
};

export const getPostMedia = async (params = {}) => {
  const response = await request(axiosPrivate, {
    method: "GET",
    url: "/posts/media",
    params: clean(params),
  });
  return response.data;
};

export const deletePostMedia = async (mediaId) => {
  const response = await request(axiosPrivate, { method: "DELETE", url: `/posts/media/${mediaId}` });
  return response.data;
};

// ===================== Quản trị: danh mục & thẻ =====================

export const getAdminPostCategories = async () => {
  const response = await request(axiosPrivate, { method: "GET", url: "/post-categories/manage" });
  return response.data;
};

export const createPostCategory = async (data) => {
  const response = await request(axiosPrivate, { method: "POST", url: "/post-categories", data });
  return response.data;
};

export const updatePostCategory = async (categoryId, data) => {
  const response = await request(axiosPrivate, {
    method: "PUT",
    url: `/post-categories/${categoryId}`,
    data,
  });
  return response.data;
};

export const deletePostCategory = async (categoryId) => {
  const response = await request(axiosPrivate, { method: "DELETE", url: `/post-categories/${categoryId}` });
  return response.data;
};

export const searchTags = async (keyword, limit = 20) => {
  const response = await request(axiosPrivate, {
    method: "GET",
    url: "/tags/manage",
    params: clean({ keyword, limit }),
  });
  return response.data;
};

export const updateTag = async (tagId, name) => {
  const response = await request(axiosPrivate, { method: "PUT", url: `/tags/${tagId}`, data: { name } });
  return response.data;
};

export const deleteTag = async (tagId) => {
  const response = await request(axiosPrivate, { method: "DELETE", url: `/tags/${tagId}` });
  return response.data;
};
