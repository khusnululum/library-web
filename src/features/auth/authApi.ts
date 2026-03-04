import { apiFetch } from "@/lib/api";

interface LoginResponse {
  success: boolean;
  message: string;
  data: {
    token: string;
    user: {
      id: number;
      name: string;
      email: string;
      role: "ADMIN" | "USER";
    };
  };
}

export function loginApi(data: { email: string; password: string }) {
  return apiFetch<LoginResponse>("/api/auth/login", {
    method: "POST",
    body: JSON.stringify(data),
  }).then((res) => res.data);
}

export function registerApi(data: {
  name: string;
  email: string;
  phone: string;
  password: string;
}) {
  return apiFetch("/api/auth/register", {
    method: "POST",
    body: JSON.stringify(data),
  });
}
