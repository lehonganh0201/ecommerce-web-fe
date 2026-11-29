import React from "react";
import { Navigate, useLocation } from "react-router-dom";

/** Đọc claim exp (giây) của JWT; token hỏng coi như đã hết hạn. Chỉ để điều hướng, quyền thật do backend kiểm tra. */
const isExpired = (token) => {
  try {
    const payload = JSON.parse(atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")));
    return !payload.exp || payload.exp * 1000 <= Date.now();
  } catch {
    return true;
  }
};

const ProtectedRoute = ({ children, requiredRole }) => {
  const location = useLocation();
  const accessToken = localStorage.getItem("accessToken");
  const refreshToken = localStorage.getItem("refreshToken");
  const userRole = localStorage.getItem("role");

  // Access token hết hạn vẫn vào được nếu refresh token còn hạn: axios sẽ tự làm mới ở request đầu tiên.
  const hasSession = (accessToken && !isExpired(accessToken)) || (refreshToken && !isExpired(refreshToken));

  if (!hasSession) {
    const hadSession = Boolean(accessToken || refreshToken);
    ["accessToken", "refreshToken", "role", "fullName"].forEach((key) => localStorage.removeItem(key));
    const back = encodeURIComponent(location.pathname + location.search);
    return <Navigate to={`/auth?${hadSession ? "expired=1&" : ""}redirect=${back}`} replace />;
  }

  if (requiredRole && userRole !== requiredRole) {
    return <Navigate to="/" replace />;
  }

  return children;
};

export default ProtectedRoute;
