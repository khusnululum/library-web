import { apiFetch } from "@/lib/api";

export interface Book {
  id: number;
  title: string;
  description: string;
  isbn: string;
  publishedYear: number;
  coverImage: string;
  rating: number;
  reviewCount: number;
  totalCopies: number;
  availableCopies: number;
  borrowCount: number;
  author: {
    id: number;
    name: string;
  };
  category: {
    id: number;
  };
}

interface RecommendResponse {
  success: boolean;
  message: string;
  data: {
    mode: "rating" | "popular";
    books: Book[];
  };
}

export interface BookDetail {
  id: number;
  title: string;
  description: string;
  isbn: string;
  publishedYear: number;
  coverImage: string;
  rating: number;
  reviewCount: number;
  totalCopies: number;
  availableCopies: number;
  author: {
    id: number;
    name: string;
  };
  category: {
    id: number;
    name: string;
  };
}

interface BookDetailResponse {
  success: boolean;
  message: string;
  data: BookDetail;
}

interface BookListResponse {
  success: boolean;
  message: string;
  data: {
    books: Book[];
  };
}

export function getRecommendedBooks(params: {
  by?: "rating" | "popular";
  page?: number;
  limit?: number;
}) {
  const { by = "rating", page = 1, limit = 8 } = params;

  return apiFetch<RecommendResponse>(
    `/api/books/recommend?by=${by}&page=${page}&limit=${limit}`,
  ).then((res) => res.data);
}

export async function getBookDetail(id: string): Promise<BookDetail> {
  const res = await apiFetch<BookDetailResponse>(`/api/books/${id}`);
  return res.data;
}

export async function getRelatedBooks(params: {
  categoryId: number;
  excludeId: number;
  limit?: number;
}): Promise<Book[]> {
  const res = await apiFetch<RecommendResponse>(
    `/api/books/recommend?by=rating&categoryId=${params.categoryId}&limit=${params.limit ?? 4}`,
  );

  // filter buku yang sedang dibuka
  return res.data.books.filter((book) => book.id !== params.excludeId);
}

export async function getBooks(params: {
  page: number;
  limit: number;
  categoryId?: number;
  rating?: number;
}) {
  const query = new URLSearchParams({
    page: String(params.page),
    limit: String(params.limit),
  });

  if (params.categoryId) {
    query.append("categoryId", String(params.categoryId));
  }

  if (params.rating) {
    query.append("rating", String(params.rating));
  }

  const res = await apiFetch<BookListResponse>(
    `/api/books?${query.toString()}`,
  );

  return res.data.books;
}
