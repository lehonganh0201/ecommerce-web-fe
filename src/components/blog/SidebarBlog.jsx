import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import SearchBox from "./SearchBox";
import { getPopularTags, getPostCategories, getPublishedPosts } from "@/apis/post";
import { useTranslation } from "react-i18next";
import { formatDate } from "@/utils/post/postHelpers";

const SidebarBlog = ({ onBlogSelect }) => {
	const { t } = useTranslation("blog");
	const [featured, setFeatured] = useState(null);
	const [latest, setLatest] = useState([]);
	const [categories, setCategories] = useState([]);
	const [popularTags, setPopularTags] = useState([]);

	useEffect(() => {
		// Bài nổi bật do admin ghim; nếu chưa có thì lấy bài được xem nhiều nhất
		getPublishedPosts({ featured: true, size: 1 })
			.then((res) =>
				res.data[0]
					? res.data[0]
					: getPublishedPosts({ size: 1, sortedBy: "viewCount" }).then((fallback) => fallback.data[0])
			)
			.then((post) => setFeatured(post || null))
			.catch(() => setFeatured(null));
		getPublishedPosts({ size: 4 })
			.then((res) => setLatest(res.data))
			.catch(() => setLatest([]));
		getPostCategories()
			.then((res) => setCategories(res.data.filter((category) => category.postCount > 0)))
			.catch(() => setCategories([]));
		getPopularTags(12)
			.then((res) => setPopularTags(res.data))
			.catch(() => setPopularTags([]));
	}, []);

	return (
		<aside className="bg-white rounded-lg shadow p-6 space-y-8">
			<SearchBox />

			{featured && (
				<motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
					<h2 className="text-xl font-bold text-gray-800 mb-4">{t("sidebar.featured")}</h2>
					<div className="mb-6 cursor-pointer" onClick={() => onBlogSelect(featured.slug)}>
						{(featured.thumbnailSmallUrl || featured.thumbnailUrl) && (
							<img
								src={featured.thumbnailSmallUrl || featured.thumbnailUrl}
								alt={featured.title}
								loading="lazy"
								className="w-full h-50 object-cover rounded-lg mb-2"
							/>
						)}
						<h3 className="font-semibold text-gray-800 mb-2 hover:text-[#ff6347] duration-300">{featured.title}</h3>
					</div>
				</motion.div>
			)}

			<div className="space-y-6">
				{popularTags.length > 0 && (
					<motion.div
						initial={{ opacity: 0, x: -20 }}
						animate={{ opacity: 1, x: 0 }}
						transition={{ duration: 0.5, delay: 0.2 }}
					>
						<h2 className="text-xl font-bold text-gray-800 mb-4">{t("sidebar.popularTags")}</h2>
						<div className="flex flex-wrap gap-2">
							{popularTags.map((tag) => (
								<Link
									key={tag.id}
									to={`/blog?tag=${tag.slug}`}
									className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm hover:bg-gray-200 transition"
								>
									{tag.name}
								</Link>
							))}
						</div>
					</motion.div>
				)}

				{categories.length > 0 && (
					<motion.div
						initial={{ opacity: 0, x: -20 }}
						animate={{ opacity: 1, x: 0 }}
						transition={{ duration: 0.5, delay: 0.4 }}
					>
						<h2 className="text-xl font-bold text-gray-800 mb-4">{t("sidebar.categories")}</h2>
						<ul className="space-y-2">
							{categories.map((category) => (
								<li key={category.id}>
									<Link
										to={`/blog?category=${category.slug}`}
										className="flex items-center justify-between text-gray-700 hover:text-[#ff7f00] transition w-full"
									>
										<span>{category.name}</span>
										<span className="bg-gray-100 px-2 py-1 rounded-full text-xs">{category.postCount}</span>
									</Link>
								</li>
							))}
						</ul>
					</motion.div>
				)}

				{latest.length > 0 && (
					<motion.div
						initial={{ opacity: 0, x: -20 }}
						animate={{ opacity: 1, x: 0 }}
						transition={{ duration: 0.5, delay: 0.6 }}
					>
						<h2 className="text-xl font-bold text-gray-800 mb-4">{t("sidebar.latest")}</h2>
						<ul className="space-y-4">
							{latest.map((blog) => (
								<li key={blog.id}>
									<div
										className="flex items-start gap-2 cursor-pointer hover:bg-gray-50 p-2 rounded-md transition"
										onClick={() => onBlogSelect(blog.slug)}
									>
										<img
											src={blog.thumbnailSmallUrl || blog.thumbnailUrl || "/vite.svg"}
											alt={blog.title}
											loading="lazy"
											className="w-16 h-16 object-cover rounded bg-gray-100 flex-shrink-0"
										/>
										<div>
											<h4 className="text-sm font-medium text-gray-800 line-clamp-2">{blog.title}</h4>
											<p className="text-xs text-gray-500 mt-1">{formatDate(blog.publishedAt)}</p>
										</div>
									</div>
								</li>
							))}
						</ul>
					</motion.div>
				)}
			</div>
		</aside>
	);
};

export default SidebarBlog;
