import { Link, useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import type { RootState } from "@/store/store";
import { logout } from "@/features/auth/authSlice";
import { useQuery } from "@tanstack/react-query";
import { getMyCart } from "@/features/cart/cartApi";

import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetTrigger, SheetContent } from "@/components/ui/sheet";

import { LogOut, User, BookOpen, Star } from "lucide-react";

export default function Navbar() {
  const { user, token } = useSelector((state: RootState) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleLogout = () => {
    dispatch(logout());
    navigate("/login");
  };

  const { data: cartData = [] } = useQuery({
    queryKey: ["myCart"],
    queryFn: () => getMyCart(token!),
    enabled: !!token,
  });

  return (
    <div className="sticky top-0 z-50 bg-white border-b">
      <div className="max-w-md mx-auto px-4 py-3 flex items-center justify-between">
        {/* LOGO */}
        <Link to="/home" className="font-bold text-lg">
          <img src="/logo.svg" alt="Booky Logo" className="h-8 w-8" />
        </Link>

        {/* RIGHT SIDE */}
        <div className="flex items-center">
          {/* SEARCH ICON */}
          <Button variant="ghost" size="icon">
            <img src="/searchIcon.svg" alt="Search Icon" />
          </Button>

          {/* CART ICON */}
          <div className="relative">
            <Link to="/cart">
              <Button variant="ghost" size="icon">
                <img src="/cartIcon.svg" alt="Cart Icon" />
              </Button>
            </Link>

            {cartData.length > 0 && (
              <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] px-1.5 py-0.5 rounded-full">
                {cartData.length}
              </span>
            )}
          </div>

          {!token ? (
            // =======================
            // 🔥 NOT LOGGED IN
            // =======================
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon">
                  <img src="/menu.svg" alt="Menu Icon" />
                </Button>
              </SheetTrigger>

              <SheetContent side="right" className="w-64">
                <div className="mt-6 space-y-4">
                  <Link to="/login">
                    <Button className="w-full">Login</Button>
                  </Link>

                  <Link to="/register">
                    <Button variant="outline" className="w-full">
                      Register
                    </Button>
                  </Link>
                </div>
              </SheetContent>
            </Sheet>
          ) : (
            // =======================
            // 🔥 LOGGED IN
            // =======================
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Avatar className="cursor-pointer h-9 w-9">
                  <AvatarImage
                    src={
                      user?.profilePhoto ??
                      `https://ui-avatars.com/api/?name=${encodeURIComponent(
                        user?.name ?? "",
                      )}`
                    }
                  />
                  <AvatarFallback>{user?.name?.charAt(0)}</AvatarFallback>
                </Avatar>
              </DropdownMenuTrigger>

              <DropdownMenuContent align="end" className="w-48">
                <DropdownMenuItem asChild>
                  <Link to="/profile" className="flex gap-2">
                    <User size={16} />
                    Profile
                  </Link>
                </DropdownMenuItem>

                <DropdownMenuItem asChild>
                  <Link to="/profile?tab=borrowed" className="flex gap-2">
                    <BookOpen size={16} />
                    Borrowed List
                  </Link>
                </DropdownMenuItem>

                <DropdownMenuItem asChild>
                  <Link to="/my-reviews" className="flex gap-2">
                    <Star size={16} />
                    Reviews
                  </Link>
                </DropdownMenuItem>

                <DropdownMenuSeparator />

                <DropdownMenuItem
                  onClick={handleLogout}
                  className="text-red-500"
                >
                  <LogOut size={16} className="mr-2" />
                  Logout
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      </div>
    </div>
  );
}
