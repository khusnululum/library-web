import { apiFetch } from "@/lib/api";

export interface AdminUser {
  id: number;
  name: string;
  email: string;
  phone: string;
  createdAt: string;
}

interface AdminUserResponse {
  success: boolean;
  data: {
    users: AdminUser[];
    page: number;
    totalPages: number;
  };
}

export async function getAdminUsers(
  token: string,
  params: { q?: string; page?: number; limit?: number },
) {
  const query = new URLSearchParams({
    q: params.q ?? "",
    page: String(params.page ?? 1),
    limit: String(params.limit ?? 10),
  }).toString();

  const res = await apiFetch<AdminUserResponse>(`/api/admin/users?${query}`, {
    token,
  });

  return res.data;
}
