import { apiFetch } from "@/lib/api";

interface CartResponse {
  cartId: number;
  items: CartItem[];
}

interface CartItem {
  id: number;
  bookId: number;
  book: CartBook;
}

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface CartBook {
  id: number;
  title: string;
  coverImage: string;
  rating: number;
  author: {
    id: number;
    name: string;
  };
  category: {
    id: number;
    name: string;
  };
}

export async function getMyCart(token: string) {
  const res = await apiFetch<ApiResponse<CartResponse>>("/api/cart", { token });

  return res.data.items;
}

export async function addToCart(bookId: number, token: string) {
  return apiFetch("/api/cart/items", {
    method: "POST",
    token,
    body: JSON.stringify({
      bookId: Number(bookId),
    }),
  });
}

export async function deleteCartItem(itemId: number, token: string) {
  return apiFetch(`/api/cart/items/${itemId}`, {
    method: "DELETE",
    token,
  });
}
