import React, { useMemo } from "react";
import DOMPurify from "dompurify";
import "./postContent.css";

const YOUTUBE_EMBED = /^https:\/\/(www\.)?(youtube\.com|youtube-nocookie\.com)\/embed\//;

// Lớp bảo vệ thứ hai (backend đã sanitize): chỉ giữ iframe YouTube
DOMPurify.addHook("uponSanitizeElement", (node, data) => {
  if (data.tagName === "iframe" && !YOUTUBE_EMBED.test(node.getAttribute("src") || "")) {
    node.parentNode?.removeChild(node);
  }
});

const sanitizePostHtml = (html) =>
  DOMPurify.sanitize(html || "", {
    ADD_TAGS: ["iframe"],
    ADD_ATTR: ["allowfullscreen", "frameborder", "target", "loading", "decoding", "srcset", "sizes", "download"],
  });

/** Hiển thị HTML bài viết với cùng kiểu dáng như trong editor. */
const PostContentView = ({ html, className = "" }) => {
  const safeHtml = useMemo(() => sanitizePostHtml(html), [html]);
  return <div className={`post-content ${className}`} dangerouslySetInnerHTML={{ __html: safeHtml }} />;
};

export default PostContentView;
