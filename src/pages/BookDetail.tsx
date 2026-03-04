import { useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { getBookDetail } from "@/features/books/bookApi";
import { Star } from "lucide-react";
import { useInfiniteQuery } from "@tanstack/react-query";
import { getBookReviews } from "@/features/reviews/reviewApi";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Loader2 } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { addToCart } from "@/features/cart/cartApi";
import { useSelector } from "react-redux";
import type { RootState } from "@/store/store";
import { toast } from "sonner";

import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { getRelatedBooks } from "@/features/books/bookApi";
import { Link } from "react-router-dom";

export default function BookDetail() {
  const { id } = useParams();

  const REVIEW_LIMIT = 3;

  // ✅ Book Query
  const bookQuery = useQuery({
    queryKey: ["bookDetail", id],
    queryFn: () => getBookDetail(id!),
    enabled: !!id,
  });

  // ✅ Review Query (HARUS DI ATAS)
  const reviewQuery = useInfiniteQuery({
    queryKey: ["bookReviews", id],
    initialPageParam: 1,
    queryFn: ({ pageParam }) =>
      getBookReviews({
        bookId: id!,
        page: pageParam,
        limit: REVIEW_LIMIT,
      }),
    enabled: !!id,
    getNextPageParam: (lastPage, pages) => {
      if (lastPage.reviews.length < REVIEW_LIMIT) return undefined;
      return pages.length + 1;
    },
  });

  const relatedQuery = useQuery({
    queryKey: ["relatedBooks", bookQuery.data?.category.id],
    queryFn: () =>
      getRelatedBooks({
        categoryId: bookQuery.data!.category.id,
        excludeId: bookQuery.data!.id,
        limit: 4,
      }),
    enabled: !!bookQuery.data,
  });

  const {
    data: relatedBooks,
    isLoading: isRelatedLoading,
    isError: isRelatedError,
  } = relatedQuery;

  const { data, isLoading, isError } = bookQuery;

  const {
    data: reviewData,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading: isReviewLoading,
    isError: isReviewError,
  } = reviewQuery;

  const reviews = reviewData?.pages.flatMap((page) => page.reviews) ?? [];

  const token = useSelector((state: RootState) => state.auth.token);
  const queryClient = useQueryClient();

  const addCartMutation = useMutation({
    mutationFn: () => addToCart(book.id, token!),

    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["myCart"] });

      toast.success("Added to cart");
    },

    onError: () => {
      toast.error("Failed to add to cart");
    },
  });

  // ✅ BARU RETURN CONDITIONAL DI BAWAH SEMUA HOOK

  if (isLoading) {
    return (
      <div className="max-w-md mx-auto p-4 space-y-4">
        <Skeleton className="h-64 w-full rounded-xl" />
        <Skeleton className="h-6 w-3/4" />
        <Skeleton className="h-4 w-1/2" />
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="max-w-md mx-auto p-4">
        <Alert variant="destructive">
          <AlertDescription>Failed to load book detail.</AlertDescription>
        </Alert>
      </div>
    );
  }

  const book = data;

  return (
    <div className="min-h-screen bg-muted pb-28">
      <div className="max-w-md mx-auto px-4 pt-6 space-y-6">
        {/* Cover */}
        <Card>
          <CardContent className="p-6 flex justify-center">
            <img
              src={data.coverImage}
              alt={data.title}
              className="w-56 rounded-xl shadow-md"
            />
          </CardContent>
        </Card>

        {/* Info */}
        <Card>
          <CardContent className="p-6 space-y-4">
            <Badge variant="secondary">{data.category.name}</Badge>

            <div>
              <h1 className="text-xl font-bold">{data.title}</h1>
              <p className="text-sm text-muted-foreground">
                {data.author.name}
              </p>
            </div>

            {/* Rating */}
            <div className="flex items-center gap-1 text-yellow-500">
              <Star size={16} fill="currentColor" />
              <span className="text-sm font-medium">{data.rating}</span>
              <span className="text-xs text-muted-foreground">
                ({data.reviewCount} Reviews)
              </span>
            </div>

            <Separator />

            {/* Stats */}
            <div className="grid grid-cols-3 text-center">
              <div>
                <p className="font-semibold">{data.totalCopies}</p>
                <p className="text-xs text-muted-foreground">Copies</p>
              </div>
              <div>
                <p className="font-semibold">{data.publishedYear}</p>
                <p className="text-xs text-muted-foreground">Published</p>
              </div>
              <div>
                <p className="font-semibold">{data.availableCopies}</p>
                <p className="text-xs text-muted-foreground">Available</p>
              </div>
            </div>

            <Separator />

            {/* Description */}
            <div>
              <h2 className="font-semibold mb-2">Description</h2>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {data.description}
              </p>
            </div>
          </CardContent>
        </Card>

        {/* REVIEW SECTION */}
        <div className="mt-8 space-y-4">
          <h2 className="text-lg font-semibold">Review</h2>

          {/* ERROR */}
          {isReviewError && (
            <Alert variant="destructive">
              <AlertDescription>Failed to load reviews.</AlertDescription>
            </Alert>
          )}

          {/* LOADING */}
          {isReviewLoading && (
            <div className="space-y-4">
              {Array.from({ length: 2 }).map((_, i) => (
                <Card key={i} className="p-4 animate-pulse">
                  <div className="h-10 w-10 bg-muted rounded-full mb-3" />
                  <div className="h-4 bg-muted rounded w-1/2 mb-2" />
                  <div className="h-3 bg-muted rounded w-full" />
                </Card>
              ))}
            </div>
          )}

          {/* REVIEW LIST */}
          {reviews.map((review) => (
            <Card
              key={review.id}
              className="p-4 transition-all hover:shadow-md"
            >
              <div className="flex items-start gap-4">
                <Avatar>
                  <AvatarImage
                    src={`https://ui-avatars.com/api/?name=${encodeURIComponent(
                      review.user.name,
                    )}`}
                  />
                  <AvatarFallback>{review.user.name.charAt(0)}</AvatarFallback>
                </Avatar>

                <div className="flex-1">
                  <div className="flex justify-between items-center">
                    <h4 className="font-medium">{review.user.name}</h4>

                    <span className="text-xs text-muted-foreground">
                      {new Date(review.createdAt).toLocaleDateString()}
                    </span>
                  </div>

                  {/* STAR RATING */}
                  <div className="flex gap-1 mt-1 text-yellow-500">
                    {Array.from({ length: review.star }).map((_, i) => (
                      <Star key={i} size={14} fill="currentColor" />
                    ))}
                  </div>

                  <p className="text-sm mt-2 text-muted-foreground">
                    {review.comment}
                  </p>
                </div>
              </div>
            </Card>
          ))}

          {/* EMPTY */}
          {!isReviewLoading && reviews.length === 0 && (
            <p className="text-muted-foreground text-sm text-center">
              No reviews yet.
            </p>
          )}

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

        {/* RELATED BOOKS */}
        <div className="mt-10 space-y-4">
          <h2 className="text-lg font-semibold">Related Books</h2>

          {/* ERROR */}
          {isRelatedError && (
            <Alert variant="destructive">
              <AlertDescription>Failed to load related books.</AlertDescription>
            </Alert>
          )}

          {/* LOADING */}
          {isRelatedLoading && (
            <div className="grid grid-cols-2 gap-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-52 w-full rounded-xl" />
              ))}
            </div>
          )}

          {/* BOOK GRID */}
          <div className="grid grid-cols-2 gap-4">
            {relatedBooks?.map((book) => (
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

          {/* EMPTY */}
          {!isRelatedLoading && relatedBooks?.length === 0 && (
            <p className="text-sm text-muted-foreground text-center">
              No related books found.
            </p>
          )}
        </div>
      </div>

      {/* FLOATING ACTION BAR */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t">
        <div className="max-w-md mx-auto p-4 flex gap-3">
          <Button
            variant="outline"
            className="flex-1 rounded-full"
            onClick={() => addCartMutation.mutate()}
            disabled={addCartMutation.isPending}
          >
            {addCartMutation.isPending ? "Adding..." : "Add to Cart"}
          </Button>

          <Button
            className="flex-1 rounded-full"
            onClick={() => console.log("Borrow Book")}
          >
            Borrow Book
          </Button>
        </div>
      </div>
    </div>
  );
}
