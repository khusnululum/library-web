import { apiFetch } from "@/lib/api";

export interface Loan {
  id: number;
  status: "BORROWED" | "RETURNED" | "LATE";
  due_date: string;
  borrow_date: string;
  duration: number;
  book: {
    id: number;
    title: string;
    coverImage: string;
    author: { name: string };
    category: { name: string };
  };
}

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: {
    loans: T[];
    page: number;
    totalPages: number;
  };
}

interface LoanParams {
  status?: string;
  q?: string;
  page?: number;
  limit?: number;
}

export async function getMyLoans(token: string, params: LoanParams) {
  const query = new URLSearchParams({
    status: params.status ?? "all",
    q: params.q ?? "",
    page: String(params.page ?? 1),
    limit: String(params.limit ?? 10),
  }).toString();

  const res = await apiFetch<ApiResponse<Loan>>(`/api/loans/my?${query}`, {
    token,
  });

  return res.data;
}

export async function borrowBook(bookId: number, days: number, token: string) {
  return apiFetch("/api/loans", {
    method: "POST",
    token,
    body: JSON.stringify({
      bookId,
      days,
    }),
  });
}

export async function returnLoan(id: number, token: string) {
  return apiFetch(`/api/loans/${id}/return`, {
    method: "PATCH",
    token,
  });
}
