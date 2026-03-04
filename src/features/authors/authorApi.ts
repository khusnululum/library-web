import { apiFetch } from "@/lib/api";
import type { Book } from "@/features/books/bookApi";

export interface Author {
  id: number;
  name: string;
  bio: string | null;
  bookCount: number;
  accumulatedScore: number;
  profilePhoto?: string | null; // optional
}

interface PopularAuthorResponse {
  success: boolean;
  message: string;
  data: {
    authors: Author[];
  };
}

interface AuthorBooksResponse {
  success: boolean;
  message: string;
  data: {
    author: {
      id: number;
      name: string;
      bio: string | null;
    };
    bookCount: number;
    books: Book[];
  };
}

export function getPopularAuthors(limit = 5) {
  return apiFetch<PopularAuthorResponse>(
    `/api/authors/popular?limit=${limit}`,
  ).then((res) => res.data.authors);
}

export async function getAuthorBooks(params: {
  authorId: string;
  page: number;
  limit: number;
}) {
  const res = await apiFetch<AuthorBooksResponse>(
    `/api/authors/${params.authorId}/books?page=${params.page}&limit=${params.limit}`,
  );

  return res.data;
}
