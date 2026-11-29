/* eslint-disable */
import React, { useEffect, useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import { getErrorMessage } from "@/utils/post/postHelpers";
import { useTranslation } from "react-i18next";
import LayoutAdmin from "./LayoutAdmin";
import HeaderAdmin from "@/components/admin/HeaderAdmin";
import { motion } from "framer-motion";
import CategoryViewModal from "@/components/admin/categoryAdmin/CategoryViewModal";
import CategoryFormModal from "@/components/admin/categoryAdmin/CategoryFormModal";
import DeleteConfirmModal from "@/components/admin/categoryAdmin/DeleteConfirmModal";
import CategoryList from "@/components/admin/categoryAdmin/CategoryList";
import CategoryFilters from "@/components/admin/categoryAdmin/CategoryFilters";
import { exportCategoriesToExcel } from "@/components/admin/categoryAdmin/categoryExcel";
import {
  createCategory,
  deleteCategory,
  editCategory,
  getCategories,
  uploadImageCategory,
} from "@/apis/category";
const CategoryAdminPage = () => {
  const { t } = useTranslation("adminCategory");
  const [allCate, setAllCate] = useState([]);
  const [categories, setCategories] = useState([]);
  const [showViewModal, setShowViewModal] = useState(false);
  const [showFormModal, setShowFormModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [modalType, setModalType] = useState("add");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(5);
  const [totalItems, setTotalItems] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");
  const [hasNext, setHasNext] = useState(true);
  const [hasPrevious, setHasPrevious] = useState(true);
  const [apiPage, setApiPage] = useState(0);
  const [sortConfig, setSortConfig] = useState({
    key: "displayOrder",
    direction: "asc",
  });
  const [sortDirection, setSortDirection] = useState("asc");

  const [token, setToken] = useState(
    localStorage.getItem("accessToken")
      ? localStorage.getItem("accessToken")
      : null
  );
  const getAllCategories = async (
    page = 0,
    size = itemsPerPage,
    search = ""
  ) => {
    try {
      const data = { sortDirection, page, size, searchKeyword: search };
      const res = await getCategories(data);
      setAllCate(res.data);
      setCategories(res.data);
      setApiPage(res.meta.currentPage);
      setCurrentPage(apiPage + 1);
      setTotalPages(res.meta.totalPages);
      setTotalItems(res.meta.totalElements);
      setItemsPerPage(res.meta.pageSize);
      setHasNext(res.meta.hasNext);
      setHasPrevious(res.meta.hasPrevious);
    } catch (err) {
      toast.error(t("page.loadError", { message: err.message, reason: err.name }));
      console.log(err);
    }
  };

  useEffect(() => {
    getAllCategories(apiPage, itemsPerPage, searchQuery);
  }, [apiPage, itemsPerPage, searchQuery]);

  const handleSearchChange = (e) => {
    setSearchQuery(e.target.value);
  };

  const getNewCategoryData = () => ({
    name: "",
    description: "",
    imageUrl: "",
  });
  useEffect(() => {
    setCurrentPage(0);
  }, [searchQuery]);

  const handleSort = (key) => {
    let direction = "asc";
    if (sortConfig.key === key && sortConfig.direction === "asc") {
      direction = "desc";
    }
    setSortConfig({ key, direction });
  };

  const handleViewCategory = (category) => {
    setSelectedCategory(category);
    setShowViewModal(true);
  };

  const handleAddCategory = () => {
    setSelectedCategory(getNewCategoryData());
    setModalType("add");
    setShowFormModal(true);
  };

  const handleEditCategory = (category) => {
    setSelectedCategory({
      ...category,
      imageUrl: category.imageUrl || "",
    });
    setModalType("edit");
    setShowFormModal(true);
  };

  const handleDeleteCategory = (category) => {
    setSelectedCategory(category);
    setShowDeleteModal(true);
  };

  // Hiện lý do thật từ backend (sai định dạng ảnh, quá dung lượng...) thay vì thông báo chung
  const uploadErrorMessage = (err) => getErrorMessage(err, t("toast.uploadError"));

  const handleFormSubmit = async (formData, imageFile) => {
    try {
      const data = new FormData();
      data.append("name", formData.name);
      data.append("description", formData.description || "");
      if (imageFile) data.append("image", imageFile);
      if (modalType === "add") {
        const res = await createCategory(data);
        if (res.status === "SUCCESS") {
          const cateId = res.data.id;
          if (imageFile) {
            try {
              await toast.promise(uploadImageCategory(cateId, imageFile), {
                loading: t("toast.uploading"),
                success: t("toast.uploadSuccess"),
                error: (err) => uploadErrorMessage(err),
              });
            } catch (err) {
              console.error("Upload error:", err);
            }
          } else {
            toast.success(t("toast.createSuccess"));
          }
          setShowFormModal(false);
          getAllCategories(apiPage, itemsPerPage, searchQuery);
        }
      } else {
        const res = await editCategory(formData.id, data);
        if (res.status === "SUCCESS") {
          if (imageFile) {
            try {
              const res = await uploadImageCategory(formData.id, imageFile);
              toast.success(t("toast.updateWithImageSuccess"));
            } catch (err) {
              console.error("Upload error:", err);
              toast.error(uploadErrorMessage(err));
            }
          } else {
            toast.success(t("toast.updateSuccess"));
          }

          setShowFormModal(false);
          getAllCategories(apiPage, itemsPerPage, searchQuery);
        }
      }
    } catch (err) {
      toast.error(t("toast.submitError", { message: err.message }));
    }
  };
  const handleDeleteConfirm = async () => {
    try {
      const res = await deleteCategory(selectedCategory.id);
      if (res.status === 204) {
        toast.success(t("toast.deleteSuccess"));
        setShowDeleteModal(false);
        getAllCategories(apiPage, itemsPerPage, searchQuery);
      }
    } catch (err) {
      toast.error(t("toast.deleteError", { message: err.message }));
    }
  };

  const handleExportExcel = () => {
    exportCategoriesToExcel(allCate);
  };

  const handlePageChange = (page) => {
    setCurrentPage(page);
    getAllCategories(page - 1, itemsPerPage, searchQuery);
  };

  const handleItemsPerPageChange = (size) => {
    setItemsPerPage(size);
    setApiPage(0);
    setCurrentPage(1);
    getAllCategories(0, size, searchQuery);
  };

  return (
    <LayoutAdmin>
      <div className="flex-1 overflow-auto relative z-10">
        <HeaderAdmin title={t("page.title")} />
        <main className="max-w-7xl mx-auto py-6 px-4 lg:px-8">
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 10, x: 0 }}
            transition={{ duration: 0.5 }}
          >
            <CategoryFilters
              searchQuery={searchQuery}
              onSearchChange={handleSearchChange}
              onExportExcel={handleExportExcel}
              onAddCategory={handleAddCategory}
            />

            <CategoryList
              categories={categories}
              apiPage={apiPage}
              currentPage={currentPage}
              itemsPerPage={itemsPerPage}
              totalItems={totalItems}
              totalPages={totalPages}
              onPageChange={handlePageChange}
              onItemsPerPageChange={handleItemsPerPageChange}
              onViewCategory={handleViewCategory}
              onEditCategory={handleEditCategory}
              onDeleteCategory={handleDeleteCategory}
              onSort={handleSort}
              sortConfig={sortConfig}
              hasNext={hasNext}
              hasPrevious={hasPrevious}
            />

            {showViewModal && selectedCategory && (
              <CategoryViewModal
                category={selectedCategory}
                onClose={() => setShowViewModal(false)}
                onEdit={() => {
                  setShowViewModal(false);
                  handleEditCategory(selectedCategory);
                }}
              />
            )}

            {showFormModal && selectedCategory && (
              <CategoryFormModal
                isOpen={showFormModal}
                onClose={() => setShowFormModal(false)}
                onSubmit={handleFormSubmit}
                initialData={selectedCategory}
                formType={modalType}
              />
            )}

            {showDeleteModal && selectedCategory && (
              <DeleteConfirmModal
                isOpen={showDeleteModal}
                onClose={() => setShowDeleteModal(false)}
                onConfirm={handleDeleteConfirm}
                category={selectedCategory}
              />
            )}
          </motion.div>
        </main>
      </div>
    </LayoutAdmin>
  );
};

export default CategoryAdminPage;
