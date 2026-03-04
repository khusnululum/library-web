import { useState } from "react";
import { useSelector } from "react-redux";
import { useQuery } from "@tanstack/react-query";
import type { RootState } from "@/store/store";
import { getAdminUsers } from "@/features/admin/adminUserApi";
import { getAdminBooks } from "@/features/admin/adminBookApi";
import dayjs from "dayjs";
import { Star } from "lucide-react";

import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { useNavigate } from "react-router-dom";

import { MoreVertical } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { toast } from "sonner";

import {
  getAdminLoans,
  type AdminLoanResponse,
} from "@/features/admin/adminLoanApi";

export default function Admin() {
  const token = useSelector((state: RootState) => state.auth.token);
  const navigate = useNavigate();

  const [loanSearch, setLoanSearch] = useState("");
  const [loanStatus, setLoanStatus] = useState("all");
  const [loanPage, setLoanPage] = useState(1);

  const { data: loanData, isLoading: loanLoading } =
    useQuery<AdminLoanResponse>({
      queryKey: ["adminLoans", loanSearch, loanStatus, loanPage],
      queryFn: () =>
        getAdminLoans(token!, {
          q: loanSearch,
          status: loanStatus,
          page: loanPage,
          limit: 5,
        }),
      enabled: !!token,
    });

  // =========================
  // USER STATE
  // =========================
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const { data: users, isLoading: loadingUsers } = useQuery({
    queryKey: ["adminUsers", search, page],
    queryFn: () =>
      getAdminUsers(token!, {
        q: search,
        page,
        limit: 5,
      }),
    enabled: !!token,
  });

  // =========================
  // BOOK STATE
  // =========================
  const [bookStatus, setBookStatus] = useState("all");
  const [bookSearch, setBookSearch] = useState("");
  const [bookPage, setBookPage] = useState(1);

  const { data: books, isLoading: loadingBooks } = useQuery({
    queryKey: ["adminBooks", bookStatus, bookSearch, bookPage],
    queryFn: () =>
      getAdminBooks(token!, {
        status: bookStatus,
        q: bookSearch,
        page: bookPage,
        limit: 5,
      }),
    enabled: !!token,
  });

  const queryClient = useQueryClient();

  const deleteBookMutation = useMutation({
    mutationFn: (bookId: number) =>
      apiFetch(`/api/books/${bookId}`, {
        method: "DELETE",
        token,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["adminBooks"] });
      toast.success("Book deleted successfully");
    },
    onError: () => {
      toast.error("Failed to delete book");
    },
  });

  const [deleteTarget, setDeleteTarget] = useState<number | null>(null);

  const [openAdd, setOpenAdd] = useState(false);
  const [form, setForm] = useState({
    title: "",
    author: "",
    categoryId: "",
    pages: "",
    description: "",
    image: null as File | null,
  });

  const addBookMutation = useMutation({
    mutationFn: async () => {
      const formData = new FormData();
      formData.append("title", form.title);
      formData.append("author", form.author);
      formData.append("categoryId", form.categoryId);
      formData.append("pages", form.pages);
      formData.append("description", form.description);
      if (form.image) formData.append("coverImage", form.image);

      return fetch("/api/books", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });
    },
    onSuccess: () => {
      toast.success("Book added successfully");
      setOpenAdd(false);
      queryClient.invalidateQueries({ queryKey: ["adminBooks"] });
    },
    onError: () => {
      toast.error("Failed to add book");
    },
  });

  const [editTarget, setEditTarget] = useState<any>(null);

  const editBookMutation = useMutation({
    mutationFn: async () => {
      const formData = new FormData();
      formData.append("title", editTarget.title);
      formData.append("author", editTarget.author);
      formData.append("categoryId", editTarget.categoryId);
      formData.append("pages", editTarget.pages);
      formData.append("description", editTarget.description);

      if (editTarget.image) formData.append("coverImage", editTarget.image);

      return fetch(`/api/books/${editTarget.id}`, {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });
    },
    onSuccess: () => {
      toast.success("Book updated successfully");
      setEditTarget(null);
      queryClient.invalidateQueries({ queryKey: ["adminBooks"] });
    },
    onError: () => {
      toast.error("Failed to update book");
    },
  });

  if (!token) return null;

  if (loadingUsers || loadingBooks || loanLoading) {
    return (
      <div className="max-w-md mx-auto p-4">
        <Skeleton className="h-40 w-full rounded-xl" />
      </div>
    );
  }

  const loanList = loanData?.data?.loans ?? [];
  const loanTotalPages = loanData?.data?.pagination?.totalPages ?? 1;
  const userList = users?.users ?? [];
  const bookList = books?.books ?? [];

  return (
    <div className="max-w-md mx-auto min-h-screen bg-muted px-4 py-6 space-y-6">
      <Tabs defaultValue="borrowed" className="space-y-6">
        {/* TAB LIST */}
        <TabsList className="grid grid-cols-3 rounded-full">
          <TabsTrigger value="borrowed">Borrowed List</TabsTrigger>
          <TabsTrigger value="user">User</TabsTrigger>
          <TabsTrigger value="book">Book List</TabsTrigger>
        </TabsList>

        {/* =========================
            BORROWED TAB
        ========================== */}
        <TabsContent value="borrowed" className="space-y-4">
          <Input
            placeholder="Search"
            value={loanSearch}
            onChange={(e) => {
              setLoanSearch(e.target.value);
              setLoanPage(1);
            }}
          />

          <div className="flex gap-2 flex-wrap">
            {["all", "active", "returned", "overdue"].map((status) => (
              <Button
                key={status}
                variant={loanStatus === status ? "default" : "outline"}
                size="sm"
                className="rounded-full"
                onClick={() => {
                  setLoanStatus(status);
                  setLoanPage(1);
                }}
              >
                {status.charAt(0).toUpperCase() + status.slice(1)}
              </Button>
            ))}
          </div>

          {loanLoading && <Skeleton className="h-40 w-full rounded-xl" />}
          {!loanLoading && loanList.length === 0 && (
            <p className="text-center text-sm text-muted-foreground">
              No borrowed data found
            </p>
          )}

          {loanList.map((loan) => (
            <Card key={loan.id} className="p-4 space-y-4">
              <div className="flex justify-between text-sm">
                <div className="flex items-center gap-2">
                  <span className="text-muted-foreground">Status</span>
                  <Badge>{loan.status}</Badge>
                </div>

                <div className="text-right">
                  <p className="text-muted-foreground">Due Date</p>
                  <p className="font-medium">
                    {loan.dueDate
                      ? dayjs(loan.dueDate).format("DD MMMM YYYY")
                      : "-"}
                  </p>
                </div>
              </div>

              <div className="flex gap-4">
                {loan.book?.coverImage && (
                  <img
                    src={loan.book.coverImage}
                    alt={loan.book.title}
                    className="h-20 w-14 rounded-md object-cover"
                  />
                )}

                <div className="flex-1 space-y-1">
                  <Badge variant="secondary" className="text-xs">
                    {loan.book?.category?.name ?? "-"}
                  </Badge>

                  <p className="font-medium text-sm">
                    {loan.book?.title ?? "-"}
                  </p>

                  <p className="text-xs text-muted-foreground">
                    {loan.book?.author?.name ?? "-"}
                  </p>

                  <p className="text-xs text-muted-foreground">
                    {loan.borrowDate
                      ? dayjs(loan.borrowDate).format("DD MMM YYYY")
                      : "-"}{" "}
                    · {loan.duration ?? 0} Days
                  </p>
                </div>
              </div>

              <div className="text-sm">
                <p className="text-muted-foreground">Borrower's name</p>
                <p className="font-medium">{loan.user?.name ?? "-"}</p>
              </div>
            </Card>
          ))}

          {/* PAGINATION */}
          <div className="flex justify-between pt-4">
            <Button
              variant="ghost"
              disabled={loanPage === 1}
              onClick={() => setLoanPage((p) => p - 1)}
            >
              Previous
            </Button>

            <Button
              variant="ghost"
              disabled={loanPage === loanTotalPages}
              onClick={() => setLoanPage((p) => p + 1)}
            >
              Next
            </Button>
          </div>
        </TabsContent>

        {/* =========================
            USER TAB
        ========================== */}
        <TabsContent value="user" className="space-y-4">
          <h1 className="text-xl font-semibold">User</h1>

          <Input
            placeholder="Search user"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />

          <div className="space-y-4">
            {userList.map((user, index) => (
              <Card key={user.id} className="p-4 space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">No</span>
                  <span>{(page - 1) * 5 + index + 1}</span>
                </div>

                <div className="flex justify-between">
                  <span className="text-muted-foreground">Name</span>
                  <span className="font-medium">{user.name}</span>
                </div>

                <div className="flex justify-between">
                  <span className="text-muted-foreground">Email</span>
                  <span>{user.email}</span>
                </div>

                <div className="flex justify-between">
                  <span className="text-muted-foreground">Nomor Handphone</span>
                  <span>{user.phone}</span>
                </div>

                <div className="flex justify-between">
                  <span className="text-muted-foreground">Created at</span>
                  <span>
                    {dayjs(user.createdAt).format("DD MMM YYYY, HH:mm")}
                  </span>
                </div>
              </Card>
            ))}
          </div>

          <div className="flex justify-between items-center text-sm pt-4">
            <Button
              variant="ghost"
              disabled={page === 1}
              onClick={() => setPage((p) => p - 1)}
            >
              Previous
            </Button>

            <span>
              Page {page} of {users?.totalPages ?? 1}
            </span>

            <Button
              variant="ghost"
              disabled={page === users?.totalPages}
              onClick={() => setPage((p) => p + 1)}
            >
              Next
            </Button>
          </div>
        </TabsContent>

        {/* =========================
            BOOK TAB
        ========================== */}
        <TabsContent value="book" className="space-y-4">
          <h1 className="text-xl font-semibold">Book List</h1>

          <Button
            className="w-full rounded-full"
            onClick={() => setOpenAdd(true)}
          >
            Add Book
          </Button>

          <Input
            placeholder="Search book"
            value={bookSearch}
            onChange={(e) => {
              setBookSearch(e.target.value);
              setBookPage(1);
            }}
          />

          <div className="flex gap-2 flex-wrap">
            {["all", "available", "borrowed", "returned"].map((item) => (
              <Button
                key={item}
                size="sm"
                variant={bookStatus === item ? "default" : "outline"}
                className="rounded-full capitalize"
                onClick={() => {
                  setBookStatus(item);
                  setBookPage(1);
                }}
              >
                {item}
              </Button>
            ))}
          </div>

          <div className="space-y-4">
            {bookList.map((book) => (
              <Card key={book.id} className="p-4 flex gap-4 items-start">
                <img
                  src={book.coverImage}
                  alt={book.title}
                  className="h-20 w-14 object-cover rounded-md"
                />

                <div className="flex-1 space-y-1">
                  <Badge variant="secondary" className="text-xs">
                    {book.category.name}
                  </Badge>

                  <p className="font-medium text-sm">{book.title}</p>

                  <p className="text-xs text-muted-foreground">
                    {book.author.name}
                  </p>

                  <div className="flex items-center gap-1 text-sm">
                    <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                    {book.rating}
                  </div>
                </div>

                {/* THREE DOT MENU */}
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button className="p-1">
                      <MoreVertical className="w-5 h-5 text-muted-foreground" />
                    </button>
                  </DropdownMenuTrigger>

                  <DropdownMenuContent align="end" className="w-40">
                    <DropdownMenuItem
                      onClick={() => navigate(`/books/${book.id}`)}
                    >
                      Preview
                    </DropdownMenuItem>

                    <DropdownMenuItem onClick={() => setEditTarget(book)}>
                      Edit
                    </DropdownMenuItem>

                    <DropdownMenuItem
                      className="text-red-500"
                      onClick={() => setDeleteTarget(book.id)}
                    >
                      Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </Card>
            ))}
          </div>

          <div className="flex justify-between items-center pt-4">
            <Button
              variant="ghost"
              disabled={bookPage === 1}
              onClick={() => setBookPage((p) => p - 1)}
            >
              Previous
            </Button>

            <span className="text-sm">
              Page {bookPage} of {books?.totalPages ?? 1}
            </span>

            <Button
              variant="ghost"
              disabled={bookPage === books?.totalPages}
              onClick={() => setBookPage((p) => p + 1)}
            >
              Next
            </Button>
          </div>
        </TabsContent>
      </Tabs>

      <Dialog open={!!deleteTarget} onOpenChange={() => setDeleteTarget(null)}>
        <DialogContent className="rounded-xl">
          <DialogHeader>
            <DialogTitle>Delete Data</DialogTitle>
            <DialogDescription>
              Once deleted, you won't be able to recover this data.
            </DialogDescription>
          </DialogHeader>

          <DialogFooter className="flex gap-2">
            <Button variant="outline" onClick={() => setDeleteTarget(null)}>
              Cancel
            </Button>
            <Button
              className="bg-pink-600 hover:bg-pink-700"
              onClick={() => {
                deleteBookMutation.mutate(deleteTarget!);
                setDeleteTarget(null);
              }}
            >
              Confirm
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={openAdd} onOpenChange={setOpenAdd}>
        <DialogContent className="rounded-xl max-w-md">
          <DialogHeader>
            <DialogTitle>Add Book</DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <Input
              placeholder="Title"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />
            <Input
              placeholder="Author"
              value={form.author}
              onChange={(e) => setForm({ ...form, author: e.target.value })}
            />
            <Input
              placeholder="Category ID"
              value={form.categoryId}
              onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
            />
            <Input
              placeholder="Number of Pages"
              value={form.pages}
              onChange={(e) => setForm({ ...form, pages: e.target.value })}
            />
            <textarea
              className="w-full border rounded-md p-2"
              placeholder="Description"
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
            />
            <Input
              type="file"
              onChange={(e) =>
                setForm({
                  ...form,
                  image: e.target.files?.[0] ?? null,
                })
              }
            />

            <Button
              className="w-full rounded-full"
              onClick={() => addBookMutation.mutate()}
            >
              Save
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={!!editTarget} onOpenChange={() => setEditTarget(null)}>
        <DialogContent className="rounded-xl max-w-md">
          <DialogHeader>
            <DialogTitle>Edit Book</DialogTitle>
          </DialogHeader>

          {editTarget && (
            <div className="space-y-4">
              <Input
                value={editTarget.title}
                onChange={(e) =>
                  setEditTarget({
                    ...editTarget,
                    title: e.target.value,
                  })
                }
              />

              <Input
                value={editTarget.author}
                onChange={(e) =>
                  setEditTarget({
                    ...editTarget,
                    author: e.target.value,
                  })
                }
              />

              <textarea
                className="w-full border rounded-md p-2"
                value={editTarget.description}
                onChange={(e) =>
                  setEditTarget({
                    ...editTarget,
                    description: e.target.value,
                  })
                }
              />

              <Input
                type="file"
                onChange={(e) =>
                  setEditTarget({
                    ...editTarget,
                    image: e.target.files?.[0],
                  })
                }
              />

              <Button
                className="w-full rounded-full"
                onClick={() => editBookMutation.mutate()}
              >
                Save
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
