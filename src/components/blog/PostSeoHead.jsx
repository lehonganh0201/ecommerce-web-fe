import React from "react";
import dayjs from "dayjs";
import { useTranslation } from "react-i18next";
import { SITE_NAME } from "@/utils/post/postHelpers";

const toJsonLd = (data) => JSON.stringify(data).replace(/</g, "\\u003c");

/**
 * Thẻ SEO cho trang bài viết: title, description, canonical, Open Graph, Twitter card và dữ liệu có cấu trúc
 * (JSON-LD BlogPosting + BreadcrumbList). React 19 tự đưa title/meta/link lên <head>.
 */
const PostSeoHead = ({ post }) => {
  const { t } = useTranslation("blog");
  const origin = window.location.origin;
  const url = `${origin}/blog/${post.slug}`;
  const title = post.metaTitle || post.title;
  const description = post.metaDescription || post.summary || "";
  const image = post.thumbnailUrl;

  const article = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description,
    image: image ? [image] : undefined,
    datePublished: post.publishedAt ? dayjs(post.publishedAt).format() : undefined,
    dateModified: post.lastModifiedAt ? dayjs(post.lastModifiedAt).format() : undefined,
    author: post.author ? { "@type": "Person", name: post.author.fullName } : undefined,
    publisher: { "@type": "Organization", name: SITE_NAME, url: origin },
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    articleSection: post.category?.name,
    keywords: (post.tags || []).map((tag) => tag.name).join(", ") || undefined,
  };

  const breadcrumb = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: t("breadcrumb.home"), item: `${origin}/` },
      { "@type": "ListItem", position: 2, name: t("breadcrumb.news"), item: `${origin}/blog` },
      ...(post.category
        ? [{ "@type": "ListItem", position: 3, name: post.category.name, item: `${origin}/blog?category=${post.category.slug}` }]
        : []),
      { "@type": "ListItem", position: post.category ? 4 : 3, name: post.title, item: url },
    ],
  };

  return (
    <>
      <title>{`${title} | ${SITE_NAME}`}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={url} />
      <meta property="og:type" content="article" />
      <meta property="og:site_name" content={SITE_NAME} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={url} />
      {image && <meta property="og:image" content={image} />}
      {post.publishedAt && <meta property="article:published_time" content={dayjs(post.publishedAt).format()} />}
      {post.lastModifiedAt && <meta property="article:modified_time" content={dayjs(post.lastModifiedAt).format()} />}
      {post.category && <meta property="article:section" content={post.category.name} />}
      {(post.tags || []).map((tag) => (
        <meta key={tag.id} property="article:tag" content={tag.name} />
      ))}
      <meta name="twitter:card" content={image ? "summary_large_image" : "summary"} />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      {image && <meta name="twitter:image" content={image} />}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: toJsonLd(article) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: toJsonLd(breadcrumb) }} />
    </>
  );
};

export default PostSeoHead;
