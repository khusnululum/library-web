import { useLocation, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { CheckCircle } from "lucide-react";

export default function BorrowSuccess() {
  const navigate = useNavigate();
  const location = useLocation();

  const returnDate = location.state?.returnDate;

  return (
    <div className="min-h-screen flex items-center justify-center bg-muted px-4">
      <div className="max-w-md w-full bg-background rounded-2xl p-8 text-center shadow-sm space-y-6">
        <div className="flex justify-center">
          <div className="bg-primary/10 p-6 rounded-full">
            <CheckCircle className="text-primary" size={48} />
          </div>
        </div>

        <div className="space-y-2">
          <h1 className="text-xl font-semibold">Borrowing Successful!</h1>
          <p className="text-sm text-muted-foreground">
            Your book has been successfully borrowed.
          </p>

          {returnDate && (
            <p className="text-sm">
              Please return it by{" "}
              <span className="text-red-500 font-medium">{returnDate}</span>
            </p>
          )}
        </div>

        <Button
          className="w-full rounded-full"
          onClick={() => navigate("/profile?tab=borrowed")}
        >
          See Borrowed List
        </Button>
      </div>
    </div>
  );
}
