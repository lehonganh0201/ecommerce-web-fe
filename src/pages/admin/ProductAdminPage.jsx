import React, { useCallback, useEffect, useState } from "react";
import { toast } from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import LayoutAdmin from "./LayoutAdmin";
import HeaderAdmin from "@/components/admin/HeaderAdmin";
import { motion } from "framer-motion";
import ProductFilters from "@/components/admin/productAdmin/ProductFilters";
import ProductList from "@/components/admin/productAdmin/ProductList";
import ProductViewModal from "@/components/admin/productAdmin/ProductViewModal";
import { exportProductsToExcel } from "@/components/admin/productAdmin/productExcel";
import DeleteProductModal from "@/components/admin/productAdmin/DeleteProductModal";
import { deleteProduct, getProducts, updateStatusProduct } from "@/apis/product";
import { getErrorMessage } from "@/utils/post/postHelpers";
import { useTranslation } from "react-i18next";

const SEARCH_DEBOUNCE_MS = 400;

const ProductAdminPage = () => {
  const { t } = useTranslation("adminProduct");
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [showModal, setShowModal] = useState(null);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [itemsPerPage, setItemsPerPage] = useState(5);
  const [searchInput, setSearchInput] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [hasNext, setHasNext] = useState(true);
  const [hasPrevious, setHasPrevious] = useState(true);
  const [apiPage, setApiPage] = useState(0);
  const [sortConfig, setSortConfig] = useState({ key: null, direction: null });
  const [statusFilter, setStatusFilter] = useState("All");
  const [reloadKey, setReloadKey] = useState(0);
  const [deleting, setDeleting] = useState(false);

  const reload = useCallback(() => setReloadKey((key) => key + 1), []);

  // Chỉ gọi API khi người dùng ngừng gõ.
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearchQuery(searchInput.trim());
      setApiPage(0);
    }, SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    let cancelled = false;
    const fetchProducts = async () => {
      try {
        const res = await getProducts({
          page: apiPage,
          size: itemsPerPage,
          keyword: searchQuery || undefined,
          ...(statusFilter !== "All" && { status: statusFilter }),
          sortedBy: sortConfig.key || "createdAt",
          sortDirection: sortConfig.direction || "desc",
        });
        if (cancelled) return;
        setProducts(res.data || []);
        setHasNext(res.meta.hasNext);
        setHasPrevious(res.meta.hasPrevious);
        setTotalItems(res.meta.totalElements);
        setTotalPages(res.meta.totalPages);
      } catch (err) {
        if (!cancelled) toast.error(getErrorMessage(err, t("toast.fetchProductsFailed")));
      }
    };
    fetchProducts();
    return () => {
      cancelled = true;
    };
  }, [apiPage, itemsPerPage, searchQuery, statusFilter, sortConfig, reloadKey, t]);

  const handleSort = (key) => {
    const direction = sortConfig.key === key && sortConfig.direction === "asc" ? "desc" : "asc";
    setSortConfig({ key, direction });
    setApiPage(0);
  };

  const handleItemsPerPageChange = (size) => {
    setItemsPerPage(size);
    setApiPage(0);
  };

  const handlePageChange = (page) => setApiPage(page - 1);

  const handleStatusFilterChange = (newStatus) => {
    setStatusFilter(newStatus);
    setApiPage(0);
  };

  const handleViewProduct = (product) => {
    setSelectedProduct(product);
    setShowModal("view");
  };

  const handleAddProduct = () => navigate("/admin/products/new");

  const handleEditProduct = (product) => navigate(`/admin/products/${product.id}/edit`);

  const handleDeleteProductClick = (product) => {
    setSelectedProduct(product);
    setShowModal("delete");
  };

  const handleDeleteProduct = async (id) => {
    setDeleting(true);
    try {
      await deleteProduct(id);
      toast.success(t("toast.deleteSuccess"));
      setShowModal(null);
      if (products.length === 1 && apiPage > 0) setApiPage(apiPage - 1);
      else reload();
    } catch (err) {
      // Ví dụ: sản phẩm đã có đơn hàng → backend trả thông báo gợi ý ẩn sản phẩm.
      toast.error(getErrorMessage(err, t("toast.deleteFailed")), { duration: 6000 });
    } finally {
      setDeleting(false);
    }
  };

  const handleExportExcel = () => exportProductsToExcel(products);

  const handleToggleActive = async (product) => {
    try {
      const newStatus = !product.isActive;
      await updateStatusProduct(product.id, newStatus);
      toast.success(t("toast.statusChangeSuccess"));
      if (statusFilter !== "All" && newStatus !== statusFilter) {
        setStatusFilter("All");
        toast(t("toast.switchedToAll"), { icon: "ℹ️" });
      } else {
        reload();
      }
    } catch (err) {
      toast.error(getErrorMessage(err, t("toast.statusChangeFailed")));
    }
  };

  return (
    <LayoutAdmin>
      <div className="flex-1 overflow-auto relative z-10">
        <HeaderAdmin title={t("page.title")} />
        <main className="max-w-7xl mx-auto py-6 px-4 lg:px-8">
          <motion.div initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5 }}>
            <ProductFilters
              searchQuery={searchInput}
              onSearchChange={setSearchInput}
              statusFilter={statusFilter}
              onStatusFilterChange={handleStatusFilterChange}
              onExportExcel={handleExportExcel}
              onAddProduct={handleAddProduct}
            />

            <ProductList
              products={products}
              apiPage={apiPage}
              currentPage={apiPage + 1}
              productsPerPage={itemsPerPage}
              totalProducts={totalItems}
              totalPages={totalPages}
              onPageChange={handlePageChange}
              onProductsPerPageChange={handleItemsPerPageChange}
              onViewProduct={handleViewProduct}
              onEditProduct={handleEditProduct}
              onDeleteProduct={handleDeleteProductClick}
              hasNext={hasNext}
              hasPrevious={hasPrevious}
              onSort={handleSort}
              sortConfig={sortConfig}
              onToggleActive={handleToggleActive}
            />
            {showModal === "view" && selectedProduct && (
              <ProductViewModal
                product={selectedProduct}
                onClose={() => setShowModal(null)}
                onEdit={handleEditProduct}
              />
            )}

            {showModal === "delete" && selectedProduct && (
              <DeleteProductModal
                isOpen={true}
                onClose={() => setShowModal(null)}
                onConfirm={handleDeleteProduct}
                product={selectedProduct}
                loading={deleting}
              />
            )}
          </motion.div>
        </main>
      </div>
    </LayoutAdmin>
  );
};

export default ProductAdminPage;
