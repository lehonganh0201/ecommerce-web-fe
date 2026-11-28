import LayoutBlog from "@/pages/blog/LayoutBlog";
import React, { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import BlogCard from "./BlogCard";
import PaginationBlog from "./PaginationBlog";
import { getPostCategories, getPublishedPosts } from "@/apis/post";
import { useTranslation } from "react-i18next";
import { SITE_NAME } from "@/utils/post/postHelpers";

const PAGE_SIZE = 5;

const BlogList = () => {
	const { t } = useTranslation("blog");
	const [searchParams, setSearchParams] = useSearchParams();
	const categorySlug = searchParams.get("category") || "";
	const tagSlug = searchParams.get("tag") || "";
	const currentPage = Number(searchParams.get("page")) || 1;

	const [blogs, setBlogs] = useState([]);
	const [totalPages, setTotalPages] = useState(1);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState(false);
	const [categoryName, setCategoryName] = useState("");

	useEffect(() => {
		let cancelled = false;
		setLoading(true);
		setError(false);
		getPublishedPosts({
			page: currentPage - 1,
			size: PAGE_SIZE,
			category: categorySlug,
			tag: tagSlug,
		})
			.then((res) => {
				if (cancelled) return;
				setBlogs(res.data);
				setTotalPages(Math.max(1, res.meta?.totalPages || 1));
			})
			.catch(() => !cancelled && setError(true))
			.finally(() => !cancelled && setLoading(false));
		return () => {
			cancelled = true;
		};
	}, [currentPage, categorySlug, tagSlug]);

	useEffect(() => {
		if (!categorySlug) {
			setCategoryName("");
			return;
		}
		getPostCategories()
			.then((res) => setCategoryName(res.data.find((c) => c.slug === categorySlug)?.name || ""))
			.catch(() => setCategoryName(""));
	}, [categorySlug]);

	const handlePageChange = (pageNumber) => {
		const next = new URLSearchParams(searchParams);
		next.set("page", pageNumber);
		setSearchParams(next);
		window.scrollTo({ top: 0, behavior: "smooth" });
	};

	const containerVariants = {
		hidden: { opacity: 0 },
		visible: {
			opacity: 1,
			transition: {
				staggerChildren: 0.2,
			},
		},
	};

	const heading = categoryName
		? t("list.categoryHeading", { name: categoryName })
		: tagSlug
			? t("list.tagHeading", { tag: tagSlug })
			: t("breadcrumb.news");

	return (
		<LayoutBlog>
			<title>{`${heading} | ${SITE_NAME}`}</title>
			<meta name="description" content={t("list.metaDescription")} />
			<link rel="canonical" href={`${window.location.origin}/blog${categorySlug ? `?category=${categorySlug}` : ""}`} />

			<div className="mb-7">
				<Link to="/" className="hover:text-[#ff6347]">{t("breadcrumb.home")}</Link>
				<span>{" > "}</span>
				{categorySlug || tagSlug ? (
					<>
						<Link to="/blog" className="hover:text-[#ff6347]">{t("breadcrumb.news")}</Link>
						<span>{" > "}</span>
						<span className="font-bold text-[#ff6347]">{heading}</span>
					</>
				) : (
					<span className="font-bold text-[#ff6347]">{t("breadcrumb.news")}</span>
				)}
			</div>

			{loading ? (
				<div className="space-y-8">
					{Array.from({ length: 3 }).map((_, index) => (
						<div key={index} className="h-48 bg-white rounded-lg shadow animate-pulse" />
					))}
				</div>
			) : error ? (
				<div className="bg-white rounded-lg shadow p-8 text-center text-gray-600">
					{t("list.loadError")}
				</div>
			) : blogs.length === 0 ? (
				<div className="bg-white rounded-lg shadow p-8 text-center text-gray-600">
					{categorySlug || tagSlug ? t("list.emptyFiltered") : t("list.empty")}
				</div>
			) : (
				<motion.div
					variants={containerVariants}
					initial="hidden"
					animate="visible"
					className="space-y-8"
				>
					{blogs.map((blog, index) => (
						<BlogCard key={blog.id} blog={blog} index={index} />
					))}
				</motion.div>
			)}
			{totalPages > 1 && (
				<PaginationBlog
					currentPage={currentPage}
					totalPages={totalPages}
					onPageChange={handlePageChange}
				/>
			)}
		</LayoutBlog>
	);
};

export default BlogList;
