import React, { useEffect, useState, useCallback } from "react";
import { motion as Motion } from "framer-motion";
import { toast } from "react-hot-toast";
import { useTranslation } from "react-i18next";
import {
  exportOrdersToExcel,
  getOrderStatusCounts,
} from "@/components/admin/orderAdmin/orderExcel";
import { getOrders } from "@/apis/order";
import OrderFilters from "@/components/admin/orderAdmin/OrderFilters";
import LayoutAdmin from "./LayoutAdmin";
import HeaderAdmin from "@/components/admin/HeaderAdmin";
import OrderList from "@/components/admin/orderAdmin/OrderList";
import OrderViewModal from "@/components/admin/orderAdmin/OrderViewModal";
import RouteMapModal from "@/components/admin/orderAdmin/RouteMapModal";

const OrderAdminPage = () => {
  const { t } = useTranslation("adminOrder");
  const [orders, setOrders] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [apiPage, setApiPage] = useState(0);
  const [totalPage, setTotalPage] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [itemsPerPage, setItemsPerPage] = useState(5);
  const [hasNext, setHasNext] = useState(true);
  const [hasPrevious, setHasPrevious] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [sortBy, setSortBy] = useState(null);
  const [sortDirection, setSortDirection] = useState("asc");
  const [showRouteModal, setShowRouteModal] = useState(false);
  const [routeOrder, setRouteOrder] = useState(null);
  const [routeOrigin, setRouteOrigin] = useState({ lat: null, lng: null });
  const [routeVehicle, setRouteVehicle] = useState("car");

  const statusCounts = getOrderStatusCounts(orders);

  const token = localStorage.getItem("accessToken")
    ? localStorage.getItem("accessToken")
    : null;

  const getAllOrders = useCallback(
    async (page = 0, size = itemsPerPage) => {
      const data = {
        page,
        size,
        status: statusFilter === "All" ? null : statusFilter,
        sortedBy: sortBy,
        sortDirection,
      };
      try {
        const res = await getOrders(data);

        setOrders(res.data);
        console.log("Fetched orders:", res.data);
        setTotalItems(res.meta.totalElements);
        setTotalPage(res.meta.totalPages);
        setHasNext(res.meta.hasNext);
        setHasPrevious(res.meta.hasPrevious);
        setApiPage(res.meta.page);
        setCurrentPage(page + 1);
        setItemsPerPage(res.meta.size);
      } catch (err) {
        toast.error(
          t("page.loadError", { message: err.message, reason: err.response?.statusText })
        );
      }
    },
    [statusFilter, sortBy, sortDirection, apiPage, itemsPerPage]
  );

  useEffect(() => {
    getAllOrders(apiPage, itemsPerPage);
  }, [apiPage, itemsPerPage, searchQuery, getAllOrders]);

  const handleSort = (field) => {
    const nextDirection =
      sortBy === field ? (sortDirection === "asc" ? "desc" : "asc") : "asc";

    setSortBy(field);
    setSortDirection(nextDirection);
    // Reset to first page when sorting changes
    setApiPage(0);
    setCurrentPage(1);
    getAllOrders(0, itemsPerPage);
  };
  const handlePageChange = (page) => {
    console.log("Requested page change to:", page);
    setApiPage(page - 1);
    console.log('apiPage set to:', apiPage);
    setCurrentPage(page);
    console.log('currentPage set to:', currentPage);
    getAllOrders(page - 1, itemsPerPage);
    console.log("Changing to page:", page);
    console.log("API page set to:", page - 1);
  };
  const handleItemsPerPageChange = (size) => {
    setItemsPerPage(size);
    setApiPage(0);
    setCurrentPage(1);
    getAllOrders(0, size);
  };

  const handleViewOrder = (order) => {
    setSelectedOrder(order);
    setShowModal(true);
  };

  const handleExportExcel = () => {
    exportOrdersToExcel(orders);
  };

  useEffect(() => {
    console.log('apiPage actually updated to:', apiPage);
  }, [apiPage]);

  useEffect(() => {
    console.log('currentPage actually updated to:', currentPage);
  }, [currentPage]);

  const handleNavigateToDelivery = async (order) => {
    if (!navigator.geolocation) {
      toast.error(t("gps.notSupported"));
      return;
    }

    toast.loading(t("gps.locating"), { id: "gps-loading" });

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;
        toast.dismiss("gps-loading");
        toast.success(t("gps.success"));
        setRouteOrder(order);
        setRouteOrigin({ lat, lng });
        setShowRouteModal(true);
      },
      (err) => {
        toast.dismiss("gps-loading");
        let reason;
        switch (err.code) {
          case err.PERMISSION_DENIED:
            reason = t("gps.permissionDenied");
            break;
          case err.POSITION_UNAVAILABLE:
            reason = t("gps.unavailable");
            break;
          case err.TIMEOUT:
            reason = t("gps.timeout");
            break;
          default:
            reason = err.message;
        }
        toast.error(t("gps.getError", { reason }));
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    );
  };

  return (
    <LayoutAdmin>
      <div className="flex-1 overflow-auto relative z-10">
        <HeaderAdmin title={t("page.title")} />
        <main className="max-w-7xl mx-auto py-6 px-4 lg:px-8">
          <Motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
          >
            <OrderFilters
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              statusFilter={statusFilter}
              onStatusFilterChange={setStatusFilter}
              onExportExcel={handleExportExcel}
              statusCounts={statusCounts}
              totalCount={orders.length}
            />

            <OrderList
              orders={orders}
              currentPage={currentPage}
              ordersPerPage={itemsPerPage}
              totalOrders={totalItems}
              totalPages={totalPage}
              onPageChange={handlePageChange}
              onOrdersPerPageChange={handleItemsPerPageChange}
              hasNext={hasNext}
              hasPrevious={hasPrevious}
              onViewOrder={handleViewOrder}
              onStatusChange={getAllOrders}
              onSort={handleSort}
              onNavigate={handleNavigateToDelivery}
            />
            {showModal && selectedOrder && (
              <OrderViewModal
                order={selectedOrder}
                onClose={() => setShowModal(false)}
                token={token}
              />
            )}

            {showRouteModal && routeOrder && routeOrigin.lat && (
              <RouteMapModal
                isOpen={showRouteModal}
                onClose={() => setShowRouteModal(false)}
                order={routeOrder}
                originLat={routeOrigin.lat}
                originLng={routeOrigin.lng}
                vehicle={routeVehicle}
                token={token}
              />
            )}
          </Motion.div>
        </main>
      </div>
    </LayoutAdmin>
  );
};

export default OrderAdminPage;