import React from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { Clock, Eye, SquareUser } from "lucide-react";
import { useTranslation } from "react-i18next";
import { formatDate, formatNumber } from "@/utils/post/postHelpers";

const BlogCard = ({ blog, index }) => {
	const { t } = useTranslation("blog");
	const cardVariants = {
		hidden: { opacity: 0, y: 50 },
		visible: {
			opacity: 1,
			y: 0,
			transition: {
				duration: 0.5,
				delay: index * 0.1,
			},
		},
		hover: {
			scale: 1.02,
			boxShadow:
				"0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)",
			transition: { duration: 0.3 },
		},
	};
	const thumbnail = blog.thumbnailSmallUrl || blog.thumbnailUrl;
	return (
		<motion.article
			variants={cardVariants}
			whileHover="hover"
			className="bg-white rounded-lg shadow overflow-hidden"
		>
			<Link to={`/blog/${blog.slug}`}>
				<div className="md:flex">
					<div className="md:w-1/3 bg-gray-100">
						{thumbnail && (
							<img
								src={thumbnail}
								alt={blog.title}
								loading="lazy"
								className=" h-48 md:h-full w-full object-cover"
							/>
						)}
					</div>
					<div className="md:w-2/3 p-6">
						<div className="flex flex-wrap items-center text-sm text-gray-500 mb-2 gap-x-2">
							<time dateTime={blog.publishedAt}>{formatDate(blog.publishedAt)}</time>
							{blog.category && (
								<>
									<span>•</span>
									<span>{blog.category.name}</span>
								</>
							)}
							<span>•</span>
							<span className="inline-flex items-center gap-1">
								<Clock size={14} /> {t("readingTime", { count: blog.readingTime })}
							</span>
						</div>
						<h2 className="text-xl font-bold text-gray-800 mb-3">
							{blog.title}
						</h2>
						<p className="text-gray-600 mb-4 line-clamp-3">
							{blog.summary}
						</p>
						<div className="flex items-center">
							<div className="flex items-center">
								<SquareUser className="w-6 h-6 mr-2" />
								<span className="text-sm text-gray-600">
									{blog.author?.fullName || "CreaT"}
								</span>
							</div>
							<span className="ml-4 inline-flex items-center gap-1 text-sm text-gray-400">
								<Eye size={14} /> {formatNumber(blog.viewCount)}
							</span>
							<div className="ml-auto">
								<span className="text-[#ff6347] hover:underline text-sm">
									{t("card.readMore")}
								</span>
							</div>
						</div>
					</div>
				</div>
			</Link>
		</motion.article>
	);
};

export default BlogCard;
