import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import { Loader2, Star } from "lucide-react";
import type { Book } from "@/features/books/bookApi";
import { getRecommendedBooks } from "@/features/books/bookApi";
import { getPopularAuthors } from "@/features/authors/authorApi";
import type { Author } from "@/features/authors/authorApi";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Link, useNavigate } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { useEffect, useState } from "react";

export default function Home() {
  const navigate = useNavigate();
  const LIMIT = 8;

  /* ================= HERO SLIDER ================= */
  const banners = [
    {
      id: 1,
      image: "/banner1.png",
    },
    {
      id: 2,
      image: "/banner1.png",
    },
    {
      id: 3,
      image: "/banner1.png",
    },
  ];

  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrent((prev) => (prev + 1) % banners.length);
    }, 4000);

    return () => clearInterval(interval);
  }, [banners.length]);

  /* ================= RECOMMENDED BOOKS ================= */

  const {
    data,
    isLoading,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
    isError,
  } = useInfiniteQuery({
    queryKey: ["recommendedBooks"],
    initialPageParam: 1,
    queryFn: ({ pageParam }) =>
      getRecommendedBooks({
        by: "rating",
        page: pageParam,
        limit: LIMIT,
      }),
    getNextPageParam: (lastPage, pages) => {
      if (lastPage.books.length < LIMIT) return undefined;
      return pages.length + 1;
    },
  });

  const books: Book[] = data?.pages.flatMap((page) => page.books) ?? [];

  /* ================= AUTHORS ================= */

  const { data: authors, isError: isAuthorError } = useQuery<Author[]>({
    queryKey: ["popularAuthors"],
    queryFn: () => getPopularAuthors(5),
  });

  const categories = [
    { id: 1, name: "Fiction", icons: "/fiction.svg" },
    { id: 2, name: "Non-Fiction", icons: "/nonFiction.svg" },
    { id: 3, name: "Self-Improvement", icons: "/selfImprovement.svg" },
    { id: 4, name: "Finance", icons: "/finance.svg" },
    { id: 5, name: "Science", icons: "/science.svg" },
    { id: 6, name: "Education", icons: "/education.svg" },
  ];

  return (
    <div className="min-h-screen bg-white pb-10">
      <div className="max-w-md mx-auto px-4 pt-6">
        {/* ================= HERO BANNER ================= */}
        <Card className="relative h-30 mb-20">
          {banners.map((banner, index) => (
            <div
              key={banner.id}
              className={`absolute inset-0 transition-opacity duration-700 ${
                index === current ? "opacity-100" : "opacity-0"
              }`}
            >
              <img
                src={banner.image}
                alt={`Banner ${index + 1}`}
                className="w-full "
              />
            </div>
          ))}

          {/* DOT */}
          <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 flex gap-2">
            {banners.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrent(index)}
                className={`h-2 w-2 rounded-full transition-all ${
                  index === current ? "bg-primary-300 w-4" : "bg-neutral-300"
                }`}
              />
            ))}
          </div>
        </Card>

        {/* ================= CATEGORIES ================= */}
        <div className="grid grid-cols-3 gap-4 mt-6">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              to={`/books?category=${cat.id}`}
              className="group"
            >
              <Card className="p-1 transition-all duration-300 hover:shadow-lg hover:-translate-y-1 h-38">
                <div className="text-2xl mb-2 bg-[#E0ECFF] rounded-lg w-full">
                  <img
                    src={cat.icons}
                    alt={cat.name}
                    className="w-11 mx-auto m-2"
                  />
                </div>
                <p className="text-xs font-semibold group-hover:text-primary px-1 pb-8">
                  {cat.name}
                </p>
              </Card>
            </Link>
          ))}
        </div>

        {/* ================= RECOMMENDATION ================= */}
        <h2 className="text-2xl font-bold my-6">Recommendation</h2>

        {isError && (
          <Alert variant="destructive">
            <AlertTitle>Error</AlertTitle>
            <AlertDescription>
              Failed to load recommended books.
            </AlertDescription>
          </Alert>
        )}

        {!isLoading && books.length === 0 && (
          <div className="text-center py-10 text-gray-500">
            No recommended books found.
          </div>
        )}

        <div className="grid grid-cols-2 gap-4">
          {books.map((book) => (
            <div
              key={book.id}
              onClick={() => navigate(`/books/${book.id}`)}
              className="bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300 cursor-pointer"
            >
              <img
                src={book.coverImage}
                alt={book.title}
                className="h-86 w-full object-cover"
              />

              <div className="p-3">
                <h3 className="font-medium text-sm line-clamp-1">
                  {book.title}
                </h3>

                <Link
                  to={`/authors/${book.author.id}`}
                  className="text-xs text-muted-foreground hover:underline"
                  onClick={(e) => e.stopPropagation()}
                >
                  {book.author.name}
                </Link>

                <div className="flex items-center gap-1 mt-2 text-black text-xs font-semibold">
                  <Star
                    size={14}
                    fill="currentColor"
                    className="text-yellow-500"
                  />
                  {book.rating}
                </div>
              </div>
            </div>
          ))}
        </div>

        {hasNextPage && (
          <div className="flex justify-center mt-6 border-b-2 pb-8">
            <Button
              onClick={() => fetchNextPage()}
              disabled={isFetchingNextPage}
              variant="outline"
              className="rounded-full px-8"
            >
              {isFetchingNextPage ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Loading...
                </>
              ) : (
                "Load More"
              )}
            </Button>
          </div>
        )}

        {/* ================= AUTHORS ================= */}
        <div className="mt-10">
          <h2 className="text-lg font-semibold mb-4">Popular Authors</h2>

          {isAuthorError && (
            <Alert variant="destructive">
              <AlertTitle>Error</AlertTitle>
              <AlertDescription>Failed to load authors.</AlertDescription>
            </Alert>
          )}

          <div className="space-y-4">
            {authors?.map((author) => (
              <Link
                key={author.id}
                to={`/authors/${author.id}`}
                className="bg-white p-4 rounded-xl shadow-sm flex items-center gap-4 hover:shadow-lg hover:-translate-y-1 transition-all duration-300"
              >
                <Avatar className="h-12 w-12">
                  <AvatarImage
                    src={
                      author.profilePhoto ??
                      `https://ui-avatars.com/api/?name=${encodeURIComponent(
                        author.name,
                      )}`
                    }
                  />
                  <AvatarFallback>{author.name.charAt(0)}</AvatarFallback>
                </Avatar>

                <div className="flex-1">
                  <h3 className="font-medium hover:underline">{author.name}</h3>

                  <div className="flex items-center gap-2 text-sm text-gray-500 mt-1">
                    <img
                      src="/bookIcon.svg"
                      alt="Book Icon"
                      className="w-4 h-4"
                    />
                    {author.bookCount} books
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
