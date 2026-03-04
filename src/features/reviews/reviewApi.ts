import { apiFetch } from "@/lib/api";

export interface Review {
  id: number;
  star: number;
  comment: string;
  createdAt: string;
  user: {
    id: number;
    name: string;
  };
  book: {
    id: number;
    title: string;
    coverImage: string;
    author: { name: string };
    category: { name: string };
  };
}

interface ReviewResponse {
  success: boolean;
  message: string;
  data: {
    bookId: number;
    reviews: Review[];
  };
}

interface ApiResponse {
  success: boolean;
  data: {
    reviews: Review[];
    page: number;
    totalPages: number;
  };
}

interface ReviewParams {
  q?: string;
  page?: number;
  limit?: number;
}

export async function getBookReviews(params: {
  bookId: string;
  page: number;
  limit: number;
}): Promise<{ reviews: Review[] }> {
  const res = await apiFetch<ReviewResponse>(
    `/api/reviews/book/${params.bookId}?page=${params.page}&limit=${params.limit}`,
  );

  return { reviews: res.data.reviews };
}

export async function getMyReviews(token: string, params: ReviewParams) {
  const query = new URLSearchParams({
    q: params.q ?? "",
    page: String(params.page ?? 1),
    limit: String(params.limit ?? 10),
  }).toString();

  const res = await apiFetch<ApiResponse>(`/api/me/reviews?${query}`, {
    token,
  });

  return res.data;
}

export async function createReview(
  token: string,
  payload: {
    bookId: number;
    star: number;
    comment: string;
  },
) {
  return apiFetch("/api/reviews", {
    method: "POST",
    token,
    body: JSON.stringify(payload),
  });
}
