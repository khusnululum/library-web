import { apiFetch } from "@/lib/api";

export interface MeResponse {
  id: number;
  name: string;
  email: string;
  phone: string;
  profilePhoto: string | null;
}

export async function getMe(token: string) {
  const res = await apiFetch<{
    success: boolean;
    data: {
      profile: MeResponse;
      loanStats: any;
      reviewsCount: number;
    };
  }>("/api/me", { token });

  return res.data.profile;
}

export async function updateMe(
  token: string,
  payload: {
    name?: string;
    phone?: string;
    profilePhoto?: File;
  }
) {
  const formData = new FormData();

  if (payload.name) formData.append("name", payload.name);
  if (payload.phone) formData.append("phone", payload.phone);
  if (payload.profilePhoto)
    formData.append("profilePhoto", payload.profilePhoto);

  return fetch(
    "https://library-backend-production-b9cf.up.railway.app/api/me",
    {
      method: "PATCH",
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: formData,
    }
  ).then((res) => res.json());
}