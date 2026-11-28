import React, { useEffect, useState } from "react";
import LayoutBlog from "./LayoutBlog";
import { Link, useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import { SquareUser } from "lucide-react";
import PaginationBlog from "@/components/blog/PaginationBlog";
import { getPublishedPosts } from "@/apis/post";
import { useTranslation } from "react-i18next";
import { formatDate, SITE_NAME } from "@/utils/post/postHelpers";

const PAGE_SIZE = 9;

const SearchResultPage = () => {
	const { t } = useTranslation("blog");
	const [searchParams, setSearchParams] = useSearchParams();
	const searchTerm = searchParams.get("q") || "";
	const currentPage = Number(searchParams.get("page")) || 1;
	const [searchResults, setSearchResults] = useState([]);
	const [total, setTotal] = useState(0);
	const [totalPages, setTotalPages] = useState(1);
	const [loading, setLoading] = useState(false);

	useEffect(() => {
		if (searchTerm.trim() === "") {
			setSearchResults([]);
			setTotal(0);
			return undefined;
		}
		let cancelled = false;
		setLoading(true);
		getPublishedPosts({ keyword: searchTerm.trim(), page: currentPage - 1, size: PAGE_SIZE })
			.then((res) => {
				if (cancelled) return;
				setSearchResults(res.data);
				setTotal(res.meta?.totalElements || 0);
				setTotalPages(Math.max(1, res.meta?.totalPages || 1));
			})
			.catch(() => !cancelled && setSearchResults([]))
			.finally(() => !cancelled && setLoading(false));
		return () => {
			cancelled = true;
		};
	}, [searchTerm, currentPage]);

	const handlePageChange = (page) => {
		setSearchParams({ q: searchTerm, page });
		window.scrollTo({ top: 0, behavior: "smooth" });
	};

	return (
		<LayoutBlog>
			<title>{`${t("search.pageTitle", { term: searchTerm })} | ${SITE_NAME}`}</title>
			<meta name="robots" content="noindex, follow" />
			<div className="mb-6">
				<div className="flex items-center gap-2 text-sm text-gray-500 mb-4">
					<Link to="/" className="hover:text-[#ff6347] duration-200">
						{t("breadcrumb.home")}
					</Link>
					<span>&gt;</span>
					<span className="text-[#ff6347] font-bold">{t("common:action.search")}</span>
				</div>

				<h1 className="text-2xl font-bold text-gray-800 mb-6">
					{loading ? t("search.searching") : t("search.resultCount", { count: total })}
					{!loading && searchTerm && <span>{t("search.forTerm", { term: searchTerm })}</span>}
				</h1>

				{searchResults.length > 0 ? (
					<>
						<div className="grid grid-cols-1 md:grid-cols-3 gap-6">
							{searchResults.map((blog) => (
								<motion.div
									key={blog.id}
									className="bg-white rounded-lg shadow overflow-hidden"
									initial={{ opacity: 0, y: 20 }}
									animate={{ opacity: 1, y: 0 }}
									transition={{ duration: 0.4 }}
									whileHover={{
										scale: 1.02,
										boxShadow:
											"0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)",
										transition: { duration: 0.3 },
									}}
								>
									<Link to={`/blog/${blog.slug}`}>
										<div className="relative bg-gray-100">
											<img
												src={blog.thumbnailSmallUrl || blog.thumbnailUrl || "/vite.svg"}
												alt={blog.title}
												loading="lazy"
												className="w-full h-48 object-cover"
											/>
											<div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black to-transparent p-4">
												<div className="flex items-center gap-2">
													{blog.category && (
														<span className="text-white text-xs font-medium px-2 py-1 bg-[#ff6347] rounded-full">
															{blog.category.name}
														</span>
													)}
													<span className="text-white text-xs">{formatDate(blog.publishedAt)}</span>
												</div>
											</div>
										</div>
										<div className="p-4">
											<h3 className="text-lg font-semibold text-gray-800 mb-2 line-clamp-2">{blog.title}</h3>
											<div className="flex items-center text-sm text-gray-500 mb-2">
												<SquareUser className="w-6 h-6 mr-2" />
												<span>{blog.author?.fullName || SITE_NAME}</span>
											</div>
											<p className="text-gray-600 text-sm mb-3 line-clamp-3">{blog.summary}</p>
										</div>
									</Link>
								</motion.div>
							))}
						</div>
						{totalPages > 1 && (
							<PaginationBlog currentPage={currentPage} totalPages={totalPages} onPageChange={handlePageChange} />
						)}
					</>
				) : (
					!loading && (
						<div className="bg-white rounded-lg shadow p-8 text-center">
							<img
								src="https://static.vecteezy.com/system/resources/previews/006/208/684/non_2x/search-no-result-concept-illustration-flat-design-eps10-modern-graphic-element-for-landing-page-empty-state-ui-infographic-icon-vector.jpg"
								alt={t("search.noResultAlt")}
								className="w-32 h-32 mx-auto mb-4"
							/>
							<h2 className="text-xl font-semibold text-gray-800 mb-2">{t("search.noResultTitle")}</h2>
							<p className="text-gray-600 mb-6">
								{t("search.noResultMessage", { term: searchTerm })}
							</p>
							<Link
								to="/blog"
								className="px-4 py-2 border bg-[#ff7f00] text-white rounded-md hover:bg-[#ffff] hover:text-[#ff7f00] hover:boder-[#ff7f00] transition"
							>
								{t("search.viewAllPosts")}
							</Link>
						</div>
					)
				)}
			</div>
		</LayoutBlog>
	);
};

export default SearchResultPage;
