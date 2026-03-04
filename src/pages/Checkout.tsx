import { useState } from "react";
import { useSelector } from "react-redux";
import type { RootState } from "@/store/store";
import { useQuery } from "@tanstack/react-query";
import { getMyCart, type CartBook } from "@/features/cart/cartApi";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { borrowBook } from "@/features/loans/loanApi";
import { useNavigate } from "react-router-dom";

import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Link, useLocation } from "react-router-dom";

export default function Checkout() {
  const { user, token } = useSelector((state: RootState) => state.auth);

  const { data: cart = [] } = useQuery({
    queryKey: ["myCart"],
    queryFn: () => getMyCart(token!),
    enabled: !!token,
  });

  const [duration, setDuration] = useState(3);
  const [agreeReturn, setAgreeReturn] = useState(false);
  const [agreePolicy, setAgreePolicy] = useState(false);

  const borrowDate = new Date();
  const returnDate = new Date();
  returnDate.setDate(borrowDate.getDate() + duration);

  const formatDate = (date: Date) =>
    date.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });

  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const borrowMutation = useMutation({
    mutationFn: async () => {
      if (!token) throw new Error("Not authenticated");

      const responses = await Promise.all(
        selectedBooks.map((book) => borrowBook(book.id, duration, token)),
      );

      return responses;
    },

    onSuccess: () => {
      queryClient.setQueryData<CartBook[]>(["myCart"], (oldData = []) => {
        return oldData.filter(
          (book) => !selectedBooks.some((b) => b.id === book.id),
        );
      });

      navigate("/borrow-success", {
        state: { returnDate: returnDate.toLocaleDateString() },
      });
    },

    onError: (error: any) => {
      setErrorMessage(error.message);
    },
  });

  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const location = useLocation();
  const selectedIds: number[] = location.state?.selectedIds ?? [];

  const selectedBooks = cart.filter((book) => selectedIds.includes(book.id));

  if (selectedBooks.length === 0) {
    return (
      <div className="max-w-md mx-auto p-6 text-center space-y-4">
        <div className="text-4xl">📚</div>
        <h2 className="font-semibold">No books selected</h2>
        <p className="text-sm text-muted-foreground">
          Please go back and select books to borrow.
        </p>
        <Button asChild>
          <Link to="/cart">Back to Cart</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto px-4 py-6 space-y-6 bg-muted min-h-screen">
      <h1 className="text-xl font-semibold">Checkout</h1>

      {/* USER INFO */}
      <Card>
        <CardContent className="p-4 space-y-3">
          <h2 className="font-semibold">User Information</h2>

          <div className="text-sm space-y-1">
            <p>
              <span className="text-muted-foreground">Name</span>
              <br />
              {user?.name}
            </p>
            <p>
              <span className="text-muted-foreground">Email</span>
              <br />
              {user?.email}
            </p>
            <p>
              <span className="text-muted-foreground">Phone</span>
              <br />
              {user?.phone ?? "-"}
            </p>
          </div>
        </CardContent>
      </Card>

      {/* BOOK LIST */}
      <div className="space-y-3">
        <h2 className="font-semibold">Book List</h2>

        {selectedBooks.map((item) => (
          <Card key={item.id}>
            <CardContent className="p-4 flex gap-4 items-center">
              <img
                src={item.book.coverImage}
                alt={item.book.title}
                className="h-20 w-14 object-cover rounded-md"
              />

              <div className="flex-1 space-y-1">
                <Badge variant="secondary" className="text-xs">
                  {item.book.category.name}
                </Badge>

                <p className="font-medium text-sm">{item.book.title}</p>
                <p className="text-xs text-muted-foreground">
                  {item.book.author.name}
                </p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* BORROW FORM */}
      <Card>
        <CardContent className="p-4 space-y-5">
          <h2 className="font-semibold">Complete Your Borrow Request</h2>

          {/* Borrow Date */}
          <div>
            <Label>Borrow Date</Label>
            <div className="mt-2 border rounded-md px-3 py-2 text-sm bg-muted">
              {formatDate(borrowDate)}
            </div>
          </div>

          {/* Duration */}
          <div>
            <Label>Borrow Duration</Label>

            <RadioGroup
              value={String(duration)}
              onValueChange={(val) => setDuration(Number(val))}
              className="mt-3 space-y-2"
            >
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="3" id="3days" />
                <Label htmlFor="3days">3 Days</Label>
              </div>

              <div className="flex items-center space-x-2">
                <RadioGroupItem value="5" id="5days" />
                <Label htmlFor="5days">5 Days</Label>
              </div>

              <div className="flex items-center space-x-2">
                <RadioGroupItem value="10" id="10days" />
                <Label htmlFor="10days">10 Days</Label>
              </div>
            </RadioGroup>
          </div>

          {/* Return Date */}
          <Alert>
            <AlertDescription>
              <p className="text-sm">Return Date</p>
              <p className="text-red-500 font-semibold mt-1">
                {formatDate(returnDate)}
              </p>
            </AlertDescription>
          </Alert>

          {/* Agreements */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Checkbox
                checked={agreeReturn}
                onCheckedChange={() => setAgreeReturn(!agreeReturn)}
              />
              <span className="text-sm">
                I agree to return the book(s) before the due date.
              </span>
            </div>

            <div className="flex items-center gap-2">
              <Checkbox
                checked={agreePolicy}
                onCheckedChange={() => setAgreePolicy(!agreePolicy)}
              />
              <span className="text-sm">
                I accept the library borrowing policy.
              </span>
            </div>
          </div>

          {/* SUBMIT */}
          {errorMessage && (
            <div className="bg-red-50 border border-red-200 text-red-600 text-sm p-3 rounded-lg">
              {errorMessage}
            </div>
          )}
          <Button
            disabled={!agreeReturn || !agreePolicy || borrowMutation.isPending}
            className="w-full rounded-full"
            onClick={() => borrowMutation.mutate()}
          >
            {borrowMutation.isPending ? "Processing..." : "Confirm & Borrow"}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
