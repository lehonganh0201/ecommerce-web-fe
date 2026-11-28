/* eslint-disable */
import React, { useState } from "react";
import {
  BarChart2,
  DollarSign,
  Menu,
  Newspaper,
  Package,
  ShoppingBag,
  TrendingUp,
  Users,
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { Link, useLocation } from "react-router-dom";
import i18n from "@/i18n";

// label là getter: luôn trả về bản dịch theo ngôn ngữ hiện tại
const sidebarItem = (key, icon, color, href) => ({
  icon,
  color,
  href,
  get name() {
    return i18n.t(`adminLayout:sidebar.${key}`);
  },
});

const SIDEBAR_ITEMS = [
  sidebarItem("dashboard", BarChart2, "#6366f1", "/admin"),
  sidebarItem("accounts", Users, "#3B82F6", "/admin/accounts"),
  sidebarItem("categories", TrendingUp, "#8B5CF6", "/admin/categories"),
  sidebarItem("products", ShoppingBag, "#EC4899", "/admin/products"),
  sidebarItem("inventory", Package, "#F59E0B", "/admin/inventory"),
  sidebarItem("orders", DollarSign, "#10b981", "/admin/orders"),
  sidebarItem("posts", Newspaper, "#0ea5e9", "/admin/posts"),
];

const SidebarAdmin = () => {
  useTranslation("adminLayout"); // re-render khi đổi ngôn ngữ
  const location = useLocation();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  return (
    <motion.div
      className={`relative z-10 transition-all duration-300 ease-in-out flex-shrink-0 ${
        isSidebarOpen ? "w-64" : "w-20"
      }`}
      animate={{
        width: isSidebarOpen ? 256 : 80,
      }}
    >
      <div className="text-gray-100 h-full bg-[#FF8901] bg-opacity-50 backdrop-blur-md p-4 flex flex-col">
        {isSidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.2, delay: 0.3 }}
            className="flex items-center justify-center"
          >
            <p>
              <Link to={"/"} className="text-2xl font-bold justify-center ">
                CreaT
              </Link>
            </p>
          </motion.div>
        )}

        <nav className="mt-8 flex-grow">
          {SIDEBAR_ITEMS.map((item, index) => (
            <Link key={item.href} to={item.href}>
              <motion.div
                className={`flex items-center p-4 text-sm font-medium rounded-lg bg-[#FFB056] transition-colors mb-2 ${
                  (location.pathname === item.href || (item.href === "/admin/posts" && location.pathname.startsWith("/admin/posts/"))) ? "bg-[#FFC107] " : ""
                }`}
              >
                <item.icon
                  size={20}
                  style={{
                    color: item.color,
                    minWidth: "20px",
                  }}
                />
                <AnimatePresence>
                  {isSidebarOpen && (
                    <motion.span
                      className="ml-4 whitespace-nowrap"
                      initial={{ opacity: 0, width: 0 }}
                      animate={{
                        opacity: 1,
                        width: "auto",
                      }}
                      transition={{
                        duration: 0.2,
                        delay: 0.3,
                      }}
                    >
                      {item.name}
                    </motion.span>
                  )}
                </AnimatePresence>
              </motion.div>
            </Link>
          ))}
        </nav>
        <div className="flex items-center justify-center">
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="p-2 rounded-full hover:bg-[#FF8901] transition-colors max-w-fit"
          >
            <Menu size={24} />
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
};

export default SidebarAdmin;