import { apiFetch } from "@/lib/api";

export interface AdminLoan {
  id: number;
  status: "ACTIVE" | "RETURNED" | "OVERDUE";
  dueDate: string;
  borrowDate: string;
  duration: number;
  user: {
    id: number;
    name: string;
  };
  book: {
    id: number;
    title: string;
    coverImage: string;
    category: {
      name: string;
    };
    author: {
      name: string;
    };
  };
}

export interface AdminLoanResponse {
  success: boolean;
  message: string;
  data: {
    loans: AdminLoan[];
    pagination: {
      page: number;
      limit: number;
      totalPages: number;
      totalData: number;
    };
  };
}

export interface AdminLoanResponse {
  loans: AdminLoan[];
  totalPages: number;
}

export async function getAdminLoans(
  token: string,
  params: {
    q?: string;
    status?: string;
    page?: number;
    limit?: number;
  },
) {
  const query = new URLSearchParams({
    ...(params.q && { q: params.q }),
    ...(params.status && { status: params.status }),
    page: String(params.page ?? 1),
    limit: String(params.limit ?? 5),
  });

  return apiFetch<AdminLoanResponse>(`/api/admin/loans?${query.toString()}`, {
    token,
  });
}
