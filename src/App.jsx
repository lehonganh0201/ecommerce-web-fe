import Aos from "aos";
import React, { Suspense, lazy, useEffect } from "react";
import "aos/dist/aos.css";
import { Toaster } from "react-hot-toast";
import { useRoutes } from "react-router-dom";
import { ConfigProvider } from "antd";
import antdViVN from "antd/locale/vi_VN";
import antdEnUS from "antd/locale/en_US";
import { useTranslation } from "react-i18next";
import Home from "./pages/home/Home";
import Auth from "./pages/auth/Auth";
import VerifyOTP from "./components/auth/verifyOTP/VerifyOTP";
import ContactPage from "./pages/contact/ContactPage";
import BlogList from "./components/blog/BlogList";
import BlogDetail from "./components/blog/BlogDetail";
import SearchResultPage from "./pages/blog/SearchResultPage";
import DetailProduct from "./pages/product/DetailProduct/DetailProduct";
import ProductsByCategory from "./pages/productsByCategory/ProductsByCategory";
import Cart from "./pages/cart/Cart";
import FollowingProducts from "./pages/followingProducts/FollowingProducts";
import Profile from "./pages/profile/Profile";
import References from "./pages/references/References";
import Search from "./pages/product/search/Search";
import Order from "./pages/order/Order";
import ProtectedRoute from "./components/auth/protectedRoute/ProtectedRoute";
import ChatWidget from "./components/chat/chatWidget/ChatWidget";

// Trang quản trị (antd table, recharts, Tiptap, xlsx) và bản đồ chỉ tải khi cần, khách mua hàng không phải tải chúng.
const CategoryAdminPage = lazy(() => import("./pages/admin/CategoryAdminPage"));
const ProductAdminPage = lazy(() => import("./pages/admin/ProductAdminPage"));
const ProductEditorPage = lazy(() => import("./pages/admin/ProductEditorPage"));
const OrderAdminPage = lazy(() => import("./pages/admin/OrderAdminPage"));
const UserAdminPage = lazy(() => import("./pages/admin/UserAdminPage"));
const WarehouseAdminPage = lazy(() => import("./pages/admin/WarehouseAdminPage"));
const DashboardAdminPage = lazy(() => import("./pages/admin/DashboardAdminPage"));
const PostAdminPage = lazy(() => import("./pages/admin/PostAdminPage"));
const PostEditorPage = lazy(() => import("./pages/admin/PostEditorPage"));
const MarketSystemPage = lazy(() => import("./pages/market-system/MarketSystemPage"));

const PageFallback = () => (
  <div className="flex items-center justify-center min-h-[50vh]" aria-busy="true">
    <div className="w-10 h-10 border-4 border-gray-200 border-t-[#ff6347] rounded-full animate-spin" />
  </div>
);

function App() {
  // Re-render toàn app khi đổi ngôn ngữ (antd locale, các nhãn lấy từ getter)
  const { i18n } = useTranslation();
  useEffect(() => {
    Aos.init({
      duration: 1000, // Thời gian hiệu ứng (ms)
      once: true, // Chỉ chạy một lần khi cuộn
    });
  }, []);
  const routes = useRoutes([
    {
      path: "/",
      element: <Home />,
    },
    {
      path: "/product/:id",
      element: <DetailProduct />,
    },
    {
      path: "/search",
      element: <Search />,
    },
    {
      path: "/productsByCategory/:id",
      element: <ProductsByCategory />,
    },
    {
      path: "/followingProducts",
      element: <FollowingProducts />,
    },
    {
      path: "/cart",
      element: <Cart />,
    },
    {
      path: "/order",
      element: (
        <ProtectedRoute>
          <Order />
        </ProtectedRoute>
      ),
    },
    {
      path: "/profile",
      element: (
        <ProtectedRoute>
          <Profile />
        </ProtectedRoute>
      ),
    },
    {
      path: "/references",
      element: <References />,
    },
    {
      path: "/blog",
      element: <BlogList />,
    },
    {
      path: "/blog/:slug",
      element: <BlogDetail />,
    },
    {
      path: "/search-blog",
      element: <SearchResultPage />,
    },
    {
      path: "/contact",
      element: <ContactPage />,
    },
    {
      path: "/market-system",
      element: <MarketSystemPage />,
    },
    {
      path: "/auth",
      element: <Auth />,
    },
    {
      path: "/verifyOTP",
      element: <VerifyOTP />,
    },
    {
      path: "/admin/",
      element: (
        <ProtectedRoute requiredRole="ROLE_ADMIN">
          <DashboardAdminPage />
        </ProtectedRoute>
      ),
    },
    {
      path: "/admin/products",
      element: (
        <ProtectedRoute requiredRole="ROLE_ADMIN">
          <ProductAdminPage />
        </ProtectedRoute>
      ),
    },
    {
      path: "/admin/products/new",
      element: (
        <ProtectedRoute requiredRole="ROLE_ADMIN">
          <ProductEditorPage />
        </ProtectedRoute>
      ),
    },
    {
      path: "/admin/products/:id/edit",
      element: (
        <ProtectedRoute requiredRole="ROLE_ADMIN">
          <ProductEditorPage />
        </ProtectedRoute>
      ),
    },
    {
      path: "/admin/categories",
      element: (
        <ProtectedRoute requiredRole="ROLE_ADMIN">
          <CategoryAdminPage />
        </ProtectedRoute>
      ),
    },
    {
      path: "/admin/orders",
      element: (
        <ProtectedRoute requiredRole="ROLE_ADMIN">
          <OrderAdminPage />
        </ProtectedRoute>
      ),
    },
    {
      path: "/admin/accounts",
      element: (
        <ProtectedRoute requiredRole="ROLE_ADMIN">
          <UserAdminPage />
        </ProtectedRoute>
      ),
    },
    {
      path: "/admin/inventory",
      element: (
        <ProtectedRoute requiredRole="ROLE_ADMIN">
          <WarehouseAdminPage />
        </ProtectedRoute>
      ),
    },
    {
      path: "/admin/posts",
      element: (
        <ProtectedRoute requiredRole="ROLE_ADMIN">
          <PostAdminPage />
        </ProtectedRoute>
      ),
    },
    {
      path: "/admin/posts/new",
      element: (
        <ProtectedRoute requiredRole="ROLE_ADMIN">
          <PostEditorPage />
        </ProtectedRoute>
      ),
    },
    {
      path: "/admin/posts/:id/edit",
      element: (
        <ProtectedRoute requiredRole="ROLE_ADMIN">
          <PostEditorPage />
        </ProtectedRoute>
      ),
    },
  ]);
  return (
    <ConfigProvider locale={i18n.resolvedLanguage === "en" ? antdEnUS : antdViVN}>
      <Toaster
        position="top-center"
        reverseOrder={false}
        toastOptions={{
          // Đủ lâu để đọc hết câu; lỗi giữ lâu hơn vì thường cần làm theo
          duration: 3000,
          error: { duration: 5000 },
        }}
        limit={10}
      />
      <Suspense fallback={<PageFallback />}>{routes}</Suspense>
      <ChatWidget />
    </ConfigProvider>
  );
}

export default App;
