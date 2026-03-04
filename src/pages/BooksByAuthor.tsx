import { useParams, Link } from "react-router-dom";
import { useInfiniteQuery } from "@tanstack/react-query";
import { getAuthorBooks } from "@/features/authors/authorApi";

import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Star, Loader2, BookOpen } from "lucide-react";

export default function BooksByAuthor() {
  const { id } = useParams();
  const LIMIT = 12;

  const {
    data,
    isLoading,
    isError,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInfiniteQuery({
    queryKey: ["authorBooks", id],
    initialPageParam: 1,
    queryFn: ({ pageParam }) =>
      getAuthorBooks({
        authorId: id!,
        page: pageParam,
        limit: LIMIT,
      }),
    enabled: !!id,
    getNextPageParam: (lastPage, pages) => {
      if (lastPage.books.length < LIMIT) return undefined;
      return pages.length + 1;
    },
  });

  const author = data?.pages[0]?.author;
  const bookCount = data?.pages[0]?.bookCount;
  const books = data?.pages.flatMap((page) => page.books) ?? [];

  return (
    <div className="min-h-screen bg-muted pb-10">
      <div className="max-w-md mx-auto px-4 pt-6 space-y-6">
        {/* ERROR */}
        {isError && (
          <Alert variant="destructive">
            <AlertDescription>Failed to load author books.</AlertDescription>
          </Alert>
        )}

        {/* LOADING HEADER */}
        {isLoading && (
          <div className="space-y-4">
            <Skeleton className="h-16 w-16 rounded-full" />
            <Skeleton className="h-4 w-1/2" />
            <Skeleton className="h-3 w-full" />
          </div>
        )}

        {/* AUTHOR HEADER */}
        {!isLoading && author && (
          <Card>
            <CardContent className="p-6 flex gap-4">
              <Avatar className="h-16 w-16">
                <AvatarImage
                  src={`https://ui-avatars.com/api/?name=${encodeURIComponent(
                    author.name,
                  )}`}
                />
                <AvatarFallback>{author.name.charAt(0)}</AvatarFallback>
              </Avatar>

              <div className="flex-1">
                <h2 className="text-lg font-semibold">{author.name}</h2>

                <div className="flex items-center gap-2 text-sm text-muted-foreground mt-1">
                  <BookOpen size={14} />
                  <span>{bookCount} books</span>
                </div>

                {author.bio && (
                  <p className="text-sm text-muted-foreground mt-2 line-clamp-3">
                    {author.bio}
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        )}

        {/* BOOK LIST TITLE */}
        <h1 className="text-lg font-semibold">Book List</h1>

        {/* BOOK GRID */}
        <div className="grid grid-cols-2 gap-4">
          {books.map((book) => (
            <Link key={book.id} to={`/books/${book.id}`} className="group">
              <Card className="overflow-hidden transition-all duration-300 group-hover:shadow-lg group-hover:-translate-y-1">
                <img
                  src={book.coverImage}
                  alt={book.title}
                  className="h-40 w-full object-cover"
                />

                <CardContent className="p-3">
                  <h3 className="text-sm font-medium line-clamp-1">
                    {book.title}
                  </h3>

                  <p className="text-xs text-muted-foreground line-clamp-1">
                    {book.author.name}
                  </p>

                  <div className="flex items-center gap-1 mt-2 text-yellow-500 text-xs">
                    <Star size={14} fill="currentColor" />
                    <span>{book.rating}</span>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>

        {/* LOAD MORE */}
        {hasNextPage && (
          <div className="flex justify-center">
            <Button
              variant="outline"
              onClick={() => fetchNextPage()}
              disabled={isFetchingNextPage}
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
      </div>
    </div>
  );
}
