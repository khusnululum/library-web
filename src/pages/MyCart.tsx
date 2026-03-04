import { useQuery } from "@tanstack/react-query";
import { getMyCart } from "@/features/cart/cartApi";
import { Checkbox } from "@/components/ui/checkbox";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { useSelector } from "react-redux";
import type { RootState } from "@/store/store";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { Link } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { deleteCartItem } from "@/features/cart/cartApi";

export default function MyCart() {
  const token = useSelector((state: RootState) => state.auth.token);

  const {
    data = [],
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["myCart"],
    queryFn: () => getMyCart(token!),
    enabled: !!token,
  });

  const [selected, setSelected] = useState<number[]>([]);

  const toggleSelect = (id: number) => {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const toggleSelectAll = () => {
    if (selected.length === data.length) {
      setSelected([]);
    } else {
      setSelected(data.map((b) => b.id));
    }
  };

  const queryClient = useQueryClient();

  const deleteMutation = useMutation({
    mutationFn: (itemId: number) => deleteCartItem(itemId, token!),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["myCart"] });
      setSwipedId(null);
    },
  });

  const [swipedId, setSwipedId] = useState<number | null>(null);
  const [startX, setStartX] = useState<number | null>(null);

  const handleTouchStart = (e: React.TouchEvent) => {
    setStartX(e.touches[0].clientX);
  };

  const handleTouchEnd = (e: React.TouchEvent, itemId: number) => {
    if (startX === null) return;

    const diff = e.changedTouches[0].clientX - startX;

    if (diff < -50) {
      setSwipedId(itemId); // swipe left
    } else if (diff > 50) {
      setSwipedId(null); // swipe right
    }

    setStartX(null);
  };

  if (isLoading) {
    return (
      <div className="max-w-md mx-auto p-4 space-y-4">
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className="h-24 w-full rounded-xl" />
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <div className="max-w-md mx-auto p-4">
        <Alert variant="destructive">
          <AlertDescription>Failed to load cart.</AlertDescription>
        </Alert>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto min-h-screen bg-muted flex flex-col">
      {/* CONTENT */}
      <div className="flex-1 px-4 py-6 space-y-6">
        <h1 className="text-xl font-semibold">My Cart</h1>

        {/* SELECT ALL */}
        {data.length > 0 && (
          <div className="flex items-center gap-2">
            <Checkbox
              checked={selected.length === data.length}
              onCheckedChange={toggleSelectAll}
            />
            <span className="text-sm">Select All</span>
          </div>
        )}

        {/* ITEM LIST */}
        <Card className="divide-y overflow-hidden">
          {data.map((item) => (
            <div key={item.id} className="relative overflow-hidden">
              {/* DELETE BACKGROUND */}
              <div className="absolute inset-y-0 right-0 w-24 bg-red-500 flex items-center justify-center">
                <button
                  className="text-white font-medium"
                  onClick={() => deleteMutation.mutate(item.id)}
                >
                  Delete
                </button>
              </div>

              {/* FOREGROUND CONTENT */}
              <div
                onTouchStart={handleTouchStart}
                onTouchEnd={(e) => handleTouchEnd(e, item.id)}
                className={`w-full bg-white transition-transform duration-300 ${
                  swipedId === item.id ? "-translate-x-24" : "translate-x-0"
                }`}
              >
                <div className="p-4 flex gap-4 items-center">
                  <Checkbox
                    checked={selected.includes(item.id)}
                    onCheckedChange={() => toggleSelect(item.id)}
                  />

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
                </div>
              </div>
            </div>
          ))}
        </Card>

        {/* EMPTY STATE */}
        {data.length === 0 && (
          <div className="p-6 text-center space-y-4">
            <div className="text-4xl">🛒</div>

            <h2 className="text-lg font-semibold">Your cart is empty</h2>

            <p className="text-sm text-muted-foreground">
              Looks like you haven't added any books yet.
            </p>

            <Button asChild className="rounded-full px-6">
              <a href="/home">Browse Books</a>
            </Button>
          </div>
        )}
      </div>

      {/* BOTTOM SECTION */}
      {data.length > 0 && (
        <div className="sticky bottom-0 bg-background border-t px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Total Book</p>
              <p className="font-semibold">{selected.length} Items</p>
            </div>

            <Button
              asChild
              disabled={selected.length === 0}
              className="rounded-full px-8"
            >
              <Link to="/checkout" state={{ selectedIds: selected }}>
                Borrow Book
              </Link>
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
