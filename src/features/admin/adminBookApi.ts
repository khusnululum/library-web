import { apiFetch } from "@/lib/api";

export interface AdminBook {
  id: number;
  title: string;
  coverImage: string;
  rating: number;
  author: { name: string };
  category: { name: string };
}

interface AdminBookResponse {
  success: boolean;
  data: {
    books: AdminBook[];
    page: number;
    totalPages: number;
  };
}

export async function getAdminBooks(
  token: string,
  params: {
    status?: string;
    q?: string;
    page?: number;
    limit?: number;
  },
) {
  const query = new URLSearchParams({
    status: params.status ?? "all",
    q: params.q ?? "",
    page: String(params.page ?? 1),
    limit: String(params.limit ?? 10),
  }).toString();

  const res = await apiFetch<AdminBookResponse>(`/api/admin/books?${query}`, {
    token,
  });

  return res.data;
}
