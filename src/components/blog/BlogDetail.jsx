import React, { useEffect, useState } from "react";
import LayoutBlog from "@/pages/blog/LayoutBlog";
import { Link, useNavigate, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import { Clock, Eye } from "lucide-react";
import PostContentView from "@/components/postEditor/PostContentView";
import PostSeoHead from "./PostSeoHead";
import TableOfContents from "./TableOfContents";
import ShareButtons from "./ShareButtons";
import PostProducts from "./PostProducts";
import { getPostBySlug, getRelatedPosts } from "@/apis/post";
import { useTranslation } from "react-i18next";
import { formatDate, formatNumber, SITE_NAME } from "@/utils/post/postHelpers";

const stripSpaces = (text) => (text || "").replace(/\s+/g, "");

// Summary bị bỏ trống thì backend tự cắt từ đầu nội dung -> không hiển thị lại trên trang chi tiết
const isAutoSummary = (summary, html) => {
	const summaryText = stripSpaces(summary.replace(/…$/, ""));
	const contentText = stripSpaces(new DOMParser().parseFromString(html || "", "text/html").body.textContent);
	return contentText.startsWith(summaryText);
};

const BlogDetail = () => {
	const { t } = useTranslation("blog");
	const navigate = useNavigate();
	const { slug } = useParams();
	const [blog, setBlog] = useState(null);
	const [related, setRelated] = useState([]);
	const [status, setStatus] = useState("loading");

	useEffect(() => {
		let cancelled = false;
		setStatus("loading");
		getPostBySlug(slug)
			.then((res) => {
				if (cancelled) return;
				const post = res.data;
				// Slug cũ (bài đã đổi đường dẫn): chuyển sang đường dẫn mới
				if (post.slug !== slug) {
					navigate(`/blog/${post.slug}${window.location.hash}`, { replace: true });
					return;
				}
				setBlog(post);
				setStatus("ready");
				window.scrollTo({ top: 0 });
				getRelatedPosts(post.id, 3)
					.then((relatedRes) => !cancelled && setRelated(relatedRes.data))
					.catch(() => setRelated([]));
			})
			.catch((error) => {
				if (!cancelled) setStatus(error?.response?.status === 404 ? "notFound" : "error");
			});
		return () => {
			cancelled = true;
		};
	}, [slug, navigate]);

	// Mở link có #muc-luc: cuộn tới heading sau khi nội dung hiển thị
	useEffect(() => {
		if (status === "ready" && window.location.hash) {
			document.getElementById(decodeURIComponent(window.location.hash.slice(1)))?.scrollIntoView();
		}
	}, [status]);

	if (status === "loading") {
		return (
			<LayoutBlog>
				<div className="bg-white rounded-lg shadow-lg p-8 space-y-4 animate-pulse">
					<div className="h-4 bg-gray-200 rounded w-1/3" />
					<div className="h-8 bg-gray-200 rounded w-3/4" />
					<div className="h-64 bg-gray-100 rounded" />
				</div>
			</LayoutBlog>
		);
	}

	if (status !== "ready") {
		return (
			<LayoutBlog>
				<title>{`${t("detail.notFoundTitle")} | ${SITE_NAME}`}</title>
				<meta name="robots" content="noindex" />
				<div className="bg-white rounded-lg shadow p-8 text-center">
					<h1 className="text-xl font-semibold text-gray-800 mb-2">
						{status === "notFound" ? t("detail.notFoundTitle") : t("detail.loadErrorTitle")}
					</h1>
					<p className="text-gray-600 mb-6">
						{status === "notFound"
							? t("detail.notFoundMessage")
							: t("detail.loadErrorMessage")}
					</p>
					<Link to="/blog" className="px-4 py-2 bg-[#ff7f00] text-white rounded-md hover:opacity-90">
						{t("detail.otherPosts")}
					</Link>
				</div>
			</LayoutBlog>
		);
	}

	const pageUrl = `${window.location.origin}/blog/${blog.slug}`;
	const showHero = blog.thumbnailUrl && !(blog.contentHtml || "").includes(blog.thumbnailUrl);
	const showSummary = blog.summary && !isAutoSummary(blog.summary, blog.contentHtml);

	return (
		<LayoutBlog>
			<PostSeoHead post={blog} />
			<motion.div
				initial={{ opacity: 0, y: 20 }}
				animate={{ opacity: 1, y: 0 }}
				transition={{ duration: 0.5 }}
			>
				<nav aria-label="breadcrumb" className="text-sm text-gray-500 mb-3">
					<Link to="/" className="hover:text-[#ff6347] duration-300">{t("breadcrumb.home")}</Link>
					<span>{" > "}</span>
					<Link to="/blog" className="hover:text-[#ff6347] duration-300">{t("breadcrumb.news")}</Link>
					{blog.category && (
						<>
							<span>{" > "}</span>
							<Link to={`/blog?category=${blog.category.slug}`} className="hover:text-[#ff6347] duration-300">
								{blog.category.name}
							</Link>
						</>
					)}
				</nav>
				<article className="bg-white rounded-lg shadow-lg overflow-hidden">
					<div className="p-6 md:p-8">
						<div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-gray-500 mb-4">
							<time dateTime={blog.publishedAt}>{formatDate(blog.publishedAt)}</time>
							{blog.category && (
								<>
									<span>•</span>
									<Link to={`/blog?category=${blog.category.slug}`} className="hover:text-[#ff6347]">
										{blog.category.name}
									</Link>
								</>
							)}
							{blog.author && (
								<>
									<span>•</span>
									<span>{t("detail.byAuthor", { name: blog.author.fullName })}</span>
								</>
							)}
							<span>•</span>
							<span className="inline-flex items-center gap-1">
								<Clock size={14} /> {t("readingTime", { count: blog.readingTime })}
							</span>
							<span>•</span>
							<span className="inline-flex items-center gap-1">
								<Eye size={14} /> {t("detail.views", { count: blog.viewCount ?? 0, views: formatNumber(blog.viewCount) })}
							</span>
						</div>

						<h1 className="text-3xl font-bold text-gray-800 mb-4">{blog.title}</h1>
						{showSummary && <p className="text-lg text-gray-600 mb-6 font-medium">{blog.summary}</p>}

						{showHero && (
							<img
								src={blog.thumbnailUrl}
								alt={blog.title}
								className="w-full h-auto rounded-lg mb-6"
								fetchPriority="high"
							/>
						)}

						<TableOfContents items={blog.toc} />

						<PostContentView html={blog.contentHtml} />

						<PostProducts products={blog.products} />

						<div className="mt-8 pt-6 border-t border-gray-200 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
							<div className="flex flex-wrap gap-2">
								{(blog.tags || []).map((tag) => (
									<Link
										key={tag.id}
										to={`/blog?tag=${tag.slug}`}
										className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm hover:bg-gray-200 transition"
									>
										#{tag.name}
									</Link>
								))}
							</div>
							<ShareButtons url={pageUrl} title={blog.title} />
						</div>
					</div>
				</article>

				{related.length > 0 && (
					<section className="mt-10">
						<h2 className="text-xl font-bold text-gray-800 mb-4">{t("detail.related")}</h2>
						<div className="grid grid-cols-1 md:grid-cols-3 gap-6">
							{related.map((post) => (
								<Link
									key={post.id}
									to={`/blog/${post.slug}`}
									className="bg-white rounded-lg shadow overflow-hidden hover:shadow-md transition"
								>
									<div className="h-40 bg-gray-100">
										{(post.thumbnailSmallUrl || post.thumbnailUrl) && (
											<img
												src={post.thumbnailSmallUrl || post.thumbnailUrl}
												alt={post.title}
												loading="lazy"
												className="w-full h-full object-cover"
											/>
										)}
									</div>
									<div className="p-4">
										<p className="text-xs text-gray-500 mb-1">{formatDate(post.publishedAt)}</p>
										<h3 className="font-semibold text-gray-800 line-clamp-2">{post.title}</h3>
									</div>
								</Link>
							))}
						</div>
					</section>
				)}
			</motion.div>
		</LayoutBlog>
	);
};

export default BlogDetail;
