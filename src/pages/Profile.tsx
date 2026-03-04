import { useSelector } from "react-redux";
import { useQuery, useQueryClient, useMutation } from "@tanstack/react-query";
import type { RootState } from "@/store/store";
import { getMe } from "@/features/profile/profileApi";
import { getMyLoans } from "@/features/loans/loanApi";
import { createReview, getMyReviews } from "@/features/reviews/reviewApi";
import { Input } from "@/components/ui/input";
import { Star } from "lucide-react";
import { useState } from "react";

import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import dayjs from "dayjs";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { returnLoan } from "@/features/loans/loanApi";

export default function Profile() {
  const token = useSelector((state: RootState) => state.auth.token);

  const { data: user, isLoading } = useQuery({
    queryKey: ["me"],
    queryFn: () => getMe(token!),
    enabled: !!token,
  });

  const { data: loans } = useQuery({
    queryKey: ["myLoans", "profileTab"],
    queryFn: () => getMyLoans(token!, { status: "all", page: 1, limit: 5 }),
    enabled: !!token,
  });

  const [searchParams] = useSearchParams();
  const tabFromUrl = searchParams.get("tab") ?? "profile";

  const navigate = useNavigate();

  const [reviewSearch, setReviewSearch] = useState("");
  const [reviewPage, setReviewPage] = useState(1);

  const { data: reviewData, isLoading: reviewLoading } = useQuery({
    queryKey: ["myReviews", reviewSearch, reviewPage],
    queryFn: () =>
      getMyReviews(token!, {
        q: reviewSearch,
        page: reviewPage,
        limit: 5,
      }),
    enabled: !!token,
    placeholderData: (prev) => prev,
  });

  const queryClient = useQueryClient();

  const [selectedLoan, setSelectedLoan] = useState<any>(null);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");

  const returnMutation = useMutation({
    mutationFn: (loanId: number) => returnLoan(loanId, token!),
    onSuccess: (_, loanId) => {
      queryClient.invalidateQueries({ queryKey: ["myLoans"] });
      const loan = loans?.loans.find((l) => l.id === loanId);
      setSelectedLoan(loan);
    },
  });

  const reviewMutation = useMutation({
    mutationFn: () =>
      createReview(token!, {
        bookId: selectedLoan.book.id,
        star: rating,
        comment,
      }),
    onSuccess: () => {
      setSelectedLoan(null);
      setRating(0);
      setComment("");
      queryClient.invalidateQueries({ queryKey: ["myReviews"] });
    },
  });

  if (isLoading) {
    return (
      <div className="max-w-md mx-auto p-4">
        <Skeleton className="h-40 w-full rounded-xl" />
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto min-h-screen bg-muted px-4 py-6 space-y-6">
      <h1 className="text-xl font-semibold">Profile</h1>

      <Tabs
        defaultValue={tabFromUrl}
        onValueChange={(val) => navigate(`/profile?tab=${val}`)}
        className="space-y-4"
      >
        {/* TAB HEADER */}
        <TabsList className="grid grid-cols-3 rounded-full">
          <TabsTrigger value="profile" className="rounded-full">
            Profile
          </TabsTrigger>
          <TabsTrigger value="borrowed" className="rounded-full">
            Borrowed List
          </TabsTrigger>
          <TabsTrigger value="reviews" className="rounded-full">
            Reviews
          </TabsTrigger>
        </TabsList>

        {/* PROFILE TAB */}
        <TabsContent value="profile">
          <Card className="p-6 space-y-6">
            <div className="flex justify-center">
              <Avatar className="h-20 w-20">
                <AvatarImage
                  src={
                    user?.profilePhoto ??
                    `https://ui-avatars.com/api/?name=${encodeURIComponent(
                      user?.name ?? "",
                    )}`
                  }
                />
                <AvatarFallback>{user?.name?.charAt(0)}</AvatarFallback>
              </Avatar>
            </div>

            <div className="space-y-4 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Name</span>
                <span className="font-medium">{user?.name}</span>
              </div>

              <div className="flex justify-between">
                <span className="text-muted-foreground">Email</span>
                <span className="font-medium">{user?.email}</span>
              </div>

              <div className="flex justify-between">
                <span className="text-muted-foreground">Phone</span>
                <span className="font-medium">{user?.phone ?? "-"}</span>
              </div>
            </div>

            <Button className="w-full rounded-full">Update Profile</Button>
          </Card>
        </TabsContent>

        {/* BORROWED TAB */}
        <TabsContent value="borrowed" className="space-y-4">
          {loans?.loans.map((loan) => {
            const due = loan.due_date;
            const borrow = loan.borrow_date;

            const formattedDueDate = due
              ? dayjs(due).format("DD MMMM YYYY")
              : "-";

            const formattedBorrowDate = borrow
              ? dayjs(borrow).format("DD MMM YYYY")
              : "-";

            return (
              <Card key={loan.id} className="p-4 space-y-4">
                <div className="flex justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <span className="text-muted-foreground">Status</span>
                    <Badge
                      className={
                        loan.status === "LATE"
                          ? "bg-red-100 text-red-600"
                          : loan.status === "BORROWED"
                            ? "bg-green-100 text-green-600"
                            : "bg-gray-100 text-gray-900"
                      }
                    >
                      {loan.status}
                    </Badge>
                  </div>

                  <div className="text-right">
                    <p className="text-muted-foreground">Due Date</p>
                    <p
                      className={
                        loan.status === "LATE"
                          ? "text-red-500 font-medium"
                          : "font-medium"
                      }
                    >
                      {formattedDueDate}
                    </p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <img
                    src={loan.book.coverImage}
                    alt={loan.book.title}
                    className="h-20 w-14 rounded-md object-cover"
                  />

                  <div className="flex-1 space-y-1">
                    <Badge variant="secondary" className="text-xs">
                      {loan.book.category.name}
                    </Badge>

                    <p className="font-medium text-sm">{loan.book.title}</p>

                    <p className="text-xs text-muted-foreground">
                      {loan.book.author.name}
                    </p>

                    <p className="text-xs text-muted-foreground">
                      {formattedBorrowDate} · {loan.duration} Days
                    </p>
                  </div>
                </div>

                {loan.status === "RETURNED" && (
                  <Button
                    onClick={() => setSelectedLoan(loan)}
                    className="w-full rounded-full"
                  >
                    Give Review
                  </Button>
                )}

                {loan.status === "BORROWED" && (
                  <Button
                    className="w-full rounded-full"
                    onClick={() => returnMutation.mutate(loan.id)}
                  >
                    Return Book
                  </Button>
                )}
              </Card>
            );
          })}
        </TabsContent>

        {/* REVIEWS TAB */}
        <TabsContent value="reviews" className="space-y-4">
          <Input
            placeholder="Search reviews"
            value={reviewSearch}
            onChange={(e) => {
              setReviewSearch(e.target.value);
              setReviewPage(1);
            }}
          />

          {reviewLoading && <Skeleton className="h-40 w-full rounded-xl" />}

          {reviewData?.reviews.length === 0 && !reviewLoading && (
            <Card className="p-6 text-center text-sm text-muted-foreground">
              No reviews yet.
            </Card>
          )}

          {reviewData?.reviews.map((review) => (
            <Card key={review.id} className="p-4 space-y-4">
              <p className="text-xs text-muted-foreground">
                {dayjs(review.createdAt).format("DD MMMM YYYY, HH:mm")}
              </p>

              <div className="flex gap-4">
                <img
                  src={review.book.coverImage}
                  className="h-20 w-14 rounded-md object-cover"
                />

                <div className="flex-1 space-y-1">
                  <Badge variant="secondary" className="text-xs">
                    {review.book.category.name}
                  </Badge>

                  <p className="font-medium text-sm">{review.book.title}</p>

                  <p className="text-xs text-muted-foreground">
                    {review.book.author.name}
                  </p>
                </div>
              </div>

              {/* ⭐ Rating */}
              <div className="flex gap-1">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    size={16}
                    className={
                      i < review.star
                        ? "text-yellow-400 fill-yellow-400"
                        : "text-gray-300"
                    }
                  />
                ))}
              </div>

              <p className="text-sm text-muted-foreground">{review.comment}</p>
            </Card>
          ))}

          {reviewPage < (reviewData?.totalPages ?? 1) && (
            <Button
              variant="outline"
              className="w-full rounded-full"
              onClick={() => setReviewPage((p) => p + 1)}
            >
              Load More
            </Button>
          )}
        </TabsContent>
      </Tabs>

      <Dialog open={!!selectedLoan} onOpenChange={() => setSelectedLoan(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Give Review</DialogTitle>
            <DialogDescription>
              Share your experience about this book.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="text-center font-medium">Give Rating</div>

            <div className="flex justify-center gap-2">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star
                  key={i}
                  size={28}
                  onClick={() => setRating(i + 1)}
                  className={
                    i < rating
                      ? "text-yellow-400 fill-yellow-400 cursor-pointer"
                      : "text-gray-300 cursor-pointer"
                  }
                />
              ))}
            </div>

            <Textarea
              placeholder="Please share your thoughts about this book"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
            />

            <Button
              className="w-full rounded-full"
              disabled={!rating || reviewMutation.isPending}
              onClick={() => reviewMutation.mutate()}
            >
              {reviewMutation.isPending ? "Sending..." : "Send"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
