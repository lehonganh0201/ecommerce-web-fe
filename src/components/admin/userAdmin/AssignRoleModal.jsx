// src/components/admin/userAdmin/AssignRoleModal.jsx (new modal for direct assign if needed)
import React, { useState, useEffect } from "react";
import { X } from "lucide-react";
import { getAllRoles, assignRoleToUser } from "@/apis/role";
import { toast } from "react-hot-toast";
import { useTranslation } from "react-i18next";

const AssignRoleModal = ({ isOpen, onClose, userId, onSuccess }) => {
  const { t } = useTranslation("adminUser");
  const [selectedRoleId, setSelectedRoleId] = useState("");
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      fetchRoles();
    }
  }, [isOpen]);

  const fetchRoles = async () => {
    try {
      const res = await getAllRoles({ page: 0, size: 100 });
      setRoles(res.data || []);
    } catch (err) {
      console.error("Error fetching roles:", err);
    }
  };

  const handleAssign = async (e) => {
    e.preventDefault();
    if (!selectedRoleId) return;
    setLoading(true);
    try {
      await assignRoleToUser(selectedRoleId, userId);
      toast.success(t("toast.assignRoleSuccess"));
      onSuccess();
      onClose();
    } catch (err) {
      toast.error(t("toast.assignRoleFailed"));
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-md w-full">
        <div className="sticky top-0 bg-white p-6 border-b flex justify-between items-center">
          <h2 className="text-xl font-semibold text-gray-900">{t("assignRole.title")}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X className="h-6 w-6" />
          </button>
        </div>
        <form onSubmit={handleAssign} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">{t("assignRole.selectLabel")}</label>
            <select
              value={selectedRoleId}
              onChange={(e) => setSelectedRoleId(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500"
              required
            >
              <option value="">{t("assignRole.selectPlaceholder")}</option>
              {roles.map((role) => (
                <option key={role.id} value={role.id}>
                  {role.name}
                </option>
              ))}
            </select>
          </div>
          <div className="flex justify-end space-x-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
              disabled={loading}
            >
              {t("common:action.cancel")}
            </button>
            <button
              type="submit"
              disabled={loading || !selectedRoleId}
              className="px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 disabled:opacity-50"
            >
              {loading ? t("assignRole.assigning") : t("assignRole.submit")}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AssignRoleModal;