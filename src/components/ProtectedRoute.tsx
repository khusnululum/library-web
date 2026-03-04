import { Navigate } from "react-router-dom";
import { useSelector } from "react-redux";
import type { RootState } from "@/store/store";

interface Props {
  children: React.ReactNode;
  allowedRoles?: ("ADMIN" | "USER")[];
}

export default function ProtectedRoute({ children, allowedRoles }: Props) {
  const { token, user } = useSelector((state: RootState) => state.auth);

  // ❌ Belum login
  if (!token || !user) {
    return <Navigate to="/login" replace />;
  }

  // ❌ Role tidak sesuai
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/home" replace />;
  }

  // ✅ Aman
  return <>{children}</>;
}
