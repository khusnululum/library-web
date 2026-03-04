import { useState } from "react";
import { useInfiniteQuery } from "@tanstack/react-query";
import { getBooks } from "@/features/books/bookApi";
import { Link } from "react-router-dom";
import type { Book } from "@/features/books/bookApi";
import { useSearchParams } from "react-router-dom";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Star, Loader2, SlidersHorizontal } from "lucide-react";

export default function BookList() {
  const LIMIT = 12;

  const [searchParams, setSearchParams] = useSearchParams();

  const categoryParam = searchParams.get("category");
  const category = categoryParam ? Number(categoryParam) : undefined;
  const [rating, setRating] = useState<number | undefined>();

  const {
    data,
    isLoading,
    isError,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInfiniteQuery({
    queryKey: ["books", category, rating],
    initialPageParam: 1,
    queryFn: ({ pageParam }) =>
      getBooks({
        page: pageParam,
        limit: LIMIT,
        categoryId: category,
        rating,
      }),
    getNextPageParam: (lastPage, pages) => {
      if (lastPage.length < LIMIT) return undefined;
      return pages.length + 1;
    },
  });

  const books: Book[] = data?.pages.flatMap((page) => page) ?? [];

  return (
    <div className="min-h-screen bg-muted pb-10">
      <div className="max-w-md mx-auto px-4 pt-6 space-y-6">
        {/* HEADER */}
        <div className="flex justify-between items-center">
          <h1 className="text-lg font-semibold">Book List</h1>

          {/* FILTER BUTTON */}
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="outline" size="icon">
                <SlidersHorizontal size={18} />
              </Button>
            </SheetTrigger>

            <SheetContent side="right" className="w-72">
              <SheetHeader className="space-y-6 mt-6">
                <SheetTitle className="font-semibold">Filter</SheetTitle>
                <SheetDescription>
                  Filter books by category and rating
                </SheetDescription>

                {/* CATEGORY */}
                <div className="space-y-3">
                  <p className="text-sm font-medium">Category</p>

                  {[1, 2, 3, 4, 5, 6].map((catId) => (
                    <div key={catId} className="flex items-center space-x-2">
                      <Checkbox
                        checked={category === catId}
                        onCheckedChange={() => {
                          if (category === catId) {
                            searchParams.delete("category");
                          } else {
                            searchParams.set("category", String(catId));
                          }
                          setSearchParams(searchParams);
                        }}
                      />
                      <Label>Category {catId}</Label>
                    </div>
                  ))}
                </div>

                {/* RATING */}
                <div className="space-y-3">
                  <p className="text-sm font-medium">Rating</p>

                  {[5, 4, 3, 2, 1].map((star) => (
                    <div key={star} className="flex items-center space-x-2">
                      <Checkbox
                        checked={rating === star}
                        onCheckedChange={() =>
                          setRating(rating === star ? undefined : star)
                        }
                      />
                      <Label className="flex items-center gap-1">
                        <Star
                          size={14}
                          fill="currentColor"
                          className="text-yellow-500"
                        />
                        {star}
                      </Label>
                    </div>
                  ))}
                </div>
              </SheetHeader>
            </SheetContent>
          </Sheet>
        </div>

        {/* ERROR */}
        {isError && (
          <Alert variant="destructive">
            <AlertDescription>Failed to load books.</AlertDescription>
          </Alert>
        )}

        {/* LOADING */}
        {isLoading && (
          <div className="grid grid-cols-2 gap-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-60 w-full rounded-xl" />
            ))}
          </div>
        )}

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
