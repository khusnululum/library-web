import { createBrowserRouter, Navigate } from "react-router-dom";

import Login from "@/pages/Login";
import Register from "@/pages/Register";
import Home from "@/pages/Home";
import BookDetail from "@/pages/BookDetail";
import BookList from "@/pages/BookList";
import BooksByAuthor from "@/pages/BooksByAuthor";
import ProtectedRoute from "@/components/ProtectedRoute";
import { useSelector } from "react-redux";
import type { RootState } from "@/store/store";

import PublicLayout from "@/layouts/PublicLayout";
import AppLayout from "@/layouts/AppLayout";
import MyCart from "@/pages/MyCart";
import Checkout from "@/pages/Checkout";
import BorrowSuccess from "@/pages/BorrowSuccess";
import Profile from "@/pages/Profile";
import Admin from "@/pages/Admin";

function AdminOnly({ children }: { children: React.ReactNode }) {
  const { user } = useSelector((state: RootState) => state.auth);

  if (user?.role !== "ADMIN") {
    return <Navigate to="/home" replace />;
  }

  return <>{children}</>;
}

export const router = createBrowserRouter([
  // =========================
  // 🔓 PUBLIC ROUTES
  // =========================
  {
    element: <PublicLayout />,
    children: [
      { path: "/", element: <Navigate to="/home" /> },
      { path: "/login", element: <Login /> },
      { path: "/register", element: <Register /> },
    ],
  },

  // =========================
  // 🔐 PROTECTED ROUTES
  // =========================
  {
    element: <AppLayout />,
    children: [
      {
        path: "/home",
        element: <Home />,
      },
      { path: "/books", element: <BookList /> },
      { path: "/books/:id", element: <BookDetail /> },
      { path: "/authors/:id", element: <BooksByAuthor /> },
      { path: "/cart", element: <MyCart /> },
      {
        path: "/checkout",
        element: <Checkout />,
      },
      {
        path: "/borrow-success",
        element: <BorrowSuccess />,
      },
      {
        path: "/profile",
        element: <Profile />,
      },
      {
        path: "/admin",
        element: (
          <ProtectedRoute>
            <AdminOnly>
              <Admin />
            </AdminOnly>
          </ProtectedRoute>
        ),
      },
    ],
  },
]);
