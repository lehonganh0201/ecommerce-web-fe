import ProductPagination from "../productAdmin/ProductPagination";
import OrderListItem from "./OrderListItem";
import { useTranslation } from "react-i18next";

const OrderList = ({
  orders,
  currentPage,
  ordersPerPage,
  totalOrders,
  totalPages,
  onPageChange,
  onOrdersPerPageChange,
  onViewOrder,
  hasNext,
  hasPrevious,
  onStatusChange,
  onSort,
  onNavigate,
}) => {
  const { t } = useTranslation("adminOrder");
  console.log('check',orders,
  currentPage,
  ordersPerPage,
  totalOrders,
  totalPages,)
  const indexOfLastItem = currentPage * ordersPerPage;
  const indexOfFirstItemOrder = indexOfLastItem - ordersPerPage;
  console.log("idx of first order", indexOfFirstItemOrder);
  console.log("idx of last order", indexOfLastItem);

  
  const currentOrders = orders;

  return (
    <div className="bg-white rounded-lg shadow-sm overflow-hidden mb-6">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th
                onClick={() => onSort("id")}
                className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:text-gray-700"
              >
                {t("list.orderCode")}{" "}
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                {t("list.itemCount")}
              </th>
              <th
                onClick={() => onSort("createdAt")}
                className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:text-gray-700"
              >
                {t("list.orderedAt")}{" "}
              </th>
              <th
                onClick={() => onSort("totalAmount")}
                className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:text-gray-700"
              >
                {t("list.total")}{" "}
              </th>

              <th
                onClick={() => onSort("status")}
                className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:text-gray-700"
              >
                {t("list.status")}{" "}
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                {t("list.actions")}
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {currentOrders.map((order) => (
              <OrderListItem
                key={order.id}
                order={order}
                onView={onViewOrder}
                onStatusChange={onStatusChange}
                onNavigate={onNavigate}
              />
            ))}
          </tbody>
        </table>
      </div>

      <ProductPagination
        contentOrder={orders}
        currentPage={currentPage}
        totalPages={totalPages}
        itemsPerPage={ordersPerPage}
        totalItems={totalOrders}
        onPageChange={onPageChange}
        onItemsPerPageChange={onOrdersPerPageChange}
        indexOfFirstItemOrder={indexOfFirstItemOrder}
        indexOfLastItem={indexOfLastItem}
        hasNext={hasNext}
        hasPrevious={hasPrevious}
        itemName={t("list.itemName")}
      />
    </div>
  );
};

export default OrderList;
